/* «کارنامهٔ سال»: what a reader did on the site in one Solar Hijri year, counted from what their own browser
 * already keeps (passport stamps, pages read, the daily quiz, «کجای ایران؟»). Nothing is sent anywhere to make it;
 * a report that is shared travels as its numbers in a short code. Pure. */
import { cleanName } from '../birthday/cardName'
import { JALALI_MONTHS, toGregorian, toJalali, type YMD } from '../daily/calendar'
import { stampKind, type StampId } from '../passport/stamps'
import { READ_PCT } from '../progress/reading'

const TEHRAN = 3.5 * 3600_000
const DAY = 86_400_000
const fa = (n: number) => n.toLocaleString('fa-IR', { useGrouping: false })

/** The first moment of a Solar Hijri year in Tehran, as epoch milliseconds. */
export function yearStart(jy: number): number {
  const g = toGregorian({ y: jy, m: 1, d: 1 })
  return Date.UTC(g.y, g.m - 1, g.d) - TEHRAN
}
const tehranDay = (t: number): YMD => { const d = new Date(t + TEHRAN); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() } }
export const jalaliOf = (t: number): YMD => toJalali(tehranDay(t))
const isoToMs = (iso: string): number | null => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) - TEHRAN + DAY / 2 : null }

export interface YearInput {
  stamps: readonly { id: StampId; at: number }[]
  /** pages the reading shelf has seen: when last, and how far down */
  pages: readonly { path: string; at: number; pct: number; title?: string }[]
  /** the daily quiz: the day (yyyy-mm-dd, Tehran) and whether the answer was right */
  quiz: readonly { date: string; correct: boolean }[]
  /** «کجای ایران؟»: the day and whether the province was found */
  where: readonly { date: string; won: boolean }[]
}

export interface YearReport {
  year: number
  dynasties: StampId[]
  figures: StampId[]
  /** pages read at least half way, the latest first */
  pages: { path: string; title?: string; at: number }[]
  quiz: { played: number; won: number }
  where: { played: number; won: number }
  /** days in Tehran with anything on them */
  activeDays: number
  /** the Solar Hijri month (1 to 12) with the most active days; 0 when the year is empty */
  busiestMonth: number
  /** the first stamp of the year */
  first: { id: StampId; at: number } | null
  empty: boolean
}

export function yearReport(year: number, input: YearInput): YearReport {
  const from = yearStart(year), to = yearStart(year + 1)
  const inYear = (t: number | null): t is number => t != null && t >= from && t < to
  const days = new Map<string, number>()
  const mark = (t: number) => { const j = jalaliOf(t); days.set(`${j.m}-${j.d}`, j.m) }

  const stamps = input.stamps.filter((s) => inYear(s.at)).sort((a, b) => a.at - b.at)
  stamps.forEach((s) => mark(s.at))
  const pages = input.pages.filter((p) => inYear(p.at) && p.pct >= READ_PCT).sort((a, b) => b.at - a.at).map((p) => ({ path: p.path, title: p.title, at: p.at }))
  pages.forEach((p) => mark(p.at))
  const quiz = input.quiz.map((q) => ({ ...q, t: isoToMs(q.date) })).filter((q) => inYear(q.t))
  quiz.forEach((q) => mark(q.t as number))
  const where = input.where.map((w) => ({ ...w, t: isoToMs(w.date) })).filter((w) => inYear(w.t))
  where.forEach((w) => mark(w.t as number))

  const perMonth = Array.from({ length: 13 }, () => 0)
  for (const m of days.values()) perMonth[m]++
  const most = Math.max(...perMonth)
  return {
    year,
    dynasties: stamps.filter((s) => stampKind(s.id) === 'dynasty').map((s) => s.id),
    figures: stamps.filter((s) => stampKind(s.id) === 'figure').map((s) => s.id),
    pages,
    quiz: { played: quiz.length, won: quiz.filter((q) => q.correct).length },
    where: { played: where.length, won: where.filter((w) => w.won).length },
    activeDays: days.size,
    busiestMonth: most > 0 ? perMonth.indexOf(most) : 0,
    first: stamps[0] ?? null,
    empty: days.size === 0,
  }
}

/** The years a reader has anything in, newest first, always with this year. */
export function yearsWithData(input: YearInput, thisYear: number): number[] {
  const years = new Set<number>([thisYear])
  for (const s of input.stamps) years.add(jalaliOf(s.at).y)
  for (const p of input.pages) years.add(jalaliOf(p.at).y)
  for (const q of [...input.quiz, ...input.where]) { const t = isoToMs(q.date); if (t != null) years.add(jalaliOf(t).y) }
  return [...years].filter((y) => y >= 1403 && y <= thisYear).sort((a, b) => b - a)
}

/** The year a report opens on: in the first fortnight of Farvardin, the year that has just ended. */
export function defaultYear(today: YMD /* Solar Hijri */): number {
  return today.m === 1 && today.d <= 15 ? today.y - 1 : today.y
}
/** Around Nowruz (from 15 Esfand to 15 Farvardin) the site reminds readers of their report. */
export const isReportSeason = (today: YMD /* Solar Hijri */) => (today.m === 12 && today.d >= 15) || (today.m === 1 && today.d <= 15)

/* ---- the numbers of a report, as they travel: 1405.12.30.84.45.20.80.7 ---- */
export interface YearNumbers { year: number; dynasties: number; figures: number; pages: number; quiz: number; where: number; days: number; month: number }
const CAPS = [[1403, 1500], [0, 200], [0, 2000], [0, 9999], [0, 366], [0, 366], [0, 366], [0, 12]] as const
export const numbersOf = (r: YearReport): YearNumbers => ({ year: r.year, dynasties: r.dynasties.length, figures: r.figures.length, pages: Math.min(9999, r.pages.length), quiz: r.quiz.won, where: r.where.won, days: r.activeDays, month: r.busiestMonth })
export const encodeYear = (n: YearNumbers) => [n.year, n.dynasties, n.figures, n.pages, n.quiz, n.where, n.days, n.month].join('.')
export function decodeYear(code: unknown): YearNumbers | null {
  if (typeof code !== 'string' || !/^\d{4}(\.\d{1,4}){7}$/.test(code)) return null
  const v = code.split('.').map(Number)
  if (v.some((x, i) => x < CAPS[i][0] || x > CAPS[i][1])) return null
  const [year, dynasties, figures, pages, quiz, where, days, month] = v
  // a year with nothing in it has no busiest month, and one with something has one
  if ((days === 0) !== (month === 0)) return null
  return { year, dynasties, figures, pages, quiz, where, days, month }
}

/** A reader's name for the year, by how much they did. The names are the site's own words for its readers. */
export const TITLES = [
  { min: 300, name: 'راه‌بلد', line: 'راه‌های این تاریخ را می‌شناسد' },
  { min: 120, name: 'کاروانی', line: 'همراه همیشگی کاروان' },
  { min: 40, name: 'همسفر', line: 'چند منزل با کاروان آمده است' },
  { min: 10, name: 'رهگذر', line: 'سری به تاریخ زده است' },
  { min: 0, name: 'تازه‌رسیده', line: 'تازه به کاروان رسیده است' },
] as const
export const scoreOf = (n: YearNumbers) => n.dynasties * 3 + n.figures * 2 + n.pages + n.quiz + n.where
export const titleOf = (n: YearNumbers) => TITLES.find((t) => scoreOf(n) >= t.min)!
export const monthName = (m: number) => (m >= 1 && m <= 12 ? JALALI_MONTHS[m - 1] : '')

/** the lines of a report, the ones with something in them */
export function factsOf(n: YearNumbers): { value: string; label: string }[] {
  return [
    { v: n.dynasties, label: 'دودمان' },
    { v: n.figures, label: 'فرمانروا' },
    { v: n.pages, label: 'صفحهٔ خوانده' },
    { v: n.quiz, label: 'آزمونک درست' },
    { v: n.where, label: 'استانِ پیداشده' },
    { v: n.days, label: 'روز با تاریخ ایران' },
  ].filter((x) => x.v > 0).map((x) => ({ value: fa(x.v), label: x.label }))
}

export const YEAR_SIZES = {
  story: { w: 1080, h: 1920, label: 'استوری' },
  post: { w: 1080, h: 1350, label: 'پست' },
  square: { w: 1080, h: 1080, label: 'مربع' },
  wide: { w: 1200, h: 630, label: 'پیوند' },
} as const
export type YearSize = keyof typeof YEAR_SIZES
export const isYearSize = (s: string): s is YearSize => s in YEAR_SIZES
const q = (name: string | null) => (name ? `?n=${encodeURIComponent(name)}` : '')
export const yearName = (v: unknown) => cleanName(v)
export const yearImagePath = (n: YearNumbers, size: YearSize, name: string | null) => `/card/year/${encodeYear(n)}/${size}${q(name)}`
export const yearPagePath = (n: YearNumbers, name: string | null) => `/year/r/${encodeYear(n)}${q(name)}`
export const yearFileName = (n: YearNumbers, size: YearSize) => `iiraan-year-${n.year}-${size}.png`
export const yearHeadline = (n: YearNumbers, name: string | null) => (name ? `کارنامهٔ ${fa(n.year)} ${name}` : `کارنامهٔ ${fa(n.year)} من`)
export function yearText(n: YearNumbers, name: string | null): string {
  const facts = factsOf(n).slice(0, 3).map((f) => `${f.value} ${f.label}`).join('، ')
  return `${yearHeadline(n, name)} در تاریخ ایران: ${facts || 'تازه شروع کرده‌ام'}. نشان امسال: «${titleOf(n).name}». کارنامهٔ خودت را ببین:`
}
export const YEAR_NAME_STORE = 'ih.year.name'
