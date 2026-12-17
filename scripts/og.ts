/* Draws every og:image card into public/og/<kind>/<id>.jpg (see src/lib/og). Unchanged cards are skipped via a manifest. */
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { Resvg } from '@resvg/resvg-js'
import sharp from 'sharp'
import { cardSvg, type OgCard } from '../src/lib/og/card'
import { cardFonts, resvgMeasure } from '../src/server/og/resvg'
import { historyCards, libraryCards, type GhazalIndexEntry, type SaadiIndex } from '../src/lib/og/targets'
import { birthdayCards } from '../src/server/birthday/og'
import { compareCard, twinCards } from '../src/server/retention/og'
import { passportCards } from '../src/server/passport/og'
import { cityPosterJobs, genericCityPosterJob } from '../src/lib/city/posterModel'
import { tehranToday } from '../src/data/festivals/upcoming'
import { nameCards, nameCoverCard } from '../src/server/names/og'
import { nardCard } from '../src/data/nard/og'
import { morrisCard } from '../src/data/morris/og'
import { moshaerehCard } from '../src/data/moshaereh/og'
import { NAME_CARD_LAYOUT, SHARE_SIZES, nameCardSvg, nameShareSvg } from '../src/lib/og/nameCard'

const root = path.resolve(import.meta.dirname, '..')
const pub = path.join(root, 'public')
const outDir = path.join(pub, 'og')
const font = cardFonts(path.join(import.meta.dirname, 'og', 'fonts'))
const VERSION = 'og-2'

const readJson = <T>(rel: string): T => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8')) as T

const measure = resvgMeasure(Resvg, font)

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
  const cards: OgCard[] = [...historyCards(), ...libraryCards(ghazals, bustan, golestan), ...(await birthdayCards(tehranToday(new Date()))), ...twinCards(tehranToday(new Date())), compareCard(), ...passportCards(), nameCoverCard(), nardCard(), morrisCard(), moshaerehCard()]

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
  // «نام تو در تاریخ» has its own layouts: the 1200×630 link preview and the three sizes a reader can share
  for (const card of nameCards()) {
    for (const [rel, draw] of [[`name/${card.slug}.jpg`, nameCardSvg], ...SHARE_SIZES.map((z) => [`${z.kind}/${card.slug}.jpg`, (c: typeof card, m: typeof measure) => nameShareSvg(c, m, z)] as const)] as const) {
      const file = path.join(outDir, rel)
      const digest = createHash('sha1').update(VERSION + NAME_CARD_LAYOUT + rel + JSON.stringify(card)).digest('hex')
      next[rel] = digest
      if (old[rel] === digest && fs.existsSync(file)) continue
      const img = new Resvg(draw(card, measure), { font, fitTo: { mode: 'original' } }).render()
      fs.mkdirSync(path.dirname(file), { recursive: true })
      pending.push(sharp(img.pixels, { raw: { width: img.width, height: img.height, channels: 4 } }).jpeg({ quality: 84 }).toFile(file))
      if (pending.length >= 16) await Promise.all(pending.splice(0))
      drawn++
    }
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
    if (pending.length >= 16) await Promise.all(pending.splice(0))
    drawn++
  }
  await Promise.all(pending)
  for (const rel of Object.keys(old)) if (!next[rel]) fs.rmSync(path.join(outDir, rel), { force: true })
  fs.mkdirSync(outDir, { recursive: true })
  fs.writeFileSync(manifestFile, JSON.stringify(next))
  console.log(`og: ${cards.length + posters.length} cards, ${drawn} drawn in ${((Date.now() - t0) / 1000).toFixed(1)}s`)
}

main().catch((e) => { console.error(e); process.exit(1) })
