/** Character classes shared by the Persian style rules (regex source fragments, not RegExps). */

/** Arabic-script letters, Persian additions included; excludes digits, punctuation and diacritics. */
export const LETTER = '\\u0620-\\u064A\\u066E\\u066F\\u0671-\\u06D3\\u06D5\\u06EE\\u06EF\\u06FA-\\u06FC\\u06FF'
/** Diacritics (harakat, tanvin, superscript alef, hamza above). */
export const MARK = '\\u064B-\\u065F\\u0670'
export const ZWNJ = '\u200C'
export const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹'
export const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩'

const letterRe = new RegExp(`[${LETTER}]`)
export const hasPersianLetter = (s: string) => letterRe.test(s)
export const isPersianLetter = (c: string) => letterRe.test(c)
export const isLatinLetter = (c: string) => /[A-Za-z\u00C0-\u024F]/.test(c)

export const toPersianDigits = (s: string) => s.replace(/[0-9]/g, (d) => PERSIAN_DIGITS[Number(d)])
