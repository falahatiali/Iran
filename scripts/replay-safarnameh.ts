/* Fetches the sections of Nasir Khusraw's Safarnameh that «نامه می‌رسد» serves, from Ganjoor's public API, and writes
 * them verbatim to src/data/replay/text/safarnameh.ts (the only thing this script writes). Run: `npx tsx scripts/replay-safarnameh.ts`.
 * Sections are chosen in src/data/replay/safarnameh.ts (each has a date, with its day, in its own words); the list is
 * read from there so the two can never drift apart. Nothing is edited: the section's first line (its heading in
 * Ganjoor) becomes the title, the other lines the text, joined with newlines. */
import { writeFileSync } from 'node:fs'
import { SAFARNAMEH_SECTIONS } from '../src/data/replay/safarnameh.sections'

const first = 45438 // Ganjoor's id of section n is first + n (checked against the title below)
const out: Record<number, { title: string; text: string }> = {}
for (const n of SAFARNAMEH_SECTIONS) {
  const res = await fetch(`https://api.ganjoor.net/api/ganjoor/poem/${first + n}?catInfo=false&rhymes=false&recitations=false&images=false&songs=false&comments=false&verseDetails=false&navigation=false`)
  if (!res.ok) throw new Error(`section ${n}: HTTP ${res.status}`)
  const p = (await res.json()) as { title: string; fullUrl: string; plainText: string }
  if (!p.title.startsWith(`بخش ${String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[+d])} `) || p.fullUrl !== `/naserkhosro/safarname/sh${n}`) throw new Error(`section ${n} is not ${p.fullUrl}`)
  const [head, ...rest] = p.plainText.split(/\r?\n/)
  out[n] = { title: head.trim(), text: rest.join('\n').trim() }
}
const body = Object.entries(out).map(([n, v]) => `  ${n}: { title: ${JSON.stringify(v.title)}, text: ${JSON.stringify(v.text)} },`).join('\n')
writeFileSync(new URL('../src/data/replay/text/safarnameh.ts', import.meta.url), `/* Verbatim from Ganjoor (https://ganjoor.net/naserkhosro/safarname/), written by scripts/replay-safarnameh.ts. Do not edit by hand. */\nexport const SAFARNAMEH_TEXT: Record<number, { title: string; text: string }> = {\n${body}\n}\n`)
console.log(`wrote ${Object.keys(out).length} sections`)
