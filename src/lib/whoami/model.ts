/* «تو کدام چهرهٔ تاریخی؟»: from twelve answers to a figure. The answers add up to a profile over ten traits; each
 * figure has its own profile (data/whoami/figures.ts); the nearest figure is the one whose profile points the same
 * way (cosine), so a figure with many traits has no head start. The twelve answers travel as four letters, and a
 * shared result is worked out again from them: nothing about a reader is stored. Pure. */
import { FIGURES, TRAITS, type Figure, type Trait } from '../../data/whoami/figures'
import { QUESTIONS } from '../../data/whoami/questions'
import { cleanName } from '../birthday/cardName'

export type Answers = readonly number[]
type Profile = Record<Trait, number>

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
const VERSION = 'a'

export const isComplete = (a: readonly (number | null)[]): a is number[] => a.length === QUESTIONS.length && a.every((x, i) => x !== null && Number.isInteger(x) && x >= 0 && x < QUESTIONS[i].options.length)

/** twelve answers (two bits each) as 'a' + four letters */
export function encodeAnswers(a: Answers): string {
  let out = VERSION
  for (let i = 0; i < a.length; i += 3) out += B64[a[i] | (a[i + 1] << 2) | (a[i + 2] << 4)]
  return out
}
export function decodeAnswers(code: unknown): number[] | null {
  if (typeof code !== 'string' || code.length !== 1 + QUESTIONS.length / 3 || code[0] !== VERSION) return null
  const out: number[] = []
  for (const ch of code.slice(1)) {
    const v = B64.indexOf(ch)
    if (v < 0) return null
    out.push(v & 3, (v >> 2) & 3, (v >> 4) & 3)
  }
  return isComplete(out) ? out : null
}

export function profileOf(a: Answers): Profile {
  const p = Object.fromEntries(TRAITS.map((t) => [t, 0])) as Profile
  a.forEach((x, qi) => { for (const [t, v] of Object.entries(QUESTIONS[qi].options[x].w)) p[t as Trait] += v })
  return p
}
const figureProfile = (f: Figure): Profile => Object.fromEntries(TRAITS.map((t) => [t, f.why[t]?.[0] ?? 0])) as Profile
const norm = (p: Profile) => Math.sqrt(TRAITS.reduce((s, t) => s + p[t] * p[t], 0))
const cosine = (a: Profile, b: Profile) => { const n = norm(a) * norm(b); return n ? TRAITS.reduce((s, t) => s + a[t] * b[t], 0) / n : 0 }

/** how near every figure is (0 to 1), in the figures' own order */
export const nearness = (a: Answers): number[] => { const me = profileOf(a); return FIGURES.map((f) => cosine(me, figureProfile(f))) }

export interface Reason { trait: Trait; quote: string }
export interface Match {
  figure: Figure
  /** how near, 0 to 100 */
  percent: number
  /** the traits the reader and the figure share, the reader's strongest first, each with the page's own sentence */
  reasons: Reason[]
}
export interface Result {
  best: Match
  /** the next two, never the same figure */
  near: Match[]
  /** the reader's traits, strongest first, those with no points left out */
  traits: { trait: Trait; points: number }[]
}

export function resultOf(a: Answers): Result {
  const me = profileOf(a)
  const order = (t1: Trait, t2: Trait) => me[t2] - me[t1] || TRAITS.indexOf(t1) - TRAITS.indexOf(t2)
  const matches = FIGURES.map((figure, i): Match & { i: number; raw: number } => {
    const raw = cosine(me, figureProfile(figure))
    const shared = (Object.keys(figure.why) as Trait[]).filter((t) => me[t] > 0).sort((x, y) => order(x, y) || 0)
    // a quote is shown once even when it stands for two traits
    const seen = new Set<string>()
    const reasons = shared.map((trait) => ({ trait, quote: figure.why[trait]![1] })).filter((r) => !seen.has(r.quote) && !!seen.add(r.quote)).slice(0, 3)
    return { figure, percent: Math.max(1, Math.min(99, Math.round(raw * 100))), reasons, i, raw }
  }).sort((x, y) => y.raw - x.raw || x.i - y.i)
  const strip = ({ figure, percent, reasons }: Match): Match => ({ figure, percent, reasons })
  return {
    best: strip(matches[0]),
    near: matches.slice(1, 3).map(strip),
    traits: TRAITS.filter((t) => me[t] > 0).sort(order).map((trait) => ({ trait, points: me[trait] })),
  }
}

/* ---------- links ---------- */
export const WHO_SIZES = {
  story: { w: 1080, h: 1920, label: 'استوری' },
  post: { w: 1080, h: 1350, label: 'پست' },
  square: { w: 1080, h: 1080, label: 'چهارگوش' },
  wide: { w: 1200, h: 630, label: 'افقی' },
} as const
export type WhoSize = keyof typeof WHO_SIZES
export const isWhoSize = (s: unknown): s is WhoSize => typeof s === 'string' && Object.hasOwn(WHO_SIZES, s)

export const parseName = (s: Record<string, unknown>): { n?: string } => { const n = cleanName(s.n); return n ? { n } : {} }
const q = (name: string | null) => (name ? `?n=${encodeURIComponent(name)}` : '')
export const whoImagePath = (code: string, size: WhoSize, name: string | null) => `/card/whoami/${code}/${size}${q(name)}`
export const whoPagePath = (code: string, name: string | null) => `/whoami/r/${code}${q(name)}`
export const whoFileName = (figure: Figure, size: WhoSize) => `iiraan-whoami-${figure.id}-${size}.png`

/** «من به سعدی نزدیک‌ترم» */
export const headline = (figure: Figure, name: string | null) => (name ? `${name} به ${figure.name} نزدیک‌تر است` : `من به ${figure.name} نزدیک‌ترم`)
export const whoText = (r: Result, name: string | null) => `${headline(r.best.figure, name)}. تو کدام چهرهٔ تاریخ ایرانی؟ دوازده پرسش کوتاه.`

export const WHO_STORE = 'ih.whoami.v1'
