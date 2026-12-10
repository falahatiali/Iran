/* Reads the first exact day out of a date as the site's data writes it ("29 September 522 BCE",
 * "۵ اوت ۱۹۰۶", "۱۸ دی ۱۴۰۴ · ۸ ژانویهٔ ۲۰۲۶"). Approximate ("c.", «حدود») and either/or dates are not exact days and give null. */
import { GREGORIAN_MONTHS_EN, GREGORIAN_MONTHS_FA, JALALI_MONTHS, toGregorian, type YMD } from './calendar'

/** `y` is null when the text gives no year (the caller supplies the context year). */
export interface DayOfYear { y: number | null; m: number; d: number }

const toLatin = (s: string) => s.replace(/[۰-۹]/g, (c) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c))).replace(/[٠-٩]/g, (c) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(c)))
const monthEn = (s: string) => GREGORIAN_MONTHS_EN.findIndex((x) => x.startsWith(s.slice(0, 3))) + 1
const UNSURE = /\b(c\.|ca\.|circa|or|before|after|between)\s|حدود|یا\s|پیش از|پس از|شاید|احتمالاً/i

const EN = new RegExp(`(?:^|[^\\d])(\\d{1,2})(?:\\s*[–-]\\s*\\d{1,2})?\\s+(${GREGORIAN_MONTHS_EN.join('|')}|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)\\b\\.?(?:,)?(?:\\s+(\\d{1,4}))?(\\s*(?:BCE|BC|B\\.C\\.))?`)
const FA_G = new RegExp(`(?:^|[^\\d])(\\d{1,2})(?:\\s*[–-]\\s*\\d{1,2})?\\s+(${GREGORIAN_MONTHS_FA.join('|')})(?:ٔ|ی)?(?:\\s+(\\d{1,4}))?(\\s*(?:پ\\.?\\s?م))?`)
const FA_J = new RegExp(`(?:^|[^\\d])(\\d{1,2})(?:\\s*[–-]\\s*\\d{1,2})?\\s+(${JALALI_MONTHS.join('|')})(?:\\s+(\\d{3,4}))`)

function valid(v: DayOfYear): DayOfYear | null {
  const dim = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][v.m - 1]
  return v.m >= 1 && v.m <= 12 && v.d >= 1 && v.d <= dim ? v : null
}

/** The first exact Gregorian (or proleptic, as the source writes it) day in `text`, or null. */
export function parseDay(text: string): DayOfYear | null {
  if (!text || UNSURE.test(text)) return null
  const t = toLatin(text)
  let m = EN.exec(t)
  if (m) return valid({ d: +m[1], m: monthEn(m[2]), y: m[3] ? (m[4] ? -m[3] : +m[3]) : null })
  m = FA_G.exec(t)
  if (m) {
    // «مه» is also a word; only trust it with a year after it
    if (m[2] === 'مه' && !m[3]) return null
    return valid({ d: +m[1], m: GREGORIAN_MONTHS_FA.indexOf(m[2] as never) + 1, y: m[3] ? (m[4] ? -m[3] : +m[3]) : null })
  }
  m = FA_J.exec(t)
  if (m) {
    const j: YMD = { y: +m[3], m: JALALI_MONTHS.indexOf(m[2] as never) + 1, d: +m[1] }
    if (j.y < 1200 || j.d > (j.m <= 6 ? 31 : 30)) return null
    return toGregorian(j)
  }
  return null
}

/** A span of days («۱۲ تا ۲۹ اکتبر», «۵–۶ ژانویه»), an Old/New Style pair («۱۰/۲۲ فوریه») or a date with a note that
 * another calendar gives another day: not one day, even when parseDay reads a first day out of it. */
const SPAN = /(?:^|[^\d])\d{1,2}\s*(?:[–\-/]|تا)\s*\d{1,2}\s+[^\s\d]/
export const isSingleDay = (text: string) => !!text && !SPAN.test(toLatin(text)) && !/تقویم|calendar/i.test(text)
