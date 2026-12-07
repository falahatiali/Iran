/* A birthday as a reader enters it (a day and month in the Solar Hijri or the Gregorian calendar, the year optional),
 * resolved into both calendars. Pure: the caller passes "today". The arithmetic is the site's one Solar Hijri
 * implementation (data/festivals/calendar.ts, Borkowski's 33-year cycle with break years). */
import { isLeapJalali, toGregorian, toJalali, type JalaliDate } from '../../data/festivals/calendar'

export type BirthCalendar = 'jalali' | 'gregorian'

/** `time` (HH:MM) and `tz` (IANA, Iran by default) are optional: they refine the moment, not the day (see ./moment.ts) */
export interface BirthdayInput { calendar: BirthCalendar; m: number; d: number; y?: number | null; time?: string | null; tz?: string | null }

export interface MonthDay { m: number; d: number }

export interface ResolvedBirthday {
  calendar: BirthCalendar
  /** the Solar Hijri day and month, and the year when known */
  jalali: MonthDay & { y: number | null }
  gregorian: MonthDay & { y: number | null }
  /** true when no year was given: the other calendar's day is the one it falls on in a recent year and can move by a day */
  approximate: boolean
  /** the share key: the Solar Hijri month and day as MM-DD */
  key: string
}

/** the oldest birth year the form accepts, in each calendar */
export const MIN_YEAR = { jalali: 1260, gregorian: 1881 } as const

const isLeapGregorian = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0
const int = (v: unknown) => (typeof v === 'number' || typeof v === 'string') && /^\s*\d{1,4}\s*$/.test(String(v)) ? Number(v) : NaN

/** Days in a month; with no year, the longest the month can be (30 Esfand, 29 February). */
export function daysIn(calendar: BirthCalendar, m: number, y: number | null = null): number {
  if (calendar === 'jalali') return m <= 6 ? 31 : m <= 11 ? 30 : y == null || isLeapJalali(y) ? 30 : 29
  return [31, y == null || isLeapGregorian(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]
}

export const pad2 = (n: number) => String(n).padStart(2, '0')
export const keyOf = (j: MonthDay) => `${pad2(j.m)}-${pad2(j.d)}`

/** `MM-DD` (Solar Hijri) back to a month and day, or null when it is not a real day of the year. */
export function parseKey(key: unknown): MonthDay | null {
  const m = typeof key === 'string' ? /^(\d{2})-(\d{2})$/.exec(key) : null
  if (!m) return null
  const md = { m: +m[1], d: +m[2] }
  return md.m >= 1 && md.m <= 12 && md.d >= 1 && md.d <= daysIn('jalali', md.m) ? md : null
}

/** The latest year ≤ `from` in which the day exists (30 Esfand and 29 February need a leap year). */
function yearWith(calendar: BirthCalendar, md: MonthDay, from: number) {
  let y = from
  while (md.d > daysIn(calendar, md.m, y)) y--
  return y
}

/** A checked birthday in both calendars, or null for a day that does not exist or a year outside [MIN_YEAR, this year]. */
export function resolveBirthday(raw: unknown, today: JalaliDate): ResolvedBirthday | null {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const calendar: BirthCalendar | null = o.calendar === 'gregorian' ? 'gregorian' : o.calendar === 'jalali' || o.calendar == null ? 'jalali' : null
  if (!calendar) return null
  const m = int(o.m)
  const d = int(o.d)
  const hasYear = o.y != null && o.y !== ''
  const y = hasYear ? int(o.y) : null
  if (!(m >= 1 && m <= 12) || !(d >= 1)) return null
  if (y !== null) {
    const max = calendar === 'jalali' ? today.y : toGregorian(today).y
    if (!(y >= MIN_YEAR[calendar] && y <= max)) return null
  }
  if (d > daysIn(calendar, m, y)) return null
  if (calendar === 'jalali') {
    const jy = y ?? yearWith('jalali', { m, d }, today.y)
    const g = toGregorian({ y: jy, m, d })
    if (y !== null && (jy > today.y || (jy === today.y && (m > today.m || (m === today.m && d > today.d))))) return null
    return { calendar, jalali: { m, d, y }, gregorian: { m: g.m, d: g.d, y: y === null ? null : g.y }, approximate: y === null, key: keyOf({ m, d }) }
  }
  const gy = y ?? yearWith('gregorian', { m, d }, toGregorian(today).y)
  const j = toJalali({ y: gy, m, d })
  if (y !== null) {
    const t = toGregorian(today)
    if (gy === t.y && (m > t.m || (m === t.m && d > t.d))) return null
  }
  return { calendar, jalali: { m: j.m, d: j.d, y: y === null ? null : j.y }, gregorian: { m, d, y }, approximate: y === null, key: keyOf(j) }
}

/** The birthday behind a share key: the Solar Hijri day, with no year. */
export const fromKey = (key: string, today: JalaliDate) => {
  const md = parseKey(key)
  return md ? resolveBirthday({ calendar: 'jalali', ...md }, today) : null
}
