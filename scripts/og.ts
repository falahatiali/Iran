/* Draws every og:image card into public/og/<kind>/<id>.jpg (see src/lib/og). Unchanged cards are skipped via a manifest. */
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { Resvg } from '@resvg/resvg-js'
import sharp from 'sharp'
import { cardSvg, type FontFace, type Measure, type OgCard } from '../src/lib/og/card'
import { historyCards, libraryCards, type GhazalIndexEntry, type SaadiIndex } from '../src/lib/og/targets'
import { birthdayCards } from '../src/server/birthday/og'
import { compareCard, twinCards } from '../src/server/retention/og'
import { passportCards } from '../src/server/passport/og'
import { cityPosterJobs, genericCityPosterJob } from '../src/lib/city/posterModel'
import { tehranToday } from '../src/data/festivals/upcoming'

const root = path.resolve(import.meta.dirname, '..')
const pub = path.join(root, 'public')
const outDir = path.join(pub, 'og')
const fontDir = path.join(import.meta.dirname, 'og', 'fonts')
const fontFiles = fs.readdirSync(fontDir).filter((f) => f.endsWith('.ttf')).map((f) => path.join(fontDir, f))
const font = { fontFiles, loadSystemFonts: false, defaultFontFamily: 'Vazirmatn' }
const VERSION = 'og-2'

const readJson = <T>(rel: string): T => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8')) as T

/* Width of a run of text, measured by resvg itself; cached per word so a run costs a few lookups. */
const FACE: Record<FontFace, string> = { regular: 'font-family="Vazirmatn" font-weight="400"', bold: 'font-family="Vazirmatn" font-weight="700"', black: 'font-family="Vazirmatn" font-weight="900"', nastaliq: 'font-family="Noto Nastaliq Urdu" font-weight="500"' }
const wordCache = new Map<string, number>()
function rawWidth(s: string, face: FontFace): number {
  const key = `${face}|${s}`
  const hit = wordCache.get(key)
  if (hit !== undefined) return hit
  const esc = s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="4000" height="200"><text x="10" y="150" ${FACE[face]} font-size="100" direction="rtl">\u200F${esc}</text></svg>`
  const box = new Resvg(svg, { font }).getBBox()
  const w = box ? box.width : 0
  wordCache.set(key, w)
  return w
}
const measure: Measure = (s, face, size) => {
  const words = s.split(' ')
  const space = rawWidth('ا ا', face) - 2 * rawWidth('ا', face)
  return (words.reduce((n, w) => n + rawWidth(w, face), 0) + space * (words.length - 1)) * (size / 100)
}

async function photoHref(src?: string): Promise<string | undefined> {
  if (!src) return undefined
  const file = path.join(pub, src)
  if (!fs.existsSync(file)) throw new Error(`og: missing photo ${src}`)
  const png = await sharp(file).resize(560, 630, { fit: 'cover' }).jpeg({ quality: 82 }).toBuffer()
  return `data:image/jpeg;base64,${png.toString('base64')}`
}

async function main() {
  const ghazals = readJson<{ ghazals: GhazalIndexEntry[] }>('src/data/library/hafez/text/index.json').ghazals
  const bustan = readJson<SaadiIndex>('src/data/library/saadi/text/bustan/index.json')
  const golestan = readJson<SaadiIndex>('src/data/library/saadi/text/golestan/index.json')
  const cards: OgCard[] = [...historyCards(), ...libraryCards(ghazals, bustan, golestan), ...birthdayCards(tehranToday(new Date())), ...twinCards(tehranToday(new Date())), compareCard(), ...passportCards()]

  const manifestFile = path.join(outDir, 'manifest.json')
  const old: Record<string, string> = fs.existsSync(manifestFile) ? JSON.parse(fs.readFileSync(manifestFile, 'utf8')) : {}
  const next: Record<string, string> = {}
  let drawn = 0
  const t0 = Date.now()
  const pending: Promise<unknown>[] = []
  for (const card of cards) {
    const rel = `${card.kind}/${card.id}.jpg`
    const file = path.join(outDir, rel)
    const photoStat = card.photo ? fs.statSync(path.join(pub, card.photo)).size : 0
    const digest = createHash('sha1').update(VERSION + JSON.stringify(card) + photoStat).digest('hex')
    next[rel] = digest
    if (old[rel] === digest && fs.existsSync(file)) continue
    const svg = cardSvg(card, measure, await photoHref(card.photo))
    const img = new Resvg(svg, { font, fitTo: { mode: 'original' } }).render()
    fs.mkdirSync(path.dirname(file), { recursive: true })
    pending.push(sharp(img.pixels, { raw: { width: img.width, height: img.height, channels: 4 } }).jpeg({ quality: 84 }).toFile(file))
    if (pending.length >= 16) await Promise.all(pending.splice(0))
    drawn++
  }
  // «زادگاه من» posters: their own sizes and layout (src/lib/city/poster.ts), same fonts, same manifest
  const posters = [...cityPosterJobs(new Date().getFullYear()), genericCityPosterJob()]
  for (const job of posters) {
    const file = path.join(outDir, job.rel)
    const digest = createHash('sha1').update(VERSION + job.canvas + JSON.stringify(job.model)).digest('hex')
    next[job.rel] = digest
    if (old[job.rel] === digest && fs.existsSync(file)) continue
    const img = new Resvg(job.svg(measure), { font, fitTo: { mode: 'original' } }).render()
    fs.mkdirSync(path.dirname(file), { recursive: true })
    pending.push(sharp(img.pixels, { raw: { width: img.width, height: img.height, channels: 4 } }).jpeg({ quality: 86 }).toFile(file))
    drawn++
  }
  await Promise.all(pending)
  for (const rel of Object.keys(old)) if (!next[rel]) fs.rmSync(path.join(outDir, rel), { force: true })
  fs.mkdirSync(outDir, { recursive: true })
  fs.writeFileSync(manifestFile, JSON.stringify(next))
  console.log(`og: ${cards.length + posters.length} cards, ${drawn} drawn in ${((Date.now() - t0) / 1000).toFixed(1)}s`)
}

main().catch((e) => { console.error(e); process.exit(1) })
