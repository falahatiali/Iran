/* The reader's own calendar day, as YYYY-MM-DD in the browser's time zone: the fire's streak follows the day the
 * reader lives in, not UTC and not Tehran (a reader in Toronto who comes back at 23:30 has kept the streak). */
import { dayNumber, isoDate, parseIso, WEEKDAYS_FA } from '../daily/calendar'

export const localDay = (now: Date = new Date()): string => isoDate({ y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() })

/** whole days from `a` to `b` (both YYYY-MM-DD); NaN if either is not a date */
export function daysBetween(a: string, b: string): number {
  const x = parseIso(a), y = parseIso(b)
  return x && y ? dayNumber(y) - dayNumber(x) : Number.NaN
}

/** the day `n` days after `day` */
export function addDays(day: string, n: number): string {
  const d = parseIso(day)
  if (!d) return day
  const t = new Date(Date.UTC(d.y, d.m - 1, d.d + n))
  return isoDate({ y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() })
}

export type DayPart = 'morning' | 'afternoon' | 'night'
/** صبح 4–12, عصر 12–19, شب otherwise, by the reader's local hour */
export function dayPart(now: Date = new Date()): DayPart {
  const h = now.getHours()
  return h >= 4 && h < 12 ? 'morning' : h >= 12 && h < 19 ? 'afternoon' : 'night'
}

/** the weekday's Persian name of a YYYY-MM-DD day («شنبه»); empty if it is not a date */
export function weekdayName(day: string): string {
  const d = parseIso(day)
  return d ? WEEKDAYS_FA[new Date(Date.UTC(d.y, d.m - 1, d.d)).getUTCDay()] : ''
}
