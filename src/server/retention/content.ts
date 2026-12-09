/* What a reminder says: the one sourced event of the day for «امروز در تاریخ ایران». Server only (reads the
 * dossiers). Deterministic: every subscriber, every container and every retry picks the same entry for a date. */
import { onThisDay } from '../daily/onThisDay'
import { dayNumber, type YMD } from '../../lib/daily/calendar'
import type { DayEntry, OnThisDay } from '../../lib/daily/types'

export interface DailyPick { entry: DayEntry; match: Exclude<OnThisDay['match'], 'none'> }

/** `today` is the Gregorian date in Tehran. Null only when the data holds nothing near this day at all. */
export function dailyPick(today: YMD, day: OnThisDay = onThisDay(today.m, today.d)): DailyPick | null {
  if (day.match === 'none' || !day.entries.length) return null
  return { entry: day.entries[dayNumber(today) % day.entries.length], match: day.match }
}
