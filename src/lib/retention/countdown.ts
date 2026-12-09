/* The countdown to the next birthday, and the one sourced event of that day it teases. Pure: the caller passes today. */
import { weekday, type JalaliDate } from '../../data/festivals/calendar'
import { WEEKDAYS, nextBirthday } from '../birthday/age'
import type { MonthDay } from '../birthday/date'
import type { DayEntry } from '../daily/types'

export interface Countdown { days: number; date: JalaliDate; weekday: string; isToday: boolean }

export function countdown(md: MonthDay, today: JalaliDate): Countdown {
  const next = nextBirthday(md, today)
  return { days: next.days, date: next.date, weekday: WEEKDAYS[weekday(next.date)], isToday: next.days === 0 }
}

/** One of the day's own entries, a different one each year (so the next birthday has something new to open). */
export function teaser(entries: readonly DayEntry[], year: number): DayEntry | null {
  return entries.length ? entries[((year % entries.length) + entries.length) % entries.length] : null
}
