/* «چهار گوشهٔ من»: the home towns of a reader's four grandparents, and what the site already knows about them. The
 * reader picks up to four towns from the site's city index; the pick travels as a short code (Wikidata ids of the
 * towns, in slot order), so a shared page needs no account and nothing is stored on the server. Every line on the
 * page is a count, a distance or a sentence taken from the site's own city data; nothing here makes up a fact, and
 * a town with thin data simply shows less. Pure: the server resolves towns, the page and the card only read them. */
import { CITY_PERIODS, cityPeriod } from '../../data/cities/periods'
import type { CityPeriodId } from '../../data/cities/types'
import type { CityIndexRow } from '../city/search'
import { fa } from '../format'
import { CARD_SIZES, isCardSize, type CardSizeKey } from '../share/cardSizes'

/** The four slots, in the order a code keeps them. Fixed for ever: a code made today must read the same next year. */
export const SLOTS = [
  { key: 'father-father', label: 'پدرِ پدر' },
  { key: 'mother-father', label: 'مادرِ پدر' },
  { key: 'father-mother', label: 'پدرِ مادر' },
  { key: 'mother-mother', label: 'مادرِ مادر' },
] as const
export const SLOT_COUNT = SLOTS.length

/** A Wikidata item number: the id of a town in the city index. */
export type Qid = number
export type Picks = readonly [Qid | null, Qid | null, Qid | null, Qid | null]

/* ---------- the code: 'a_<slot>_<slot>_<slot>_<slot>', a slot being the id in base 36, or '-' when left empty ---------- */
const VERSION = 'a'
const EMPTY_SLOT = '-'
const SLOT_CODE = /^[1-9a-z][0-9a-z]{0,5}$/

export const encodeCorners = (picks: Picks): string => [VERSION, ...picks.map((id) => (id === null ? EMPTY_SLOT : id.toString(36)))].join('_')

/** The picks a code holds, or null when it is not a code this site made: wrong shape, a town the index does not
 * know (`known`), no town at all, or a spelling other than the one `encodeCorners` writes. */
export function decodeCorners(code: unknown, known: (id: Qid) => boolean): Picks | null {
  if (typeof code !== 'string' || code.length > 40) return null
  const parts = code.split('_')
  if (parts.length !== SLOT_COUNT + 1 || parts[0] !== VERSION) return null
  const picks = parts.slice(1).map((s) => (s === EMPTY_SLOT ? null : SLOT_CODE.test(s) ? parseInt(s, 36) : Number.NaN))
  if (picks.every((p) => p === null)) return null
  if (picks.some((p) => p !== null && !(Number.isSafeInteger(p) && known(p)))) return null
  const out = picks as unknown as Picks
  return encodeCorners(out) === code ? out : null
}

/** the picture a link to the page itself shows: Tabriz, Shiraz, Mashhad and Bandar Abbas, not anyone's family */
export const SAMPLE: readonly [Qid, Qid, Qid, Qid] = [80053, 6397066, 121157, 154814]

/* ---------- towns ---------- */
/** A town of the city index that has coordinates (the few that have none cannot be pinned, so they are not offered). */
export interface Place { id: Qid; slug: string; name: string; province: string | null; lat: number; lon: number; pop: number | null; sites: number }

export function placeOf(row: CityIndexRow): Place | null {
  const [slug, name, , province, id, lat, lon, pop, sites] = row
  return lat === null || lon === null ? null : { id, slug, name, province, lat, lon, pop, sites }
}

/** One find of a city's dig, as far as this feature reads it: the words are the city's own. */
export interface Finding { period: CityPeriodId; title: string; when: string }
export interface Town extends Place { oldest: Finding | null; notable: Finding | null }

/** the dig's layers, surface first; a layer further down is older */
const DEPTH = new Map<CityPeriodId, number>(CITY_PERIODS.map((p, i) => [p.id, i]))

export interface DigFind extends Finding { type: string; verified: boolean }

/** From a city's verified finds: the one in its oldest dated layer, and the first event of this site's own timeline.
 * A find with no period (`unknown`) is never called oldest. */
export function pickFindings(finds: readonly DigFind[]): { oldest: Finding | null; notable: Finding | null } {
  const verified = finds.filter((f) => f.verified)
  let oldest: DigFind | null = null
  for (const f of verified) {
    const d = DEPTH.get(f.period)
    if (d !== undefined && (!oldest || d > DEPTH.get(oldest.period)!)) oldest = f
  }
  const notable = verified.find((f) => f.type === 'event' && f !== oldest) ?? null
  const plain = (f: DigFind | null): Finding | null => (f ? { period: f.period, title: f.title, when: f.when } : null)
  return { oldest: plain(oldest), notable: plain(notable) }
}

/** a town with its roles: the slots it was picked for (the same town may be picked twice) */
export interface Corner { town: Town; roles: number[] }

export function cornersOf(picks: Picks, towns: ReadonlyMap<Qid, Town>): Corner[] {
  const out: Corner[] = []
  picks.forEach((id, slot) => {
    const town = id === null ? undefined : towns.get(id)
    if (!town) return
    const have = out.find((c) => c.town.id === town.id)
    if (have) have.roles.push(slot); else out.push({ town, roles: [slot] })
  })
  return out
}

export const rolesText = (roles: readonly number[]): string => roles.map((r) => SLOTS[r].label).join(' و ')

/* ---------- what is said about one town ---------- */
export interface Fact { label: string; value: string }
const grouped = (n: number) => n.toLocaleString('fa-IR')

/** At most three lines, each a value the city's data holds: its population, its oldest recorded layer, and the
 * first event of the site's timeline that names it (or else how many of its monuments are registered). */
export function factsOf(t: Town): Fact[] {
  const facts: Fact[] = []
  if (t.pop !== null) facts.push({ label: 'جمعیت', value: `${grouped(t.pop)} نفر` })
  if (t.oldest) facts.push({ label: 'کهن‌ترین لایهٔ ثبت‌شده', value: `${cityPeriod(t.oldest.period).name}، «${t.oldest.title}»` })
  if (t.notable) facts.push({ label: 'در گاه‌شمار سایت', value: `«${t.notable.title}» (${t.notable.when})` })
  else if (t.sites > 0) facts.push({ label: 'آثار ثبت‌شده', value: `${fa(t.sites)} اثر در فهرست آثار ملی ایران` })
  return facts
}

/* ---------- what the four together say ---------- */
export interface Summary {
  places: number
  provinces: number
  /** the two towns farthest apart, as the crow flies */
  farthest: { a: Town; b: Town; km: number } | null
  /** the town whose oldest recorded layer is the oldest of all, when one town alone holds it */
  oldest: Town | null
}

/** great-circle distance in kilometres (haversine, mean Earth radius) */
export function distanceKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const rad = Math.PI / 180
  const h = Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lon - a.lon) * rad) / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(h))
}

export function summarize(towns: readonly Town[]): Summary {
  let farthest: Summary['farthest'] = null
  for (let i = 0; i < towns.length; i++) {
    for (let j = i + 1; j < towns.length; j++) {
      const km = distanceKm(towns[i], towns[j])
      if (!farthest || km > farthest.km) farthest = { a: towns[i], b: towns[j], km }
    }
  }
  const dated = towns.filter((t) => t.oldest && DEPTH.has(t.oldest.period))
  const deepest = Math.max(...dated.map((t) => DEPTH.get(t.oldest!.period)!))
  const leaders = dated.filter((t) => DEPTH.get(t.oldest!.period) === deepest)
  return {
    places: towns.length,
    provinces: new Set(towns.map((t) => t.province).filter((p) => p !== null)).size,
    farthest: farthest && farthest.km > 0 ? { ...farthest, km: Math.round(farthest.km) } : null,
    oldest: dated.length > 1 && leaders.length === 1 ? leaders[0] : null,
  }
}

/** the lines under the map: only those the data supports */
export function summaryLines(s: Summary): string[] {
  const lines: string[] = []
  if (s.provinces > 0) lines.push(`${fa(s.places)} جا در ${fa(s.provinces)} استان`)
  if (s.farthest) lines.push(`فاصلهٔ هوایی دورترین دو جا: حدود ${grouped(s.farthest.km)} کیلومتر`)
  if (s.oldest) lines.push(`کهن‌ترین لایهٔ ثبت‌شده در ${s.oldest.name} است: ${cityPeriod(s.oldest.oldest!.period).name}`)
  return lines
}

const COUNT_WORDS = ['', 'یک', 'دو', 'سه', 'چهار']
/** 1 to 4 in words, as a child counts them */
export const countWord = (n: number) => COUNT_WORDS[n] ?? fa(n)
export const kicker = (s: Summary) => `${countWord(s.places)} جا، یک گره`
export const HEADING = 'چهار گوشهٔ یک خانواده'
export const NOT_PROOF = 'این تصویر جاهاست، نه سند تبار.'

/** the words that go with a shared page */
export function cornersText(corners: readonly Corner[], s: Summary): string {
  const names = corners.map((c) => c.town.name).join('، ')
  const first = summaryLines(s)[0]
  return `چهار گوشهٔ خانوادهٔ من: ${names}. ${first ? `${first}. ` : ''}چهار گوشهٔ تو کجاست؟`
}

/* ---------- links ---------- */
/** the code a link to change an earlier pick carries (?c=), kept only when it is the right shape */
export const parseEdit = (s: Record<string, unknown>): { c?: string } => (typeof s.c === 'string' && s.c.length <= 40 && s.c.startsWith(`${VERSION}_`) ? { c: s.c } : {})
export const CORNERS_SIZES = CARD_SIZES
export type CornersSize = CardSizeKey
export const isCornersSize = isCardSize
/** /corners/r/<code> : the page a shared link opens */
export const cornersPagePath = (code: string) => `/corners/r/${code}`
/** /card/corners/<code>/<size> : the image */
export const cornersImagePath = (code: string, size: CornersSize) => `/card/corners/${code}/${size}`
export const cornersFileName = (size: CornersSize) => `iiraan-four-corners-${size}.png`
