/* «کارت تبریک»: what a card is made of and how it travels in a link. A card is an occasion, a verse (data/greeting/
 * verses.ts), a design, one of the fixed greeting lines, the year, and two optional names (to and from). The names
 * come from a link anyone can craft, so they go through cleanName; everything else is picked from a list, so no card
 * can carry a sentence the site did not write or a verse it does not hold. Pure. */
import { cleanName } from '../birthday/cardName'
import { verseById, versesFor, type GreetingVerse, type Occasion } from '../../data/greeting/verses'

export const OCCASIONS: readonly Occasion[] = ['yalda', 'nowruz']
export const isOccasion = (s: unknown): s is Occasion => s === 'yalda' || s === 'nowruz'

export const OCCASION_NAME: Record<Occasion, string> = { yalda: 'یلدا', nowruz: 'نوروز' }

/** the fixed greeting lines; the first is the default */
export const GREETINGS: Record<Occasion, readonly string[]> = {
  yalda: ['یلدا مبارک', 'شب چله خوش', 'یلدایتان فرخنده', 'شب یلدا مبارک'],
  nowruz: ['نوروز پیروز', 'نوروز مبارک', 'سال نو فرخنده', 'هر روزتان نوروز، نوروزتان پیروز'],
}

export const DESIGNS = ['anar', 'shab', 'kashi', 'shokufeh', 'sabzeh', 'termeh'] as const
export type Design = (typeof DESIGNS)[number]
export const isDesign = (s: unknown): s is Design => typeof s === 'string' && (DESIGNS as readonly string[]).includes(s)
export const DESIGN_NAME: Record<Design, string> = { anar: 'انار', shab: 'شب چله', kashi: 'کاشی', shokufeh: 'شکوفه', sabzeh: 'سبزه', termeh: 'ترمه' }
/** the designs in the order each occasion offers them */
export const DESIGNS_FOR: Record<Occasion, readonly Design[]> = {
  yalda: ['anar', 'shab', 'kashi', 'termeh', 'shokufeh', 'sabzeh'],
  nowruz: ['shokufeh', 'sabzeh', 'kashi', 'termeh', 'shab', 'anar'],
}

export const GREETING_SIZES = {
  story: { w: 1080, h: 1920, label: 'استوری' },
  post: { w: 1080, h: 1350, label: 'پست' },
  square: { w: 1080, h: 1080, label: 'چهارگوش' },
  wide: { w: 1200, h: 630, label: 'افقی' },
} as const
export type GreetingSize = keyof typeof GREETING_SIZES
export const isGreetingSize = (s: unknown): s is GreetingSize => typeof s === 'string' && Object.hasOwn(GREETING_SIZES, s)

export interface Greeting {
  occasion: Occasion
  verse: GreetingVerse
  design: Design
  /** index into GREETINGS[occasion] */
  line: number
  /** Solar Hijri year on the card */
  year: number
  to: string | null
  from: string | null
}

export const YEAR_MIN = 1404
export const YEAR_MAX = 1420

/** The year a card made on `today` is for: Yalda falls in the year it is made (30 Azar; a card made in the first
 * days of Dey still belongs to the Yalda just past); a Nowruz card made from Farvardin 20 on is for the next Nowruz. */
export function cardYear(occasion: Occasion, today: { y: number; m: number; d: number }): number {
  if (occasion === 'yalda') return today.y
  return today.m === 1 && today.d < 20 ? today.y : today.y + 1
}

const int = (v: unknown): number | null => {
  const n = typeof v === 'number' ? v : typeof v === 'string' && /^\d{1,4}$/.test(v) ? Number(v) : NaN
  return Number.isInteger(n) ? n : null
}

export interface GreetingSearch { g?: number; y?: number; n?: string; to?: string }

/** The query of a card link, cleaned: only what is valid survives. */
export function parseSearch(s: Record<string, unknown>): GreetingSearch {
  const out: GreetingSearch = {}
  const g = int(s.g)
  if (g !== null && g > 0 && g < 8) out.g = g
  const y = int(s.y)
  if (y !== null && y >= YEAR_MIN && y <= YEAR_MAX) out.y = y
  const n = cleanName(s.n)
  if (n) out.n = n
  const to = cleanName(s.to)
  if (to) out.to = to
  return out
}

/** A card from the parts of its link, or null when the occasion, verse or design is not a real one. A verse can be
 * sent for either occasion (a link is a link), but the pickers only offer the ones that fit. */
export function greetingFrom(occasion: string, verseId: string, design: string, search: GreetingSearch, fallbackYear: number): Greeting | null {
  if (!isOccasion(occasion) || !isDesign(design)) return null
  const verse = verseById(verseId)
  if (!verse) return null
  const line = search.g !== undefined && search.g < GREETINGS[occasion].length ? search.g : 0
  return { occasion, verse, design, line, year: search.y ?? fallbackYear, to: search.to ?? null, from: search.n ?? null }
}

/** the verse and design a studio opens with */
export const DEFAULT_CARD: Record<Occasion, { verse: string; design: Design }> = {
  yalda: { verse: 'hafez-166-4', design: 'anar' },
  nowruz: { verse: 'hafez-454-1', design: 'shokufeh' },
}
export const defaultVerse = (o: Occasion): GreetingVerse => verseById(DEFAULT_CARD[o].verse) ?? versesFor(o)[0]

function query(g: Greeting, withYear: boolean): string {
  const q = new URLSearchParams()
  if (g.line) q.set('g', String(g.line))
  if (withYear) q.set('y', String(g.year))
  if (g.to) q.set('to', g.to)
  if (g.from) q.set('n', g.from)
  const s = q.toString()
  return s ? `?${s}` : ''
}
const base = (g: Greeting) => `${g.occasion}/${g.verse.id}/${g.design}`
/** /card/greeting/yalda/hafez-166-4/anar/story?… : the image */
export const greetingImagePath = (g: Greeting, size: GreetingSize) => `/card/greeting/${base(g)}/${size}${query(g, true)}`
/** /greeting/card/yalda/hafez-166-4/anar?… : the page a shared link opens */
export const greetingPagePath = (g: Greeting) => `/greeting/card/${base(g)}${query(g, true)}`
export const greetingFileName = (g: Greeting, size: GreetingSize) => `iiraan-${g.occasion}-${g.year}-${size}.png`

const fa = (n: number) => n.toLocaleString('fa-IR', { useGrouping: false })
/** «یلدای ۱۴۰۵» / «نوروز ۱۴۰۶» */
export const occasionYear = (g: Pick<Greeting, 'occasion' | 'year'>) => (g.occasion === 'yalda' ? `یلدای ${fa(g.year)}` : `نوروز ${fa(g.year)}`)
export const greetingLine = (g: Pick<Greeting, 'occasion' | 'line'>) => GREETINGS[g.occasion][g.line] ?? GREETINGS[g.occasion][0]

/** The words that go with a shared card (the text of a message, the alt of the image). */
export function greetingText(g: Greeting): string {
  const head = g.to ? `${g.to} جان، ${greetingLine(g)}` : greetingLine(g)
  const verse = g.verse.lines.join(" / ")
  return `${head}\n«${verse}»`
}
