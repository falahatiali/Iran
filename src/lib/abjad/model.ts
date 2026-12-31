/* «ابجدیار»: the numerical value of letters (ḥesāb-e abǰad / jommal) for names, words and chronograms. The values come from
 * the order of the mnemonic words «ابجد هوز حطی کلمن سعفص قرشت ثخذ ضظغ» that Encyclopaedia Iranica (ABJAD, G. Krotkoff, vol. I,
 * 1982) gives: the first nine letters are 1 to 9, the next nine 10 to 90, the last ten 100 to 1000. Iranica says the extra
 * Persian letters (پ چ ژ گ) have no value; we follow it. Pure. */
export const MNEMONIC = 'ابجد هوز حطی کلمن سعفص قرشت ثخذ ضظغ'
const ORDER = [...MNEMONIC.replace(/ /g, '')]
export const VALUES: ReadonlyMap<string, number> = new Map(ORDER.map((c, i) => [c, i < 9 ? i + 1 : i < 18 ? (i - 8) * 10 : (i - 17) * 100]))
export const TABLE: readonly { letter: string; value: number }[] = ORDER.map((letter) => ({ letter, value: VALUES.get(letter)! }))
/** letters Persian writes that Iranica says carry no value */
export const NO_VALUE = new Set(['پ', 'چ', 'ژ', 'گ'])

/** how other forms are read: the letter they count as (آ counts as one alef; hamza alone is skipped) */
const FOLD: Record<string, string> = { 'ي': 'ی', 'ى': 'ی', 'ك': 'ک', 'ة': 'ه', 'ۀ': 'ه', 'أ': 'ا', 'إ': 'ا', 'ٱ': 'ا', 'آ': 'ا', 'ؤ': 'و', 'ئ': 'ی' }
export interface Mark { ch: string; value: number | null; kind: 'letter' | 'novalue' | 'skipped' }

export function readLetters(text: string): Mark[] {
  const out: Mark[] = []
  for (const raw of [...text.normalize('NFC')]) {
    const code = raw.codePointAt(0)!
    if (/\s/.test(raw) || code === 0x200c || code === 0x200d || code === 0x640 || code === 0x670 || (code >= 0x64b && code <= 0x65f)) continue // spaces, ZWNJ, tatweel, vowel signs
    const ch = FOLD[raw] ?? raw
    if (VALUES.has(ch)) out.push({ ch: raw, value: VALUES.get(ch)!, kind: 'letter' })
    else if (NO_VALUE.has(ch)) out.push({ ch: raw, value: null, kind: 'novalue' })
    else if (/[\u0600-\u06ff]/.test(ch) && !/[\u0660-\u0669\u06f0-\u06f9\u060c\u061b\u061f\u066a-\u066d\u06d4]/.test(ch)) out.push({ ch: raw, value: null, kind: 'skipped' })
  }
  return out
}
export const total = (marks: readonly Mark[]): number => marks.reduce((n, m) => n + (m.value ?? 0), 0)
export const valueOf = (text: string): number => total(readLetters(text))

/** a chronogram check: the text's value against the year the reader wants */
export function chronogram(text: string, year: number): { value: number; diff: number; hit: boolean } {
  const value = valueOf(text)
  return { value, diff: year - value, hit: value === year }
}

/** Examples that Iranica's article works out itself (so a test can check our table against the source) */
export const EXAMPLES: readonly { text: string; value: number; note: string }[] = [
  { text: 'ایظغ', value: 1911, note: 'مثال ایرانیکا برای نوشتن عدد با حرف: «ʾyẓḡ» برابر ۱۹۱۱' },
  { text: 'بلق', value: 132, note: 'مثال ایرانیکا: «blq» برابر ۱۳۲' },
  { text: 'فوت اکبر شه', value: 1014, note: 'مادّه‌تاریخ مرگ اکبرشاه گورکانی؛ ایرانیکا می‌گوید سه واژهٔ نخست ۱۰۱۴ هجری (۱۶۰۵ میلادی) می‌شود و «شاه» باید بی‌الف نوشته شود' },
]
export const SOURCE = { title: 'ABJAD (Encyclopaedia Iranica, vol. I, fasc. 2, pp. 221–222)', author: 'Georg Krotkoff', url: 'https://www.iranicaonline.org/articles/abjad/' }
export const NOTES = [
  'ایرانیکا می‌گوید حرف‌های افزودهٔ فارسی (پ، چ، ژ، گ) ارزش عددی ندارند؛ همین را پیروی کرده‌ایم.',
  'آ را یک «الف» می‌شماریم؛ همزه و حرکت‌ها و فاصله و نیم‌فاصله شمرده نمی‌شوند؛ «ئ» را «ی» و «ؤ» را «و» می‌گیریم. این‌ها قرارداد ماست، نه حکم ایرانیکا، و در دفترهای قدیمی ممکن است جور دیگری شمرده شوند.',
  'در مادّه‌تاریخ‌ها گاهی واژه را کوتاه می‌نوشتند (مثلاً «شه» به‌جای «شاه») تا عدد درست شود؛ اگر جمع تو با سال نمی‌خواند، به همین فکر کن.',
]
export const parseAbjad = (s: Record<string, unknown>): { t?: string; y?: number } => ({
  ...(typeof s.t === 'string' && s.t.length <= 200 ? { t: s.t } : {}),
  ...(typeof s.y === 'number' && Number.isInteger(s.y) && s.y >= 0 && s.y <= 20000 ? { y: s.y } : {}),
})
