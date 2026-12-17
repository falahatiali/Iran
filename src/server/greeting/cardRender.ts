/* The greeting cards, drawn on request (/card/greeting/<occasion>/<verse>/<design>/<size>?…): with names on them
 * they cannot be drawn ahead of time. resvg draws the SVG of lib/og/greetingCard.ts with the card fonts embedded.
 * Drawing is CPU work, and on the evening of Yalda many ask at once: at most two are drawn at a time, the rest wait
 * their turn for a few seconds, and a small store keeps the cards just drawn (a card is asked for again at once by
 * the share sheet and by whoever opens the link). If the wait is too long the answer is «try again shortly», never
 * a broken page. */
import path from 'node:path'
import { greetingCardSvg } from '../../lib/og/greetingCard'
import { cardYear, greetingFrom, isGreetingSize, parseSearch, type Greeting, type GreetingSize } from '../../lib/greeting/model'
import type { Measure } from '../../lib/og/card'
import { tehranToday } from '../../data/festivals/upcoming'
import { isOccasion } from '../../lib/greeting/model'
import { cardFonts, resvgMeasure, type CardFonts, type ResvgClass } from '../og/resvg'
import { createLogger } from '../log'

const log = createLogger('greeting')

interface Engine { R: ResvgClass; font: CardFonts; measure: Measure }
let engine: Promise<Engine> | null = null
function loadEngine(): Promise<Engine> {
  engine ??= import('@resvg/resvg-js').then(({ Resvg }) => {
    const font = cardFonts(path.resolve(process.cwd(), 'scripts/og/fonts'))
    return { R: Resvg, font, measure: resvgMeasure(Resvg, font) }
  }).catch((e: unknown) => { engine = null; throw e })
  return engine
}

/* ---------- a small turnstile: two at a time, the rest in line ---------- */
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

/* ---------- the cards just drawn (newest last; about 25 MB at most) ---------- */
const KEEP = 120
const kept = new Map<string, Uint8Array>()
function keep(id: string, png: Uint8Array) {
  kept.delete(id)
  kept.set(id, png)
  if (kept.size > KEEP) kept.delete(kept.keys().next().value as string)
}
const idOf = (g: Greeting, size: GreetingSize) => [g.occasion, g.verse.id, g.design, size, g.line, g.year, g.to ?? '', g.from ?? ''].join('|')

/** The PNG of one card. */
export async function renderGreeting(g: Greeting, size: GreetingSize): Promise<Uint8Array | 'busy'> {
  const id = idOf(g, size)
  const hit = kept.get(id)
  if (hit) return hit
  return turn(async () => {
    const again = kept.get(id)
    if (again) return again
    const { R, font, measure } = await loadEngine()
    const png = new R(greetingCardSvg(g, size, measure), { font, fitTo: { mode: 'original' } }).render().asPng()
    keep(id, png)
    return png
  })
}

const plain = (status: number, body: string, extra: Record<string, string> = {}) =>
  new Response(body, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', ...extra } })

/** The route's answer: the image, a 404 for a card that cannot exist, or «busy» with a time to try again. */
export async function greetingCardResponse(p: { occasion: string; verse: string; design: string; size: string }, url: URL): Promise<Response> {
  if (!isGreetingSize(p.size) || !isOccasion(p.occasion)) return plain(404, 'not found')
  const g = greetingFrom(p.occasion, p.verse, p.design, parseSearch(Object.fromEntries(url.searchParams)), cardYear(p.occasion, tehranToday(new Date())))
  if (!g) return plain(404, 'not found')
  try {
    const png = await renderGreeting(g, p.size)
    if (png === 'busy') return plain(503, 'busy', { 'Retry-After': '3' })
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
    return plain(503, 'unavailable', { 'Retry-After': '5' })
  }
}
