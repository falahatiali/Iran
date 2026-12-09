/* Builds src/data/notables/notables.json: notable Iranians born or died on an exact day, and dated events of Iran's
 * history, read from Wikidata (CC0) with their Persian Wikipedia article as the reader's source. Reproducible:
 *   npx tsx scripts/notables.ts
 * Only day-precision dates; a person or event with two different dates for the same thing is left out rather than
 * guessed. Run by hand when the data should be refreshed; the build never fetches. */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import process from 'node:process'
import { NOTABLE_STATES, cleanNotables, type RawRow } from '../src/data/notables/build'

const ENDPOINT = 'https://query.wikidata.org/sparql'
const UA = 'iiraan-data-build/1.0 (https://iiraan.com)'
const PROP = { birth: 'P569', death: 'P570' } as const

/** one state and one kind per query, so each stays well inside the query service's time limit */
const people = (state: string, kind: keyof typeof PROP) => `SELECT ?item ?label ?desc ?kind ?t ?links ?fa WHERE {
  ?item wdt:P27 wd:${state} ; wdt:P31 wd:Q5 ; wikibase:sitelinks ?links .
  FILTER(?links >= 5)
  ?item p:${PROP[kind]} ?st . ?st psv:${PROP[kind]} ?v ; wikibase:rank ?rank . FILTER(?rank != wikibase:DeprecatedRank)
  ?v wikibase:timePrecision 11 ; wikibase:timeValue ?t .
  ?article schema:about ?item ; schema:isPartOf <https://fa.wikipedia.org/> ; schema:name ?fa .
  ?item rdfs:label ?label . FILTER(lang(?label) = "fa")
  OPTIONAL { ?item schema:description ?desc . FILTER(lang(?desc) = "fa") }
  BIND("${kind}" AS ?kind)
}`

const events = (state: string, link: string) => `SELECT ?item ?label ?desc ?kind ?t ?links ?fa WHERE {
  ?item ${link} wd:${state} ; wikibase:sitelinks ?links . FILTER(?links >= 3)
  FILTER NOT EXISTS { ?item wdt:P31 wd:Q5 }
  { ?item p:P585 ?st . ?st psv:P585 ?v } UNION { ?item p:P580 ?st . ?st psv:P580 ?v }
  ?st wikibase:rank ?rank . FILTER(?rank != wikibase:DeprecatedRank)
  ?v wikibase:timePrecision 11 ; wikibase:timeValue ?t .
  ?article schema:about ?item ; schema:isPartOf <https://fa.wikipedia.org/> ; schema:name ?fa .
  ?item rdfs:label ?label . FILTER(lang(?label) = "fa")
  OPTIONAL { ?item schema:description ?desc . FILTER(lang(?desc) = "fa") }
  BIND("event" AS ?kind)
}`

async function query(sparql: string): Promise<RawRow[]> {
  const url = `${ENDPOINT}?query=${encodeURIComponent(sparql)}`
  const res = await fetch(url, { headers: { accept: 'application/sparql-results+json', 'user-agent': UA } })
  if (!res.ok) throw new Error(`Wikidata answered ${res.status}`)
  const json = (await res.json()) as { results: { bindings: Record<string, { value: string }>[] } }
  return json.results.bindings.map((b) => ({
    item: b.item.value, label: b.label.value, desc: b.desc?.value, kind: b.kind.value as RawRow['kind'], time: b.t.value, links: Number(b.links.value), fa: b.fa.value,
  }))
}

/** The query service drops zero-width non-joiners from Persian text («نخستوزیر»), so labels, descriptions and article
 * titles are read again from the entity API, which keeps them («نخست‌وزیر»). */
async function exactText(list: RawRow[]): Promise<RawRow[]> {
  const ids = [...new Set(list.map((r) => r.item.split('/').pop()!))]
  const text = new Map<string, { label?: string; desc?: string; fa?: string }>()
  for (let i = 0; i < ids.length; i += 50) {
    const url = `https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=labels|descriptions|sitelinks&languages=fa&sitefilter=fawiki&ids=${ids.slice(i, i + 50).join('|')}`
    const res = await fetch(url, { headers: { 'user-agent': UA } })
    if (!res.ok) throw new Error(`Wikidata API answered ${res.status}`)
    const { entities } = (await res.json()) as { entities: Record<string, { labels?: { fa?: { value: string } }; descriptions?: { fa?: { value: string } }; sitelinks?: { fawiki?: { title: string } } }> }
    for (const [q, e] of Object.entries(entities)) text.set(q, { label: e.labels?.fa?.value, desc: e.descriptions?.fa?.value, fa: e.sitelinks?.fawiki?.title })
  }
  return list.flatMap((r) => {
    const t = text.get(r.item.split('/').pop()!)
    return t?.label && t.fa ? [{ ...r, label: t.label, desc: t.desc, fa: t.fa }] : []
  })
}

const queries = NOTABLE_STATES.flatMap((st) => [people(st, 'birth'), people(st, 'death'), events(st, 'wdt:P17'), events(st, 'wdt:P710'), events(st, 'wdt:P276/wdt:P17')])
const rows: RawRow[] = []
// NOTABLES_RAW=path reuses rows saved by an earlier run instead of asking Wikidata again
const raw = process.env.NOTABLES_RAW
if (raw && existsSync(raw)) rows.push(...(JSON.parse(readFileSync(raw, 'utf8')) as RawRow[]))
else for (const q of queries) {
  rows.push(...(await query(q)))
  await new Promise((r) => setTimeout(r, 1500)) // polite to the shared endpoint
}
if (raw && !existsSync(raw)) writeFileSync(raw, JSON.stringify(rows))
const notables = cleanNotables(await exactText(rows))
writeFileSync(new URL('../src/data/notables/notables.json', import.meta.url), `${JSON.stringify(notables)}\n`)
console.log(`${rows.length} rows → ${notables.length} dated entries`)
