/* «چند درصد ایران را دیده‌ای؟»: what a reader marks, the numbers that come out of it, and how the whole map travels
 * in a short code. A province is unmarked, «رفته‌ام» (been there) or «زندگی کرده‌ام» (lived there); a World Heritage
 * property is seen or not. The code is the marks themselves, packed into a few letters, so a shared map needs no
 * account and nothing is stored on the server. Pure; the province facts (area, population) are the site's own. */
import { provinces } from '../../data/provinces'
import { cleanName } from '../birthday/cardName'

/** The order of the provinces inside a code. Fixed for ever: a code made today must read the same next year.
 * (model.test.ts checks that it is exactly the site's 31 provinces.) */
export const PROVINCE_ORDER = [
  'alborz', 'ardabil', 'bushehr', 'chaharmahal-bakhtiari', 'east-azerbaijan', 'fars', 'gilan', 'golestan', 'hamadan', 'hormozgan', 'ilam',
  'isfahan', 'kerman', 'kermanshah', 'khuzestan', 'kohgiluyeh-boyerahmad', 'kurdistan', 'lorestan', 'markazi', 'mazandaran', 'north-khorasan',
  'qazvin', 'qom', 'razavi-khorasan', 'semnan', 'sistan-baluchestan', 'south-khorasan', 'tehran', 'west-azerbaijan', 'yazd', 'zanjan',
] as const

/** The order of the World Heritage properties inside a code. Append only: a property UNESCO adds later goes at the
 * end, so older codes keep their meaning. (The test fails when data/heritage holds a property missing here.) */
export const HERITAGE_ORDER = [
  'khorramabad-valley', 'shahr-e-sukhteh', 'chogha-zanbil', 'hegmataneh', 'susa', 'pasargadae', 'persepolis', 'bisotun', 'shushtar', 'takht-e-soleyman',
  'sassanid-fars', 'armenian-monasteries', 'jameh-isfahan', 'gonbad-e-qabus', 'soltaniyeh', 'bam', 'sheikh-safi', 'meidan-emam', 'tabriz-bazaar', 'yazd',
  'golestan-palace', 'trans-iranian-railway', 'persian-garden', 'persian-qanat', 'persian-caravanserai', 'hawraman', 'maymand', 'alamut', 'hyrcanian-forests', 'lut-desert',
] as const
/** room in a code for properties added later */
const HERITAGE_BITS = 48

export type Mark = 0 | 1 | 2
export const MARK_NAME: Record<Mark, string> = { 0: 'ندیده‌ام', 1: 'رفته‌ام', 2: 'زندگی کرده‌ام' }
export const nextMark = (m: Mark): Mark => ((m + 1) % 3) as Mark

export interface Seen {
  /** province slug → 1 (been) or 2 (lived); unmarked provinces are absent */
  provinces: Readonly<Record<string, Mark>>
  /** World Heritage slugs the reader has seen */
  heritage: readonly string[]
}
export const EMPTY: Seen = { provinces: {}, heritage: [] }

/* ---------- the code: 'a' + base64url(8 bytes of province marks, 6 bytes of heritage bits) ---------- */
const VERSION = 'a'
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
const BYTES = 8 + HERITAGE_BITS / 8

function toB64(bytes: readonly number[]): string {
  let bits = 0, acc = 0, out = ''
  for (const b of bytes) { acc = (acc << 8) | b; bits += 8; while (bits >= 6) { bits -= 6; out += B64[(acc >> bits) & 63] } }
  if (bits) out += B64[(acc << (6 - bits)) & 63]
  return out
}
function fromB64(s: string): number[] | null {
  let bits = 0, acc = 0
  const out: number[] = []
  for (const ch of s) {
    const v = B64.indexOf(ch)
    if (v < 0) return null
    acc = ((acc << 6) | v) & 0xffff; bits += 6
    if (bits >= 8) { bits -= 8; out.push((acc >> bits) & 255) }
  }
  return out
}

export function encodeSeen(seen: Seen): string {
  const bytes = new Array<number>(BYTES).fill(0)
  PROVINCE_ORDER.forEach((slug, i) => { bytes[i >> 2] |= ((seen.provinces[slug] ?? 0) & 3) << ((i & 3) * 2) })
  HERITAGE_ORDER.forEach((slug, i) => { if (seen.heritage.includes(slug)) bytes[8 + (i >> 3)] |= 1 << (i & 7) })
  return VERSION + toB64(bytes)
}

/** The marks a code holds, or null when it is not a code this site made. */
export function decodeSeen(code: unknown): Seen | null {
  if (typeof code !== 'string' || code[0] !== VERSION || code.length !== 1 + Math.ceil((BYTES * 8) / 6)) return null
  const bytes = fromB64(code.slice(1))
  if (!bytes || bytes.length < BYTES) return null
  const marks: Record<string, Mark> = {}
  for (let i = 0; i < PROVINCE_ORDER.length; i++) {
    const v = (bytes[i >> 2] >> ((i & 3) * 2)) & 3
    if (v === 3) return null
    if (v) marks[PROVINCE_ORDER[i]] = v as Mark
  }
  const heritage = HERITAGE_ORDER.filter((_, i) => (bytes[8 + (i >> 3)] >> (i & 7)) & 1)
  const seen = { provinces: marks, heritage }
  // one code per map: a code with stray bits is not ours
  return encodeSeen(seen) === code ? seen : null
}

/* ---------- the numbers ---------- */
export interface SeenStats {
  /** provinces been to or lived in */
  count: number
  lived: number
  total: number
  /** share of the 31 provinces, whole percent */
  percent: number
  /** share of the country's area those provinces cover, whole percent */
  areaPercent: number
  /** people living in them (1395 census), as a share of the country, whole percent */
  peoplePercent: number
  heritage: number
  heritageTotal: number
  title: string
}

const TITLES: readonly [min: number, title: string][] = [[100, 'همهٔ ایران'], [81, 'ایران‌گرد'], [56, 'جهان‌دیده'], [36, 'راه‌دیده'], [16, 'مسافر'], [1, 'تازه‌سفر'], [0, 'هنوز در آغاز راه']]
/** the name a share of the provinces earns */
export const titleFor = (percent: number): string => TITLES.find(([min]) => percent >= min)![1]

export function statsOf(seen: Seen): SeenStats {
  const marked = provinces.filter((p) => seen.provinces[p.slug])
  const sum = (list: readonly { area: number; population: number }[], k: 'area' | 'population') => list.reduce((n, p) => n + p[k], 0)
  const count = marked.length
  // a single province is never 0%, and only all of them are 100%
  const share = (part: number, whole: number) => (part <= 0 ? 0 : part >= whole ? 100 : Math.min(99, Math.max(1, Math.round((part / whole) * 100))))
  const percent = share(count, provinces.length)
  return {
    count,
    lived: marked.filter((p) => seen.provinces[p.slug] === 2).length,
    total: provinces.length,
    percent,
    areaPercent: share(sum(marked, 'area'), sum(provinces, 'area')),
    peoplePercent: share(sum(marked, 'population'), sum(provinces, 'population')),
    heritage: seen.heritage.length,
    heritageTotal: HERITAGE_ORDER.length,
    title: titleFor(percent),
  }
}

/** Provinces not yet marked, largest first: where to go next. */
export const unseen = (seen: Seen) => provinces.filter((p) => !seen.provinces[p.slug]).sort((a, b) => b.area - a.area)

/* ---------- links ---------- */
export const SEEN_SIZES = {
  story: { w: 1080, h: 1920, label: 'استوری' },
  post: { w: 1080, h: 1350, label: 'پست' },
  square: { w: 1080, h: 1080, label: 'چهارگوش' },
  wide: { w: 1200, h: 630, label: 'افقی' },
} as const
export type SeenSize = keyof typeof SEEN_SIZES
export const isSeenSize = (s: unknown): s is SeenSize => typeof s === 'string' && Object.hasOwn(SEEN_SIZES, s)

export const parseName = (s: Record<string, unknown>): { n?: string } => { const n = cleanName(s.n); return n ? { n } : {} }
const q = (name: string | null) => (name ? `?n=${encodeURIComponent(name)}` : '')
/** /card/seen/<code>/<size>?n=… : the image */
export const seenImagePath = (code: string, size: SeenSize, name: string | null) => `/card/seen/${code}/${size}${q(name)}`
/** /seen/map/<code>?n=… : the page a shared link opens */
export const seenPagePath = (code: string, name: string | null) => `/seen/map/${code}${q(name)}`
export const seenFileName = (size: SeenSize) => `iiraan-my-iran-${size}.png`

const fa = (n: number) => n.toLocaleString('fa-IR', { useGrouping: false })
/** «من ۴۲٪ ایران را دیده‌ام» */
export const headline = (s: SeenStats, name: string | null) => (name ? `${name} ${fa(s.percent)}٪ ایران را دیده است` : `من ${fa(s.percent)}٪ ایران را دیده‌ام`)
/** the words that go with a shared map */
export function seenText(s: SeenStats, name: string | null): string {
  const parts = [`${fa(s.count)} از ${fa(s.total)} استان`]
  if (s.heritage) parts.push(`${fa(s.heritage)} از ${fa(s.heritageTotal)} میراث جهانی`)
  return `${headline(s, name)}: ${parts.join(' و ')}. تو چند درصد؟`
}

/* ---------- what the browser keeps ---------- */
export const SEEN_STORE = 'ih.seen.v1'
/** the saved map as text: the code, then the name */
export const packStore = (seen: Seen, name: string | null) => JSON.stringify({ c: encodeSeen(seen), n: name ?? '' })
export function unpackStore(raw: string | null): { seen: Seen; name: string | null } | null {
  if (!raw) return null
  try {
    const o = JSON.parse(raw) as { c?: unknown; n?: unknown }
    const seen = decodeSeen(o.c)
    return seen ? { seen, name: cleanName(o.n) } : null
  } catch { return null }
}

/** provinces two maps share */
export const shared = (a: Seen, b: Seen): string[] => PROVINCE_ORDER.filter((s) => a.provinces[s] && b.provinces[s])
