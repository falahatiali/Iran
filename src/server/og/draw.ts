/* One drawing room for every share card drawn on request (greeting cards, «ایران من» maps, quiz results…): the
 * resvg engine with the card fonts, a turnstile so CPU work never piles up (two drawings at a time, the rest wait a
 * few seconds), and a small store of the cards just drawn (a card is asked for again at once by the share sheet and
 * by whoever opens the link). When the wait is too long the answer is «try again shortly», never a broken page. */
import path from 'node:path'
import type { Measure } from '../../lib/og/card'
import { cardFonts, resvgMeasure, type CardFonts, type ResvgClass } from './resvg'
import { createLogger } from '../log'

const log = createLogger('cards')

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
const MAX_WAITING = 40
const MAX_WAIT_MS = 8000
let busy = 0
const line: (() => void)[] = []

async function turn<T>(work: () => Promise<T>): Promise<T | 'busy'> {
  if (busy >= MAX_BUSY) {
    if (line.length >= MAX_WAITING) return 'busy'
    const got = await new Promise<boolean>((resolve) => {
      const go = () => { clearTimeout(timer); resolve(true) }
      const timer = setTimeout(() => { const i = line.indexOf(go); if (i >= 0) line.splice(i, 1); resolve(false) }, MAX_WAIT_MS)
      line.push(go)
    })
    if (!got) return 'busy'
  }
  busy++
  try { return await work() } finally { busy--; line.shift()?.() }
}

/** the cards just drawn, newest last (about 30 MB at most) */
const KEEP = 150
const kept = new Map<string, Uint8Array>()
function keep(id: string, png: Uint8Array) {
  kept.delete(id)
  kept.set(id, png)
  if (kept.size > KEEP) kept.delete(kept.keys().next().value as string)
}

/** The PNG of one card. `id` names the card among all cards (it is the key of the store); `svg` draws it. */
export async function drawCard(id: string, svg: (measure: Measure) => string): Promise<Uint8Array | 'busy'> {
  const hit = kept.get(id)
  if (hit) return hit
  return turn(async () => {
    const again = kept.get(id)
    if (again) return again
    const { R, font, measure } = await loadEngine()
    const png = new R(svg(measure), { font, fitTo: { mode: 'original' } }).render().asPng()
    keep(id, png)
    return png
  })
}

export const plainResponse = (status: number, body: string, extra: Record<string, string> = {}) =>
  new Response(body, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', ...extra } })

/** The route's answer for a card that exists: the image, or «busy» with a time to try again. */
export async function cardResponse(id: string, svg: (measure: Measure) => string): Promise<Response> {
  try {
    const png = await drawCard(id, svg)
    if (png === 'busy') return plainResponse(503, 'busy', { 'Retry-After': '3' })
    return new Response(png as BodyInit, {
      headers: {
        'Content-Type': 'image/png',
        'Content-Length': String(png.byteLength),
        // the same link is the same card for whoever opens it
        'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch (e) {
    log.error('card render failed', e)
    return plainResponse(503, 'unavailable', { 'Retry-After': '5' })
  }
}
