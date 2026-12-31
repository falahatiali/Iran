/* The illustrated Safarnameh: which stops a section opens, the route drawn so far, where a point falls on the base
 * map, the sentence of the book that names a place, and the remembered reading position. Pure; the text and the
 * gazetteer come in as arguments or from data/safarnameh. */
import { PLACES, STOPS, type Place, type Stop } from '../../data/safarnameh/places'

export const SECTIONS = 100
export const POS_STORE = 'iiraan.safarnameh.pos.v1'
export interface SectionText { title: string; text: string }

/** «بخش ۱۲» from a route parameter; null for anything that is not a whole number from 1 to 100 */
export function parseSection(raw: unknown): number | null {
  const n = typeof raw === 'string' && /^\d{1,3}$/.test(raw) ? Number(raw) : typeof raw === 'number' ? raw : NaN
  return Number.isInteger(n) && n >= 1 && n <= SECTIONS ? n : null
}
export const cleanPosition = (raw: unknown): number | null => parseSection((raw as { section?: unknown } | null)?.section)

const byId = new Map(PLACES.map((p) => [p.id, p]))
export interface Visit { stop: Stop; place: Place }
export const VISITS: readonly Visit[] = STOPS.map((stop) => ({ stop, place: byId.get(stop.place)! }))

/** the places this section opens (marked on the map) */
export const visitsIn = (section: number): Visit[] => VISITS.filter((v) => v.stop.section === section)
/** every place reached up to and including this section */
export const visitsThrough = (section: number): Visit[] => VISITS.filter((v) => v.stop.section <= section)
/** the place the reader is at: the last stop at or before this section (null before the first) */
export const hereAt = (section: number): Visit | null => visitsThrough(section).at(-1) ?? null

export interface Leg { from: Place; to: Place; section: number }
/** the legs of the route up to this section: only between places whose position is sure, so a doubtful point never bends the line */
export function routeThrough(section: number): Leg[] {
  const sure = visitsThrough(section).filter((v) => v.place.certainty === 'sure')
  const legs: Leg[] = []
  for (let i = 1; i < sure.length; i++) if (sure[i].place.id !== sure[i - 1].place.id) legs.push({ from: sure[i - 1].place, to: sure[i].place, section: sure[i].stop.section })
  return legs
}
/** the legs this very section adds (the ones to walk) */
export const newLegs = (section: number): Leg[] => routeThrough(section).filter((l) => l.section === section)

/** the base map of data/basemap.ts: equirectangular, d3-style, longitude 18 to 80, latitude about 12 to 50 */
export const MAP = { width: 800, height: 460, scale: 739.3003808139655, center: [49, 31] as const }
export function project(lat: number, lon: number): [number, number] {
  const r = Math.PI / 180
  return [MAP.width / 2 + MAP.scale * (lon - MAP.center[0]) * r, MAP.height / 2 - MAP.scale * (lat - MAP.center[1]) * r]
}

const letters = '\u0600-\u06FF'
/** where the name stands in the text as a word of its own */
export function wordIn(name: string): RegExp {
  return new RegExp(`(?<![${letters}])${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![${letters}])`)
}
/** the sentence (or the line, if there is no full stop) of the section that names the place; the heading if only the heading does */
export function sentenceNaming(s: SectionText, name: string, find?: string): { text: string; inHeading: boolean } | null {
  const re = find ? new RegExp(find) : wordIn(name)
  for (const para of s.text.split(/\n+/)) {
    const m = re.exec(para)
    if (!m) continue
    const from = Math.max(para.lastIndexOf('.', m.index) + 1, 0)
    const dot = para.indexOf('.', m.index + m[0].length)
    const piece = para.slice(from, dot === -1 ? undefined : dot + 1).trim()
    return { text: piece.length > 420 ? `${piece.slice(Math.max(0, m.index - from - 160), m.index - from + 260).trim()}…`.replace(/^/, '…') : piece, inHeading: false }
  }
  return wordIn(name).test(s.title) ? { text: s.title, inHeading: true } : null
}

export const sectionPath = (n: number) => `/library/safarnameh/${n}`
export const allSectionPaths = (): string[] => Array.from({ length: SECTIONS }, (_, i) => sectionPath(i + 1))

const fa = (n: number) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[+d])
export const faNum = fa
const TAILS = [
  ' متن کامل را بخوان و جای آن را روی نقشهٔ راه ببین.',
  ' این بخش را همراه نقشهٔ راه در کتابخانهٔ تاریخ ایران بخوان.',
  ' متن کامل را با نقشهٔ راهِ هفت‌سالهٔ او در کتابخانهٔ تاریخ ایران بخوان.',
  ' متن کامل این بخش از سفرنامه را با نقشهٔ راه و جای‌هایی که نامشان آمده در کتابخانهٔ تاریخ ایران بخوان.',
]
/** the page's meta description: a whole sentence or two, 120 to 155 characters, never cut off */
export function descriptionFor(n: number, s: SectionText): string {
  const head = `بخش ${fa(n)} سفرنامهٔ ناصرخسرو، «${s.title.replace(/\s+/g, ' ').trim()}».`
  const first = /^[^.]{20,}\./.exec(s.text.replace(/\s+/g, ' ').trim())?.[0] ?? ''
  const ok = (d: string) => d.length >= 120 && d.length <= 155
  for (const t of [first ? ` ${first}` : '', ...TAILS]) if (t && ok(head + t)) return head + t
  for (const a of TAILS) for (const b of TAILS) if (a !== b && ok(head + a + b)) return head + a + b
  return head + TAILS[3]
}
/** paragraphs of a section: the lines Ganjoor gives, none empty */
export const paragraphs = (s: SectionText): string[] => s.text.split(/\n+/).map((l) => l.trim()).filter(Boolean)
