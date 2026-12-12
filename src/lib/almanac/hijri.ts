/* The lunar Hijri calendar as Iran keeps it. In Iran a lunar month begins when the new crescent is seen, so no formula
 * gives the official date: the length of each month (29 or 30 days) has to be read from the calendars themselves.
 *
 * MONTHS holds those lengths from Muharram 1265 (28 November 1848) to Ramadan 1448 (ends 9 March 2027): twelve bits a
 * year, three hex digits, 1 = thirty days. They are worked out from the month starts gathered in Roozbeh Pournader's
 * «qamari» (github.com/roozbehp/qamari, CC0: Iranian almanacs and newspapers, and from 1380 SH the yearly calendar of
 * the Calendar Centre of the Institute of Geophysics, University of Tehran), and for Shawwal 1447 to Ramadan 1448 from
 * the official calendar of 1405 SH. Outside that span the months follow the mean lunation from the nearest known month
 * start, and the result says it is an estimate (`exact: false`): it can be a day off. Pure functions. */
import { dayNumber, fromDayNumber, type YMD } from '../daily/calendar'

export interface HijriDate extends YMD {
  /** true when the month lengths come from the calendars, false when they are estimated */
  exact: boolean
}

export const HIJRI_MONTHS = ['محرم', 'صفر', 'ربیع‌الاول', 'ربیع‌الثانی', 'جمادی‌الاول', 'جمادی‌الثانی', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذی‌القعده', 'ذی‌الحجه'] as const

const MONTHS = 'aaaad5594baa5b54b6a5752b6a36d1ae956aa6d52dc95e4aea56b49ba53b25b52ba55aaab5957497a4baa5ad34eb16d8aec55ca6e536aa6b52ba93b49da55aaaad4aea5752b695b4aad656d26e92f49754b5a99b49b94bb25d52d6a56d2b6a3749b64d6aab5535c96e4af25732b5953aa5d92da95d2ab5556c96e4b6a5b52b6996d4adc57527a536a9ad54da95d49da55b2ad5556a5752b695b4ab6556b2ad54ec9754b6a56d2ad94dd25792da95b52b693749764b725754b6a56d2aea4ed26d935d25d51ba95d4ab5536a9764aea5752ba95b52b5a56d26e536a9d54d56a574a7c47d26e54da65672b6937497655aaab652ec97546ea36ca6d52dd25d52da55d4ab6937497a4bb25b52b665ad2ae94ed16e8ae8'
/** months in the table: 1265/1 … 1448/9 */
const KNOWN = 2205
const FIRST_YEAR = 1265
/** months counted from 1/1 AH */
const FIRST_INDEX = (FIRST_YEAR - 1) * 12
const FIRST_DAY = dayNumber({ y: 1848, m: 11, d: 28 })
/** mean length of a lunation in days */
const LUNATION = 29.530588853

/** STARTS[i] = day number (days since 1970-01-01) of the first day of table month i; one extra entry closes the last month */
const STARTS: number[] = (() => {
  const out = [FIRST_DAY]
  for (let i = 0; i < KNOWN; i++) {
    const bit = (parseInt(MONTHS[Math.floor(i / 12) * 3 + Math.floor((i % 12) / 4)], 16) >> (3 - (i % 4))) & 1
    out.push(out[i] + 29 + bit)
  }
  return out
})()
const LAST_DAY = STARTS[KNOWN]

/** the first day (as a day number) of the month with absolute index n = (y - 1) * 12 + (m - 1) */
function monthStart(n: number): number {
  const i = n - FIRST_INDEX
  if (i < 0) return FIRST_DAY - Math.round(-i * LUNATION)
  if (i <= KNOWN) return STARTS[i]
  return LAST_DAY + Math.round((i - KNOWN) * LUNATION)
}

/** a month start beyond the table is still sure when the month before it is in the table */
const sure = (n: number) => { const i = n - FIRST_INDEX; return i >= 0 && i < KNOWN }

export function hijriMonthLength(y: number, m: number): number {
  const n = (y - 1) * 12 + (m - 1)
  return monthStart(n + 1) - monthStart(n)
}

/** the lunar Hijri date of a Gregorian day */
export function toHijri(g: YMD): HijriDate {
  const day = dayNumber(g)
  let n: number
  if (day >= FIRST_DAY && day < LAST_DAY) {
    let lo = 0, hi = KNOWN - 1
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (STARTS[mid] <= day) lo = mid; else hi = mid - 1 }
    n = FIRST_INDEX + lo
  } else {
    n = FIRST_INDEX + (day < FIRST_DAY ? Math.floor((day - FIRST_DAY) / LUNATION) : KNOWN + Math.floor((day - LAST_DAY) / LUNATION))
    while (monthStart(n) > day) n--
    while (monthStart(n + 1) <= day) n++
  }
  const d = day - monthStart(n) + 1
  // the month after the table opens on a known day, and every month has at least 29 days
  const exact = sure(n) || (n - FIRST_INDEX === KNOWN && d <= 29)
  return { y: Math.floor(n / 12) + 1, m: (n % 12 + 12) % 12 + 1, d, exact }
}

/** the Gregorian day of a lunar Hijri date, or null when the month has no such day */
export function fromHijri(h: YMD): (YMD & { exact: boolean }) | null {
  if (!Number.isInteger(h.y) || !Number.isInteger(h.m) || !Number.isInteger(h.d) || h.m < 1 || h.m > 12 || h.d < 1) return null
  const n = (h.y - 1) * 12 + (h.m - 1)
  if (h.d > monthStart(n + 1) - monthStart(n)) return null
  return { ...fromDayNumber(monthStart(n) + h.d - 1), exact: sure(n) || (n - FIRST_INDEX === KNOWN && h.d <= 29) }
}

/** the span of Gregorian days for which the lunar date is the official one */
export const HIJRI_EXACT_SPAN = { from: fromDayNumber(FIRST_DAY), to: fromDayNumber(LAST_DAY + 28) }
