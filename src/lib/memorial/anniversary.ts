/** Anniversary notes for the Dey 1404 memorial: the uprising's nights were 18 and 19 Dey 1404. */
import { dayNumber, toGregorian, toJalali, type YMD } from '../daily/calendar'

export const UPRISING = { y: 1404, m: 10, days: [18, 19] } as const
/** how many days ahead the countdown appears */
export const COUNTDOWN_DAYS = 40

const FA = '۰۱۲۳۴۵۶۷۸۹'
const faN = (n: number) => String(n).replace(/\d/g, (d) => FA[+d])
const ORDINAL = ['', 'نخستین', 'دومین', 'سومین', 'چهارمین', 'پنجمین', 'ششمین', 'هفتمین', 'هشتمین', 'نهمین', 'دهمین']
export const ordinal = (n: number) => ORDINAL[n] ?? `${faN(n)}مین`

/** A person's recorded date, as names.json writes it («۱۸ دی»), for the Jalali day `j`. */
export const deyLabel = (j: YMD) => `${faN(j.d)} دی`

export type Anniversary =
  | { kind: 'today'; n: number; label: string }
  | { kind: 'soon'; n: number; daysLeft: number }
  | { kind: 'month'; label: string }
  | null

/** What to say on Gregorian day `today` (Tehran). */
export function anniversaryOn(today: YMD): Anniversary {
  const j = toJalali(today)
  const n = j.y - UPRISING.y
  if (j.m === UPRISING.m && (UPRISING.days as readonly number[]).includes(j.d) && n >= 1) return { kind: 'today', n, label: deyLabel(j) }
  // the next 18 Dey on or after today
  const nextYear = j.m > UPRISING.m || (j.m === UPRISING.m && j.d > UPRISING.days[1]) ? j.y + 1 : j.y
  const left = dayNumber(toGregorian({ y: nextYear, m: UPRISING.m, d: UPRISING.days[0] })) - dayNumber(today)
  if (left > 0 && left <= COUNTDOWN_DAYS && nextYear - UPRISING.y >= 1) return { kind: 'soon', n: nextYear - UPRISING.y, daysLeft: left }
  // other days of Dey on which names in the list fell
  if (j.m === UPRISING.m && j.y > UPRISING.y) return { kind: 'month', label: deyLabel(j) }
  return null
}

export { faN }
