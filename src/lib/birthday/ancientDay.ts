/* A birthday's day in the ancient Iranian calendar: which of the thirty named days it is, what the name means, and
 * whether it is the name-day feast of its month (the day whose name is the month's own, like Abangan on 10 Aban).
 *
 * The mapping is the one the site's festival pages and today's Iranian calendar of feasts use: day n of a Solar Hijri
 * month carries the n-th name (Mehregan 16 Mehr, Abangan 10 Aban, Tirgan 13 Tir). The ancient months had thirty days
 * (Iranica, «Calendars»), so the 31st day of the first six Solar Hijri months had no name in that calendar: we say so
 * and give it none. Esfand's 30th, in a leap year, is Anaram like any other 30th. Pure. */
import { ANCIENT_DAYS, type AncientDayName } from '../../data/calendar/ancientDays'
import { fa } from '../format'

export type AncientDay =
  | { named: true; n: number; name: string; meaning: string; avestan: string
    /** «آبان‌روز» */
    rooz: string
    /** this day is the month's own name-day feast */
    feast: boolean }
  | { named: false; n: number }

/** Persian letters that never join the next one: after them «روز» is written straight on, with no ZWNJ */
const NON_JOINING = /[اآأإدذرزژوؤ]$/

/** «آبان» → «آبان‌روز», «آذر» → «آذرروز» */
export const roozOf = (name: string) => `${name}${NON_JOINING.test(name) ? '' : '\u200c'}روز`

export function ancientDay(m: number, d: number, days: readonly AncientDayName[] = ANCIENT_DAYS): AncientDay {
  const day = days[d - 1]
  if (!day || d > 30) return { named: false, n: d }
  return { named: true, n: d, name: day.name, meaning: day.meaning, avestan: day.avestan, rooz: roozOf(day.name), feast: day.month === m }
}

/** the days of month m that are its name-day feast (Dey has four: 1, 8, 15 and 23) */
export const feastDays = (m: number, days: readonly AncientDayName[] = ANCIENT_DAYS) => days.filter((x) => x.month === m).map((x) => x.n)

/** One line that says plainly why a 31st has no name */
export const UNNAMED_NOTE = `ماه‌های گاه‌شمار باستانی سی‌روزه بودند؛ روز ${fa(31)} در آن گاه‌شمار نامی نداشت و ما هم نامی برایش نمی‌سازیم.`
