/* Fetches every section of Nasir Khusraw's Safarnameh from Ganjoor's public API and writes them verbatim to
 * src/data/safarnameh/sections/<n>.json and titles.json (the only things this script writes). That one stored text (one file a section, so a page loads only what it needs) feeds both «نامه می‌رسد»
 * (src/data/replay/safarnameh.ts picks its dated sections from it) and the illustrated book (/library/safarnameh), so
 * there are never two copies. Run: `npx tsx scripts/replay-safarnameh.ts`. Nothing is edited: the section's first line (its heading in
 * Ganjoor) becomes the title, the other lines the text, joined with newlines. */
import { mkdirSync, writeFileSync } from 'node:fs'

const COUNT = 100 // the book has a hundred sections in Ganjoor
const first = 45438 // Ganjoor's id of section n is first + n (checked against the title below)
const out: Record<number, { title: string; text: string }> = {}
for (let n = 1; n <= COUNT; n++) {
  const res = await fetch(`https://api.ganjoor.net/api/ganjoor/poem/${first + n}?catInfo=false&rhymes=false&recitations=false&images=false&songs=false&comments=false&verseDetails=false&navigation=false`)
  if (!res.ok) throw new Error(`section ${n}: HTTP ${res.status}`)
  const p = (await res.json()) as { title: string; fullUrl: string; plainText: string }
  if (!p.title.startsWith(`بخش ${String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[+d])} `) || p.fullUrl !== `/naserkhosro/safarname/sh${n}`) throw new Error(`section ${n} is not ${p.fullUrl}`)
  const [head, ...rest] = p.plainText.split(/\r?\n/)
  out[n] = { title: head.trim(), text: rest.join('\n').trim() }
}
const dir = new URL('../src/data/safarnameh/', import.meta.url)
mkdirSync(new URL('sections/', dir), { recursive: true })
const titles: Record<number, string> = {}
for (const [n, v] of Object.entries(out)) { writeFileSync(new URL(`sections/${n}.json`, dir), `${JSON.stringify(v)}\n`); titles[+n] = v.title }
writeFileSync(new URL('titles.json', dir), `${JSON.stringify(titles)}\n`)
console.log(`wrote ${Object.keys(out).length} sections`)
