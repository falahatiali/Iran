/* When an anniversary falls: the next (or the last) time its Gregorian month and day come round from a reader's
 * Tehran day, how many days away that is, and which anniversary it is. Pure. A 29 February comes round only in leap
 * years, as a yearly calendar rule (RFC 5545) treats it too. */
import { dayNumber, type YMD } from '../daily/calendar'

const isLeap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0
const exists = (y: number, m: number, d: number) => d <= [31, isLeap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]

/** the first day on or after `from` (or, with step -1, on or before it) that is month `m`, day `d` */
export function occurrence(m: number, d: number, from: YMD, step: 1 | -1 = 1): YMD {
  const fromN = dayNumber(from)
  for (let y = from.y; ; y += step) {
    if (!exists(y, m, d)) continue
    const n = dayNumber({ y, m, d })
    if (step === 1 ? n >= fromN : n <= fromN) return { y, m, d }
  }
}

/** days from `a` to `b` (negative when `b` is earlier) */
export const daysBetween = (a: YMD, b: YMD) => dayNumber(b) - dayNumber(a)

/** which anniversary falls in year `at` of something in year `y` (negative = BCE; there is no year 0); null when
 * it is not yet one year old */
export function anniversaryNumber(y: number, at: number): number | null {
  const n = at - y - (y < 0 ? 1 : 0)
  return n >= 1 ? n : null
}
