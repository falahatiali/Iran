/* Portraits for «هم‌روزهای تو»: for each person the birthday pages show (born on a day, from Wikidata), the Commons
 * picture Wikidata names (P18), but only when its licence is free: CC0, public domain, CC BY or CC BY-SA. Each
 * picture is saved as a small local thumbnail (public/portraits/<Q>.webp, 112 px square, a few KB) so a reader's
 * browser never calls Wikimedia, and its credit is written to src/data/portraits/portraits.json and
 * public/portraits/CREDITS.txt (which public/media/ATTRIBUTION.txt points to). A person with no free picture gets none
 * and the page shows a monogram. Run by hand (`npx tsx scripts/portraits.ts`); the build never fetches. Responses are
 * kept in PORTRAITS_CACHE (default /tmp/portraits-cache) so a re-run only fetches what is missing. */
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { dayItems } from '../src/server/birthday/items'
import { daysIn, fromKey, keyOf } from '../src/lib/birthday/date'
import { isFree, plainText, type Portrait } from '../src/data/portraits/licence'

const root = path.resolve(import.meta.dirname, '..')
const outDir = path.join(root, 'public/portraits')
const cacheDir = process.env.PORTRAITS_CACHE ?? '/tmp/portraits-cache'
const UA = 'iiraan.com-portraits/1.0 (https://iiraan.com; falaahatiali@gmail.com)'
const SIZE = 112
fs.mkdirSync(outDir, { recursive: true })
fs.mkdirSync(cacheDir, { recursive: true })

/** Wikimedia API replies are read loosely: every field is checked where it is used */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = any
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
async function getJson(url: string, key: string): Promise<Json> {
  const f = path.join(cacheDir, key + '.json')
  if (fs.existsSync(f)) return JSON.parse(fs.readFileSync(f, 'utf8'))
  for (let i = 0; i < 5; i++) {
    const r = await fetch(url, { headers: { 'User-Agent': UA } })
    if (r.status === 429 || r.status >= 500) { await sleep(2000 * (i + 1)); continue }
    if (!r.ok) throw new Error(`${r.status} ${url}`)
    const j = await r.json()
    fs.writeFileSync(f, JSON.stringify(j))
    return j
  }
  throw new Error(`gave up on ${url}`)
}
const chunks = <T>(a: T[], n: number) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n))

/** every person the 366 birthday pages show */
function shownPeople(): string[] {
  const today = { y: 1405, m: 9, d: 19 }
  const ids = new Set<string>()
  for (let m = 1; m <= 12; m++) for (let d = 1; d <= daysIn('jalali', m); d++) {
    const b = fromKey(keyOf({ m, d }), today)!
    for (const x of dayItems({ jm: m, jd: d, gm: b.gregorian.m, gd: b.gregorian.d }).births) {
      const q = /^wd:(Q\d+)/.exec(x.id)
      if (q) ids.add(q[1])
    }
  }
  return [...ids].sort((a, b) => +a.slice(1) - +b.slice(1))
}

async function main() {
  const people = shownPeople()
  console.log(`${people.length} people shown`)
  // 1. Wikidata P18
  const file = new Map<string, string>()
  for (const [i, batch] of chunks(people, 50).entries()) {
    const j = await getJson(`https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${batch.join('|')}&props=claims&format=json`, `wd-${i}`)
    for (const q of batch) {
      const claims: Json[] = j.entities?.[q]?.claims?.P18 ?? []
      const best = claims.find((c) => c.rank === 'preferred') ?? claims.find((c) => c.rank === 'normal')
      const v = best?.mainsnak?.datavalue?.value
      if (typeof v === 'string') file.set(q, v)
    }
    await sleep(300)
  }
  console.log(`${file.size} have a picture on Wikidata`)
  // 2. Commons licence and thumbnail
  const titles = [...new Set(file.values())]
  const info = new Map<string, { thumb: string; page: string; licence: string; licenceUrl: string; author: string }>()
  for (const [i, batch] of chunks(titles, 40).entries()) {
    const t = batch.map((n) => 'File:' + n).join('|')
    const j = await getJson(`https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent(t)}&prop=imageinfo&iiprop=url|extmetadata|mime&iiurlwidth=${SIZE * 3}&format=json&formatversion=2`, `cm-${i}`)
    const norm = new Map<string, string>((j.query?.normalized ?? []).map((n: Json) => [n.to, n.from]))
    for (const p of (j.query?.pages ?? []) as Json[]) {
      const ii = p.imageinfo?.[0]
      if (!ii?.thumburl) continue
      const x = ii.extmetadata ?? {}
      const name = String(p.title).replace(/^File:/, '')
      const orig = (norm.get(p.title) ?? p.title).replace(/^File:/, '')
      const rec = { thumb: ii.thumburl as string, page: ii.descriptionurl as string, licence: plainText(x.LicenseShortName?.value ?? ''), licenceUrl: plainText(x.LicenseUrl?.value ?? ''), author: plainText(x.Artist?.value ?? '') }
      info.set(orig, rec)
      info.set(name, rec)
    }
    await sleep(300)
  }
  // 3. keep the free ones, download, shrink
  const out: Record<string, Portrait> = {}
  let skipped = 0
  for (const q of people) {
    const name = file.get(q)
    const rec = name ? info.get(name) : undefined
    if (!rec) continue
    if (!isFree(rec.licence)) { skipped++; continue }
    const dest = path.join(outDir, `${q}.webp`)
    if (!fs.existsSync(dest)) {
      let buf: Buffer | null = null
      for (let i = 0; i < 5 && !buf; i++) {
        const r = await fetch(rec.thumb, { headers: { 'User-Agent': UA } })
        if (r.ok) buf = Buffer.from(await r.arrayBuffer())
        else { await sleep(3000 * (i + 1)) }
      }
      if (!buf) { console.warn(`no image for ${q}`); continue }
      await sharp(buf).rotate().resize(SIZE, SIZE, { fit: 'cover', position: 'attention' }).webp({ quality: 66 }).toFile(dest)
      await sleep(120)
    }
    out[q] = { licence: rec.licence, ...(rec.licenceUrl ? { licenceUrl: rec.licenceUrl } : {}), author: rec.author.slice(0, 140) || 'Wikimedia Commons', source: rec.page }
  }
  fs.writeFileSync(path.join(root, 'src/data/portraits/portraits.json'), JSON.stringify(out, null, 1) + '\n')
  const lines = ['Portraits shown in «هم‌روزهای تو» on iiraan.com/birthday. Each is a 112-pixel thumbnail of a Wikimedia Commons file',
    'that Wikidata names as the person\'s picture (property P18), kept only when its licence is CC0, public domain, CC BY or CC BY-SA.',
    'Written by scripts/portraits.ts. Format: <file>, person, author, licence, source page.', '']
  for (const q of Object.keys(out)) lines.push(`${q}.webp\nAuthor: ${out[q].author}\nLicense: ${out[q].licence}${out[q].licenceUrl ? '\n' + out[q].licenceUrl : ''}\nSource: ${out[q].source}\nNote: resized and cropped to a square thumbnail from the Commons file.\n`)
  fs.writeFileSync(path.join(outDir, 'CREDITS.txt'), lines.join('\n'))
  console.log(`${Object.keys(out).length} portraits kept, ${skipped} skipped for a non-free licence`)
}
main().catch((e) => { console.error(e); process.exit(1) })
