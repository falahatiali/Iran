/* «کجای ایران؟»: one province a day, shown only as its outline; five guesses. A wrong guess answers with how far
 * the guessed province is from the right one and in which direction, and a coloured square; the squares are what a
 * reader shares, so a result never gives the answer away. The puzzle of a day is the same for everyone and comes
 * from the day alone, so nothing is stored on a server. Pure; the outlines are data/provinces/map.ts (geoBoundaries
 * on OpenStreetMap data, ODbL) and every hint is a figure from data/provinces. */
import { provinces, type ProvinceEntry } from '../../data/provinces'
import { PROVINCE_MAP, PROVINCE_SHAPES } from '../../data/provinces/map'
import { dayNumber, isoDate, JALALI_MONTHS, parseIso, toJalali, type YMD } from '../daily/calendar'
import { mulberry32, shuffle } from '../play/rng'
import { PROVINCE_ORDER } from '../seen/model'

export const WHERE_TRIES = 5
/** the first puzzle: 26 Azar 1405 */
export const WHERE_FIRST = '2026-12-17'
const FIRST_DAY = dayNumber(parseIso(WHERE_FIRST)!)

const fa = (n: number) => n.toLocaleString('fa-IR', { useGrouping: false })
const BY_SLUG = new Map(provinces.map((p) => [p.slug, p]))
export const whereProvince = (slug: string): ProvinceEntry => BY_SLUG.get(slug)!

/** A day of the game, or null for what is not one (before the first puzzle, not a date). */
export function whereDay(iso: string): { iso: string; n: number; ymd: YMD } | null {
  const ymd = parseIso(iso)
  if (!ymd || isoDate(ymd) !== iso) return null
  const real = new Date(Date.UTC(ymd.y, ymd.m - 1, ymd.d))
  if (real.getUTCMonth() !== ymd.m - 1) return null
  const n = dayNumber(ymd) - FIRST_DAY + 1
  return n >= 1 && n <= 36_500 ? { iso, n, ymd } : null
}

/** «۲۶ آذر ۱۴۰۵» */
export function whereDateLabel(ymd: YMD): string {
  const j = toJalali(ymd)
  return `${fa(j.d)} ${JALALI_MONTHS[j.m - 1]} ${fa(j.y)}`
}

/** The province of puzzle n. Every 31 days each province comes once, in an order of that round's own, and a round
 * never opens with the province the last one closed with. Fixed for ever (model.test.ts pins some days). */
export function whereAnswer(n: number): string {
  const size = PROVINCE_ORDER.length
  const round = Math.floor((n - 1) / size)
  const order = (r: number) => shuffle(PROVINCE_ORDER, mulberry32(0x1a2b3c + r * 7919))
  const now = order(round)
  if (round > 0) {
    const before = order(round - 1)
    // the swap an earlier round made does not move its last province, so this reads the true last one
    if (now[0] === before[size - 1]) [now[0], now[1]] = [now[1], now[0]]
  }
  return now[(n - 1) % size]
}

/* ---- where a province is: the point its name is written at on the map, turned back into degrees ---- */
export function centreOf(slug: string): { lat: number; lon: number } {
  const [x, y] = PROVINCE_SHAPES[slug].at
  return { lon: PROVINCE_MAP.lon0 + x / (PROVINCE_MAP.scale * PROVINCE_MAP.cos), lat: PROVINCE_MAP.lat0 - y / PROVINCE_MAP.scale }
}
const rad = (d: number) => (d * Math.PI) / 180

/** kilometres between the centres of two provinces, to the nearest ten (the centres are approximate) */
export function distanceKm(a: string, b: string): number {
  if (a === b) return 0
  const p = centreOf(a), q = centreOf(b)
  const h = Math.sin(rad(q.lat - p.lat) / 2) ** 2 + Math.cos(rad(p.lat)) * Math.cos(rad(q.lat)) * Math.sin(rad(q.lon - p.lon) / 2) ** 2
  return Math.max(10, Math.round((2 * 6371 * Math.asin(Math.sqrt(h))) / 10) * 10)
}

export const DIRECTIONS = ['شمال', 'شمال شرق', 'شرق', 'جنوب شرق', 'جنوب', 'جنوب غرب', 'غرب', 'شمال غرب'] as const
export const ARROWS = ['⬆️', '↗️', '➡️', '↘️', '⬇️', '↙️', '⬅️', '↖️'] as const
/** which way to go from the guess to reach the answer: 0 north, then clockwise by eighths */
export function directionTo(from: string, to: string): number {
  const p = centreOf(from), q = centreOf(to)
  const y = Math.sin(rad(q.lon - p.lon)) * Math.cos(rad(q.lat))
  const x = Math.cos(rad(p.lat)) * Math.sin(rad(q.lat)) - Math.sin(rad(p.lat)) * Math.cos(rad(q.lat)) * Math.cos(rad(q.lon - p.lon))
  const deg = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360
  return Math.round(deg / 45) % 8
}

/** The square of a guess: g right, y near (under 300 km), o middling (under 700 km), r far. */
export type Tone = 'g' | 'y' | 'o' | 'r'
export const TONE_SQUARE: Record<Tone, string> = { g: '🟩', y: '🟨', o: '🟧', r: '🟥' }
export const TONE_NAME: Record<Tone, string> = { g: 'درست', y: 'نزدیک', o: 'نه چندان دور', r: 'دور' }
export const toneOf = (km: number): Tone => (km === 0 ? 'g' : km < 300 ? 'y' : km < 700 ? 'o' : 'r')

export interface Guess { slug: string; km: number; dir: number; tone: Tone }
export function judge(guess: string, answer: string): Guess {
  const km = distanceKm(guess, answer)
  return { slug: guess, km, dir: km ? directionTo(guess, answer) : 0, tone: toneOf(km) }
}

/** A game: the guesses so far. Won when the last one is right; over when won or out of tries. */
export const isWon = (g: readonly Guess[]) => g.length > 0 && g[g.length - 1].tone === 'g'
export const isOver = (g: readonly Guess[]) => isWon(g) || g.length >= WHERE_TRIES

/** What the game tells after each miss, in this order. Each is a figure of the province from data/provinces. */
export function hintsFor(answer: string, misses: number): { label: string; value: string }[] {
  const p = whereProvince(answer)
  const byArea = [...provinces].sort((a, b) => b.area - a.area).findIndex((x) => x.slug === answer) + 1
  const all = [
    { label: 'مساحت', value: `${p.area.toLocaleString('fa-IR')} کیلومتر مربع (رتبهٔ ${fa(byArea)} در بزرگی میان ${fa(provinces.length)} استان)` },
    { label: 'جمعیت در سرشماری ۱۳۹۵', value: `${p.population.toLocaleString('fa-IR')} نفر` },
    { label: 'شمار شهرستان‌ها', value: fa(p.counties) },
    { label: 'حرف نخست نام مرکز استان', value: `«${p.capital[0]}»` },
  ]
  return all.slice(0, Math.max(0, Math.min(misses, all.length)))
}

/* ---- a result as a short code: the tones in order, e.g. "rog" (won on the third) or "rrooy" (lost) ---- */
export const WHERE_CODE = /^[yor]{0,4}g$|^[yor]{5}$/
export const resultCode = (g: readonly Guess[]) => g.map((x) => x.tone).join('')
export const codeTones = (code: string): Tone[] | null => (WHERE_CODE.test(code) ? ([...code] as Tone[]) : null)
export const codeWon = (code: string) => code.endsWith('g')
/** «۳ از ۵» or «✗ از ۵» */
export const scoreLabel = (code: string) => `${codeWon(code) ? fa(code.length) : '✗'} از ${fa(WHERE_TRIES)}`

export const WHERE_SIZES = {
  story: { w: 1080, h: 1920, label: 'استوری' },
  post: { w: 1080, h: 1350, label: 'پست' },
  square: { w: 1080, h: 1080, label: 'مربع' },
  wide: { w: 1200, h: 630, label: 'پیوند' },
} as const
export type WhereSize = keyof typeof WHERE_SIZES
export const isWhereSize = (s: string): s is WhereSize => s in WHERE_SIZES

export const wherePagePath = (iso: string, code?: string) => `/where/${iso}${code ? `?r=${code}` : ''}`
export const whereImagePath = (iso: string, code: string, size: WhereSize) => `/card/where/${iso}/${code || 'new'}/${size}`
export const whereFileName = (iso: string, size: WhereSize) => `iiraan-where-${iso}-${size}.png`

/** The text that travels with a result: the squares, never the province. */
export function whereText(day: { n: number; ymd: YMD }, guesses: readonly Guess[]): string {
  const code = resultCode(guesses)
  const rows = guesses.map((g) => `${TONE_SQUARE[g.tone]}${g.tone === 'g' ? '' : ` ${ARROWS[g.dir]}`}`).join('\n')
  return `کجای ایران؟ شمارهٔ ${fa(day.n)} (${whereDateLabel(day.ymd)})\n${scoreLabel(code)}\n${rows}\nتو هم حدس بزن:`
}

/* ---- what the browser keeps: each day's guesses, and from them the reader's record ---- */
export const WHERE_STORE = 'ih.where.v1'
export type WhereStore = Record<string, string[]>
export function cleanStore(raw: unknown): WhereStore {
  const out: WhereStore = {}
  if (!raw || typeof raw !== 'object') return out
  for (const [iso, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!whereDay(iso) || !Array.isArray(v)) continue
    const slugs = v.filter((s): s is string => typeof s === 'string' && BY_SLUG.has(s)).slice(0, WHERE_TRIES)
    if (slugs.length) out[iso] = slugs
  }
  return out
}
export function guessesOf(iso: string, slugs: readonly string[]): Guess[] {
  const day = whereDay(iso)
  if (!day) return []
  const answer = whereAnswer(day.n)
  const out: Guess[] = []
  for (const s of slugs) { if (isOver(out)) break; out.push(judge(s, answer)) }
  return out
}

export interface WhereStats { played: number; won: number; streak: number; best: number; spread: number[] }
/** The record over finished days. A streak is days in a row won, ending today or yesterday. */
export function statsOf(store: WhereStore, todayIso: string): WhereStats {
  const spread = Array.from({ length: WHERE_TRIES }, () => 0)
  const wonDays: number[] = []
  let played = 0
  for (const [iso, slugs] of Object.entries(store)) {
    const g = guessesOf(iso, slugs)
    if (!isOver(g)) continue
    played++
    if (isWon(g)) { spread[g.length - 1]++; wonDays.push(whereDay(iso)!.n) }
  }
  wonDays.sort((a, b) => a - b)
  let best = 0, run = 0, streak = 0
  wonDays.forEach((n, i) => { run = i > 0 && wonDays[i - 1] === n - 1 ? run + 1 : 1; best = Math.max(best, run) })
  const today = whereDay(todayIso)?.n ?? 0
  const last = wonDays[wonDays.length - 1]
  if (last !== undefined && last >= today - 1) { streak = 1; for (let i = wonDays.length - 1; i > 0 && wonDays[i - 1] === wonDays[i] - 1; i--) streak++ }
  return { played, won: wonDays.length, streak, best, spread }
}

/** The outline of a province in a box of its own: the view box to draw its path in. */
export function outlineBox(slug: string, pad = 0.08): string {
  const [x, y, w, h] = PROVINCE_SHAPES[slug].box
  const side = Math.max(w, h) * (1 + 2 * pad)
  return `${(x + w / 2 - side / 2).toFixed(1)} ${(y + h / 2 - side / 2).toFixed(1)} ${side.toFixed(1)} ${side.toFixed(1)}`
}
