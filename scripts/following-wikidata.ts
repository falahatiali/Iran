/* Builds src/data/following/rulers.wikidata.json: the Wikidata item of every featured ruler, read from the English
 * Wikipedia article its dossier already cites (`wikipedia`). Nothing is matched by name: an item is taken only when
 * Wikidata links that very article to it. The anniversaries of a followed ruler then include the births and deaths
 * the notables dataset (src/data/notables, also Wikidata) holds for that item. Reproducible:
 *   npx tsx scripts/following-wikidata.ts
 * Run by hand when the dossiers change; the build never fetches. */
import { writeFileSync } from 'node:fs'
import { featuredKings } from '../src/data/featured'

const UA = 'iiraan-data-build/1.0 (https://iiraan.com)'
const BATCH = 50

const titles = new Map<string, string>()
for (const k of Object.values(featuredKings)) {
  const m = k.wikipedia ? /^https:\/\/en\.wikipedia\.org\/wiki\/(.+)$/.exec(k.wikipedia) : null
  if (m) titles.set(decodeURIComponent(m[1]).replace(/_/g, ' '), k.slug)
}

const out: Record<string, string> = {}
const list = [...titles.keys()]
for (let i = 0; i < list.length; i += BATCH) {
  const batch = list.slice(i, i + BATCH)
  const url = `https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=sitelinks&sitefilter=enwiki&sites=enwiki&titles=${encodeURIComponent(batch.join('|'))}`
  const res = await fetch(url, { headers: { 'user-agent': UA } })
  if (!res.ok) throw new Error(`Wikidata API answered ${res.status}`)
  const body = (await res.json()) as { error?: { info: string }; entities?: Record<string, { id?: string; missing?: string; sitelinks?: { enwiki?: { title: string } } }> }
  if (!body.entities) throw new Error(`Wikidata API: ${body.error?.info ?? 'no entities'}`)
  const entities = body.entities
  for (const e of Object.values(entities)) {
    const title = e.sitelinks?.enwiki?.title
    const slug = title ? titles.get(title) : undefined
    if (e.id && slug) out[slug] = e.id
  }
}

const sorted = Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)))
writeFileSync(new URL('../src/data/following/rulers.wikidata.json', import.meta.url), `${JSON.stringify(sorted, null, 1)}\n`)
console.log(`${titles.size} cited articles → ${Object.keys(sorted).length} Wikidata items`)
