/* Age, days lived and the next birthday, counted in the Solar Hijri calendar. Pure: the caller passes "today". */
import { addDays, compare, daysBetween, isLeapJalali, monthLength, weekday, type JalaliDate } from '../../data/festivals/calendar'
import type { MonthDay } from './date'

export const WEEKDAYS = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه'] as const

/** The birthday as it falls in year `y`: 30 Esfand is kept on 29 Esfand in a common year. */
export function birthdayIn(md: MonthDay, y: number): JalaliDate {
  return { y, m: md.m, d: md.m === 12 && md.d === 30 && !isLeapJalali(y) ? 29 : md.d }
}

/** The next birthday on or after today (today counts), and how many days away it is. */
export function nextBirthday(md: MonthDay, today: JalaliDate): { date: JalaliDate; days: number } {
  let date = birthdayIn(md, today.y)
  if (compare(date, today) < 0) date = birthdayIn(md, today.y + 1)
  return { date, days: daysBetween(today, date) }
}

export interface Age { years: number; months: number; days: number; daysLived: number; weekday: string }

/** Full Solar Hijri years, months and days from birth to today. */
export function ageOn(birth: JalaliDate, today: JalaliDate): Age | null {
  if (compare(birth, today) > 0) return null
  let years = today.y - birth.y
  let months = today.m - birth.m
  let days = today.d - birth.d
  if (days < 0) {
    months -= 1
    const pm = today.m === 1 ? 12 : today.m - 1
    const py = today.m === 1 ? today.y - 1 : today.y
    days += monthLength(py, pm)
  }
  if (months < 0) { years -= 1; months += 12 }
  return { years, months, days, daysLived: daysBetween(birth, today), weekday: WEEKDAYS[weekday(birth)] }
}

/** the day `n` days after birth (e.g. the 10,000th day) */
export const dayNumberDate = (birth: JalaliDate, n: number) => addDays(birth, n - 1)
