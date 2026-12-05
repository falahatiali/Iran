/** Where each festival sits in a given year, and which come next from a given day. Pure: the caller supplies "today". */
import { dayOfYear, daysBetween, formatGregorian, formatJalali, nextStart, startIn, toGregorian, toJalali, type JalaliDate } from './calendar'
import type { FestivalSummary } from './types'

/** The Solar Hijri year the static parts of the pages (ring, card dates) are drawn for. */
export const REFERENCE_YEAR = 1405

export interface Occurrence { festival: FestivalSummary; start: JalaliDate; days: number }

/** The fraction of the year, 0 ≤ t < 1, at which a festival starts (null for festivals without a single date). */
export function yearFraction(f: FestivalSummary, y = REFERENCE_YEAR): number | null {
  const s = startIn(f.date, y)
  if (!s) return null
  return dayOfYear(s.m, s.d) / 365
}

/** «۲۱ مارس»-style approximate Gregorian day for the reference year; the yearly rules move it a day or so. */
export function gregorianLabel(f: FestivalSummary, y = REFERENCE_YEAR): string | null {
  const s = startIn(f.date, y)
  return s ? formatGregorian(toGregorian(s)) : null
}

export function jalaliLabel(f: FestivalSummary, y = REFERENCE_YEAR): string | null {
  const s = startIn(f.date, y)
  return s ? formatJalali(s, true) : null
}

/** The festivals with a date, by how soon they start on or after `today` (today counts, as 0 days). */
export function upcoming(list: readonly FestivalSummary[], today: JalaliDate): Occurrence[] {
  const out: Occurrence[] = []
  for (const festival of list) {
    const start = nextStart(festival.date, today)
    if (start) out.push({ festival, start, days: daysBetween(today, start) })
  }
  return out.sort((a, b) => a.days - b.days)
}

/** A browser Date as the Solar Hijri day it is in Tehran. */
export function tehranToday(now: Date): JalaliDate {
  const parts = new Intl.DateTimeFormat('en-US-u-ca-gregory', { timeZone: 'Asia/Tehran', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(now)
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value)
  return toJalali({ y: get('year'), m: get('month'), d: get('day') })
}
