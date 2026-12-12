/* The birthday share cards, drawn on request (/card/birthday/<MM-DD>/<size>?n=<name>): with an optional name in them
 * they cannot be drawn ahead of time. resvg draws the SVG of lib/og/dayCard.ts with the card fonts embedded, so the
 * image looks the same everywhere. Drawing is CPU work: at most two at a time; when busy, or if anything fails, the
 * reader is sent to the day's prebuilt link-preview card instead of an error. */
import path from 'node:path'
import { fromKey, parseKey } from '../../lib/birthday/date'
import { cleanName } from '../../lib/birthday/cardName'
import { dayCardText } from '../../lib/birthday/cardText'
import { dayCardSvg, isDayCardSize, type DayCardSize } from '../../lib/og/dayCard'
import type { Measure } from '../../lib/og/card'
import { tehranToday } from '../../data/festivals/upcoming'
import { cardFonts, resvgMeasure, type CardFonts, type ResvgClass } from '../og/resvg'
import { birthdayDay } from './day'
import { createLogger } from '../log'

const log = createLogger('birthday')

interface Engine { R: ResvgClass; font: CardFonts; measure: Measure }
let engine: Promise<Engine> | null = null
function loadEngine(): Promise<Engine> {
  engine ??= import('@resvg/resvg-js').then(({ Resvg }) => {
    const font = cardFonts(path.resolve(process.cwd(), 'scripts/og/fonts'))
    return { R: Resvg, font, measure: resvgMeasure(Resvg, font) }
  }).catch((e: unknown) => { engine = null; throw e })
  return engine
}

const MAX_BUSY = 2
let busy = 0
/** cards without a name are the same for everyone: kept, up to every day in every size */
const kept = new Map<string, Uint8Array>()
const KEEP = 366 * 3

/** The PNG of one card, or null when the day or size is not a real one. */
export async function renderDayCard(md: string, size: DayCardSize, name: string | null): Promise<Uint8Array | null> {
  const today = tehranToday(new Date())
  const b = parseKey(md) ? fromKey(md, today) : null
  if (!b) return null
  const id = `${b.key}|${size}`
  const hit = name ? undefined : kept.get(id)
  if (hit) return hit
  const { R, font, measure } = await loadEngine()
  const svg = dayCardSvg(dayCardText(await birthdayDay(b, today), name), size, measure)
  const png = new R(svg, { font, fitTo: { mode: 'original' } }).render().asPng()
  if (!name) { if (kept.size >= KEEP) kept.clear(); kept.set(id, png) }
  return png
}

/** The route's answer: the image, a 404 for a day or size that does not exist, or the prebuilt card when busy. */
export async function dayCardResponse(md: string, size: string, url: URL): Promise<Response> {
  if (!parseKey(md) || !isDayCardSize(size)) return new Response('not found', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
  const fallback = () => new Response(null, { status: 302, headers: { Location: `/og/birthday/${md}.jpg`, 'Cache-Control': 'no-store' } })
  if (busy >= MAX_BUSY) return fallback()
  busy++
  try {
    const png = await renderDayCard(md, size, cleanName(url.searchParams.get('n')))
    if (!png) return new Response('not found', { status: 404 })
    return new Response(png as BodyInit, {
      headers: {
        'Content-Type': 'image/png',
        'Content-Length': String(png.byteLength),
        // a day's card changes only when the site's data does; a link with a name is the same for whoever opens it
        'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch (e) {
    log.error('card render failed', e)
    return fallback()
  } finally { busy-- }
}
