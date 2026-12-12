/* Date arithmetic for the almanac: the three calendars side by side. Solar Hijri and Gregorian are exact for any day
 * (data/festivals/calendar, the 33-year rule with the table of break years); the lunar Hijri is Iran's own, see ./hijri.
 * Pure functions: nothing here reads a clock. */
import { isLeapJalali, monthLength as jalaliMonthLength, toGregorian as jToG, toJalali as gToJ } from '../../data/festivals/calendar'
import { dayNumber, fromDayNumber, JALALI_MONTHS, GREGORIAN_MONTHS_FA, type YMD } from '../daily/calendar'
import { fa } from '../format'
import { HIJRI_MONTHS, fromHijri, hijriMonthLength, toHijri } from './hijri'

export type CalendarId = 'jalali' | 'gregorian' | 'hijri'
export const CALENDAR_NAMES: Record<CalendarId, string> = { jalali: 'خورشیدی', gregorian: 'میلادی', hijri: 'قمری' }
export const MONTH_NAMES: Record<CalendarId, readonly string[]> = { jalali: JALALI_MONTHS, gregorian: GREGORIAN_MONTHS_FA, hijri: HIJRI_MONTHS }

/** the same day in the three calendars */
export interface Day {
  g: YMD
  j: YMD
  h: YMD
  /** the lunar date is the one the calendars of Iran give (false: an estimate, maybe a day off) */
  hExact: boolean
  /** 0 = Saturday … 6 = Friday, the Iranian week */
  weekday: number
  /** days since 1970-01-01 */
  n: number
}

/** a name of the weekday, Saturday first */
export const WEEK_FA = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه'] as const
export const WEEK_SHORT = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'] as const

export function dayOf(g: YMD): Day {
  const h = toHijri(g)
  const n = dayNumber(g)
  // 1970-01-01 was a Thursday = 5 when Saturday is 0
  return { g: { y: g.y, m: g.m, d: g.d }, j: gToJ(g), h: { y: h.y, m: h.m, d: h.d }, hExact: h.exact, weekday: (((n + 5) % 7) + 7) % 7, n }
}
export const dayFromNumber = (n: number): Day => dayOf(fromDayNumber(n))

export const weekdayName = (d: Day) => WEEK_FA[d.weekday]

/** «۲۱ آذر ۱۴۰۵» */
export const jalaliText = (j: YMD, year = true) => `${fa(j.d)} ${JALALI_MONTHS[j.m - 1]}${year ? ` ${fa(j.y)}` : ''}`
export const gregorianText = (g: YMD, year = true) => `${fa(g.d)} ${GREGORIAN_MONTHS_FA[g.m - 1]}${year ? ` ${fa(g.y)}` : ''}`
export const hijriText = (h: YMD, year = true) => `${fa(h.d)} ${HIJRI_MONTHS[h.m - 1]}${year ? ` ${fa(h.y)}` : ''}`

export function monthLength(cal: CalendarId, y: number, m: number): number {
  if (cal === 'jalali') return jalaliMonthLength(y, m)
  if (cal === 'hijri') return hijriMonthLength(y, m)
  return new Date(Date.UTC(2000, m, 0)).getUTCDate() === 29 && !((y % 4 === 0 && y % 100 !== 0) || y % 400 === 0) ? 28 : new Date(Date.UTC(2000, m, 0)).getUTCDate()
}

export const YEAR_LIMITS: Record<CalendarId, [number, number]> = { jalali: [1, 1500], gregorian: [622, 2200], hijri: [1, 1600] }

export type ConvertError = 'year' | 'month' | 'day' | 'range'
export type Converted = { ok: true; day: Day } | { ok: false; error: ConvertError }

/** a date written in one calendar → the day in all three; refuses a month that has no such day (31 Esfand, 30 Safar…) */
export function convert(cal: CalendarId, y: number, m: number, d: number): Converted {
  const [lo, hi] = YEAR_LIMITS[cal]
  if (!Number.isInteger(y) || y < lo || y > hi) return { ok: false, error: 'year' }
  if (!Number.isInteger(m) || m < 1 || m > 12) return { ok: false, error: 'month' }
  if (!Number.isInteger(d) || d < 1 || d > monthLength(cal, y, m)) return { ok: false, error: 'day' }
  let g: YMD | null
  if (cal === 'gregorian') g = { y, m, d }
  else if (cal === 'jalali') g = jToG({ y, m, d })
  else g = fromHijri({ y, m, d })
  if (!g) return { ok: false, error: 'day' }
  if (g.y < 1 || g.y > 3000) return { ok: false, error: 'range' }
  return { ok: true, day: dayOf(g) }
}

export { isLeapJalali }
