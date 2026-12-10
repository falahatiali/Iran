/* Builds src/data/names/names.json for «نام تو در تاریخ» (/name) from the hand-made list in
 * src/data/names/curation.ts and the pages it names: English Wiktionary and Wikipedia (CC BY-SA 4.0), Wiktionary's
 * Old Persian entries for cuneiform forms, and Ganjoor's text of the Shahnameh for where a name appears.
 * Reproducible, run by hand (the build never fetches):
 *   npx tsx scripts/names.ts
 * Pages are cached under node_modules/.cache/iiraan-names, so a second run is offline; NAMES_REFRESH=1 fetches again.
 * What cannot be checked against a source is left out and listed in src/data/names/dropped.json. */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import process from 'node:process'
import { CURATED, EXCLUDED, type Curated } from '../src/data/names/curation'
import { buildEntry, persianLetters, shahnamehPresence, type ShahPoem, type SourceDoc } from '../src/data/names/build'
import type { NameEntry } from '../src/data/names/types'

const UA = 'iiraan-data-build/1.0 (https://iiraan.com)'
const root = path.resolve(import.meta.dirname, '..')
const cacheDir = path.join(root, 'node_modules/.cache/iiraan-names')
const refresh = process.env.NAMES_REFRESH === '1'
mkdirSync(cacheDir, { recursive: true })

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function cachedJson<T>(key: string, url: string): Promise<T> {
  // non-Latin titles would collapse to the same file name, so the key is hashed
  const file = path.join(cacheDir, `${createHash('sha1').update(key).digest('hex').slice(0, 16)}.json`)
  if (!refresh && existsSync(file)) return JSON.parse(readFileSync(file, 'utf8')) as T
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url, { headers: { 'user-agent': UA, accept: 'application/json' } })
    if (res.ok) {
      const json = (await res.json()) as T
      writeFileSync(file, JSON.stringify(json))
      await sleep(150) // polite to shared services
      return json
    }
    if (attempt >= 3 || res.status < 500 && res.status !== 429) throw new Error(`${url} answered ${res.status}`)
    await sleep(2000 * (attempt + 1))
  }
}

/** page texts from a MediaWiki, 50 titles a request; a missing page is absent from the map */
async function wikiPages(host: string, titles: readonly string[]): Promise<Map<string, SourceDoc>> {
  const out = new Map<string, SourceDoc>()
  const unique = [...new Set(titles)]
  for (let i = 0; i < unique.length; i += 50) {
    const chunk = unique.slice(i, i + 50)
    const url = `https://${host}/w/api.php?${new URLSearchParams({ action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main', format: 'json', formatversion: '2', titles: chunk.join('|') })}`
    type Q = { query: { normalized?: { from: string; to: string }[]; pages: { title: string; missing?: boolean; revisions?: { slots: { main: { content: string } } }[] }[] } }
    const json = await cachedJson<Q>(`${host}-${chunk.join('|')}`, url)
    const norm = new Map((json.query.normalized ?? []).map((n) => [n.to, n.from]))
    for (const p of json.query.pages) {
      const text = p.revisions?.[0]?.slots.main.content
      if (text) out.set(norm.get(p.title) ?? p.title, { title: p.title, text })
    }
  }
  return out
}

/** the plain text of one Wikipedia article (redirects followed) */
async function wikipedia(title: string): Promise<SourceDoc | undefined> {
  const url = `https://en.wikipedia.org/w/api.php?${new URLSearchParams({ action: 'query', prop: 'extracts', explaintext: '1', redirects: '1', format: 'json', formatversion: '2', titles: title })}`
  const json = await cachedJson<{ query: { pages: { title: string; extract?: string }[] } }>(`wp-${title}`, url)
  const p = json.query.pages[0]
  return p?.extract ? { title: p.title, text: p.extract } : undefined
}

const GANJOOR = 'https://api.ganjoor.net/api/ganjoor'
const SHAHNAMEH_CAT = 33

/** «بخش ۵» of «بخش ۵ - پادشاهی کیقباد …»: Ganjoor's long part titles are not shown (some are machine-written);
 * a story of one part has none */
const partOf = (title: string) => title.match(/^بخش\s+[۰-۹0-9]+/)?.[0] ?? ''

/** every part of the Shahnameh on Ganjoor, in order, with its couplets */
async function shahnameh(): Promise<ShahPoem[]> {
  type Cat = { cat: { children?: { id: number; title: string; urlSlug: string }[]; poems?: { id: number; title: string; fullUrl?: string; urlSlug: string }[] } }
  type Poem = { title: string; fullUrl: string; verses: { coupletIndex: number; versePosition: number; text: string }[] }
  const top = await cachedJson<Cat>(`ganjoor-cat-${SHAHNAMEH_CAT}`, `${GANJOOR}/cat/${SHAHNAMEH_CAT}?poems=true`)
  const poems: ShahPoem[] = []
  for (const story of top.cat.children ?? []) {
    const cat = await cachedJson<Cat>(`ganjoor-cat-${story.id}`, `${GANJOOR}/cat/${story.id}?poems=true`)
    for (const p of cat.cat.poems ?? []) {
      const poem = await cachedJson<Poem>(`ganjoor-poem-${p.id}`, `${GANJOOR}/poem/${p.id}?catInfo=false&rhymes=false&recitations=false&images=false&songs=false&comments=false&verseDetails=true&navigation=false&relatedpoems=false`)
      const couplets: [string, string][] = []
      for (const v of poem.verses) {
        if (v.versePosition !== 0 && v.versePosition !== 1) continue
        couplets[v.coupletIndex] ??= ['', '']
        couplets[v.coupletIndex][v.versePosition] = persianLetters(v.text)
      }
      poems.push({ storySlug: story.urlSlug, story: story.title, part: partOf(poem.title), url: `https://ganjoor.net${poem.fullUrl}`, couplets: couplets.filter(Boolean) })
    }
  }
  return poems
}

const wkTitle = (c: Curated) => (c.wk === false ? undefined : c.wk ?? c.n)

const wk = await wikiPages('en.wiktionary.org', CURATED.flatMap((c) => wkTitle(c) ?? []))
const cun = await wikiPages('en.wiktionary.org', CURATED.flatMap((c) => c.cun?.[0] ?? []))
const wp = new Map<string, SourceDoc | undefined>()
for (const c of CURATED) if (c.wp && !wp.has(c.wp)) wp.set(c.wp, await wikipedia(c.wp))
const poems = await shahnameh()

const entries: NameEntry[] = []
const dropped: { name: string; reason: string }[] = Object.entries(EXCLUDED).map(([name, reason]) => ({ name, reason }))
const warnings: string[] = []
for (const c of CURATED) {
  const title = wkTitle(c)
  const r = buildEntry(c, { wiktionary: title ? wk.get(title) : undefined, wikipedia: c.wp ? wp.get(c.wp) : undefined, cuneiform: c.cun ? cun.get(c.cun[0]) : undefined })
  warnings.push(...r.warnings.map((w) => `${c.n}: ${w}`))
  if ('drop' in r) { dropped.push({ name: c.n, reason: r.drop }); continue }
  const shah = c.shah === true ? {} : c.shah
  const presence = shah ? shahnamehPresence([c.n, ...(r.ok.variants), ...(shah.forms ?? [])], poems, shah.in) : undefined
  if (shah && !presence) warnings.push(`${c.n}: not found in the Shahnameh`)
  entries.push({ ...r.ok, ...(presence ? { shahnameh: presence } : {}) })
}

// a spelling leads to one page: a name's own entry first, then the first entry that lists it as a variant
const own = new Set(entries.map((e) => e.name))
const taken = new Set<string>()
for (const e of entries) {
  e.variants = e.variants.filter((v) => !own.has(v) && !taken.has(v))
  e.variants.forEach((v) => taken.add(v))
}

const slugs = new Map<string, string>()
for (const e of entries) {
  const other = slugs.get(e.slug)
  if (other) throw new Error(`slug ${e.slug} used by ${other} and ${e.name}`)
  slugs.set(e.slug, e.name)
}
const collator = new Intl.Collator('fa')
entries.sort((a, b) => collator.compare(a.name, b.name))
dropped.sort((a, b) => collator.compare(a.name, b.name))

const out = path.join(root, 'src/data/names')
// Ganjoor's couplets are kept verbatim in their own file (the site's typography checks skip verbatim text)
const verses: Record<string, [string, string]> = {}
for (const e of entries) {
  if (!e.shahnameh?.first.verse) continue
  verses[e.slug] = e.shahnameh.first.verse
  delete e.shahnameh.first.verse
}
mkdirSync(path.join(out, 'text'), { recursive: true })
writeFileSync(path.join(out, 'text/shahnameh-verses.json'), `${JSON.stringify(verses, null, 1)}\n`)
writeFileSync(path.join(out, 'names.json'), `${JSON.stringify(entries, null, 1)}\n`)
writeFileSync(path.join(out, 'dropped.json'), `${JSON.stringify(dropped, null, 1)}\n`)
for (const w of warnings) console.warn(`warn ${w}`)
console.log(`names: ${entries.length} entries, ${dropped.length} left out, ${poems.length} Shahnameh parts read`)
