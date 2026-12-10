/** The mechanical Persian style rules. Each is precise by design: a rule flags only what it can tell is wrong. */
import { ARABIC_DIGITS, LETTER, MARK, PERSIAN_DIGITS, ZWNJ, hasPersianLetter, isLatinLetter, isPersianLetter, toPersianDigits } from './chars'
import type { Finding, Rule } from './types'

interface RegexRuleSpec {
  id: string
  summary: string
  message: string
  /** must be global; `replacement` is applied with String.replace semantics */
  pattern: RegExp
  replacement?: string | ((match: string, ...groups: string[]) => string)
  /** only text that has Persian letters counts (a digit table like '٠١٢…' in parsing code is not prose) */
  persianOnly?: boolean
}

function regexRule({ id, summary, message, pattern, replacement, persianOnly }: RegexRuleSpec): Rule {
  const replace = (s: string) => (typeof replacement === 'function' ? s.replace(pattern, replacement) : s.replace(pattern, replacement ?? '$&'))
  const apply = (s: string) => (persianOnly && !hasPersianLetter(s) ? s : replace(s))
  return {
    id,
    summary,
    check(text) {
      const out: Finding[] = []
      if (persianOnly && !hasPersianLetter(text)) return out
      for (const m of text.matchAll(pattern)) {
        out.push({ rule: id, index: m.index, match: m[0], suggestion: replacement === undefined ? undefined : replace(m[0]), message })
      }
      return out
    },
    fix: replacement === undefined ? undefined : apply,
  }
}

const L = `[${LETTER}]`
const NOT_L = `(?![${LETTER}${MARK}${ZWNJ}])`

export const arabicYehKaf = regexRule({
  id: 'arabic-yeh-kaf',
  summary: 'ی و ک فارسی، نه ي/ى و ك عربی',
  message: 'Arabic yeh/kaf (ي ى ك) in Persian text; use ی and ک',
  pattern: /[\u064A\u0649\u0643]/g,
  replacement: (c) => (c === '\u0643' ? 'ک' : 'ی'),
})

export const arabicDigits = regexRule({
  id: 'arabic-digits',
  summary: 'رقم‌های فارسی ۰ تا ۹، نه رقم‌های عربی ٠ تا ٩',
  message: 'Arabic-Indic digits; use the Persian digits ۰–۹',
  pattern: /[٠-٩]/g,
  replacement: (d) => PERSIAN_DIGITS[ARABIC_DIGITS.indexOf(d)],
  persianOnly: true,
})

export const hehYehLigature = regexRule({
  id: 'heh-ezafe-form',
  summary: 'نشانهٔ اضافه پس از «ـه» به‌صورت «هٔ» (ه + همزهٔ بالا)، نه «ۀ» یک‌حرفی',
  message: 'precomposed ۀ (U+06C0); write ه followed by ٔ (U+0654)',
  pattern: /\u06C0/g,
  replacement: 'ه\u0654',
})

export const ezafeYeh = regexRule({
  id: 'ezafe-heh-yeh',
  summary: 'اضافه پس از «ـه» با «هٔ»، نه «ه‌ی» یا «ه ی»',
  message: 'ezafe after silent heh written as ه‌ی / ه ی; write هٔ',
  pattern: new RegExp(`(?<=${L}ه)[${ZWNJ} ]ی${NOT_L}`, 'g'),
  replacement: '\u0654',
})

/** «،» «؛» «؟» are only Persian; «.» «:» «!» count when a Persian letter precedes them. */
export const spaceBeforePunct = regexRule({
  id: 'space-before-punct',
  summary: 'پیش از «،» «؛» «:» «.» «!» «؟» فاصله نمی‌آید',
  message: 'space before punctuation',
  pattern: new RegExp(`(?<=[${LETTER}${MARK}۰-۹»)]) +(?=[،؛؟]|[.:!](?!\\s\\.)(?=\\s|$|[»)\\]]))`, 'g'),
  replacement: '',
})

export const spaceAfterPunct = regexRule({
  id: 'space-after-punct',
  summary: 'پس از «،» و «؛» یک فاصله می‌آید',
  message: 'no space after Persian comma/semicolon',
  pattern: new RegExp(`[،؛](?=${L})`, 'g'),
  replacement: '$& ',
})

// «می» + space is often the noun "wine" (به می مست کنید), and «می» + letters is often a noun (میدان، میراث، میزان),
// so the prefix is checked only before common verb forms. «نمی» + space is never anything but the prefix.
const PRESENT = 'شو|کن|ده|گوی|توان|خواه|رس|آی|بین|رو|گیر|ساز|مان|یاب|نام|خوان|نویس|زن|پذیر|کش|گذار|افت|آور|بخش|پرداز|کوش|جوی|پوش|گرد|شناس|نشین|ترس|خور|دار|گذر|انداز|اندیش|جنگ|کوب|سوز|ریز|فرست|پرس|خند|گری|نگر'
// bare «رسید» is left out: «میرسید» is also the title Mir Seyyed (میرسید شریف جرجانی)
const PAST = 'شد|کرد|داد|گفت|توانست|خواست|آمد|دید|رفت|گرفت|ساخت|ماند|یافت|دانست|نامید|خواند|نوشت|زد|پذیرفت|کشید|گذاشت|افتاد|آورد|بخشید|پرداخت|کوشید|جست|پوشید|گشت|شناخت|نشست|ترسید|خورد|داشت|بود|گذشت|انداخت|اندیشید|جنگید|سوخت|ریخت|فرستاد|پرسید|خندید|گریست|نگریست'
const VERB = `(?:(?:${PRESENT})(?:م|ی|د|یم|ید|ند)|(?:${PAST})(?:م|ی|یم|ید|ند)?|رسید(?:م|ی|یم|ید|ند)|داند|دانند|دانم|دانیم|توان)${NOT_L}`
export const zwnjMi = regexRule({
  id: 'zwnj-mi',
  summary: 'پیشوند «می/نمی» با نیم‌فاصله به فعل می‌چسبد: «می‌شود»، نه «می شود» یا «میشود»',
  message: 'verbal prefix می/نمی written with a space or joined; join it with a ZWNJ',
  pattern: new RegExp(`(?<![${LETTER}${MARK}${ZWNJ}])(?:(ن?می) ?(?=${VERB})|(نمی) (?=${L}{2,}))`, 'g'),
  replacement: (_m, a, b) => `${a ?? b}${ZWNJ}`,
})

export const zwnjPlural = regexRule({
  id: 'zwnj-ha',
  summary: '«ها/های» و «ترین» با نیم‌فاصله: «کتاب‌ها»، «بزرگ‌ترین»',
  message: 'plural ها/های or superlative ترین separated by a space; join it with a ZWNJ',
  pattern: new RegExp(`(?<=${L}) (?!های(?: و |\u200C)هو)(?=(?:ها|های|هایی|هایش|هایشان|هایمان|هایتان|هایم|ترین)${NOT_L})`, 'g'),
  replacement: ZWNJ,
})

export const straightQuotes = regexRule({
  id: 'persian-quotes',
  summary: 'نقل‌قول فارسی با گیومهٔ «»، نه " "',
  message: 'Persian quoted with straight double quotes; use «»',
  // prose quotes only: an attribute (="…"), a selector (:text("…")) or markup between quotes is code
  pattern: new RegExp(`(?<=^|[\\s،:])"([^"\\n<>=]*${L}[^"\\n<>=]*)"(?=$|[\\s.،؛:!؟)])`, 'g'),
  replacement: '«$1»',
})

/** Latin digits are wrong in Persian prose but right inside a Latin reference ("BM 90920", "Rogers 1912") or a URL. */
export const latinDigits: Rule = {
  id: 'latin-digits',
  summary: 'رقم فارسی در متن فارسی؛ رقم لاتین فقط درون ارجاع لاتین، نشانی و کد',
  check(text) {
    if (!hasPersianLetter(text)) return []
    return latinDigitRuns(text).map(({ index, run }) => ({
      rule: 'latin-digits', index, match: run, suggestion: persianNumber(run), message: 'Latin digits in Persian text; use ۰–۹',
    }))
  },
  fix(text) {
    if (!hasPersianLetter(text)) return text
    let out = text
    for (const { index, run } of latinDigitRuns(text).reverse()) out = out.slice(0, index) + persianNumber(run) + out.slice(index + run.length)
    return out
  },
}

/** "3.5" → «۳٫۵», "1,000" → «۱٬۰۰۰», "1357/11/22" keeps its slashes. */
const persianNumber = (run: string) => toPersianDigits(run.replace(/(?<=\d)\.(?=\d)/g, '٫').replace(/(?<=\d),(?=\d{3})/g, '٬'))

// URLs, e-mail, paths, and the footnote markup [12] that MordadAnalysis renders itself
const URLISH = /(?:https?:\/\/|www\.)\S+|\S+\.(?:com|org|net|ir|html?)\S*|\S+@\S+|(?<!\S)[#/]\S*|\[\d+\]/g
// characters that may sit between a number and the word it belongs to without deciding its language
const NEUTRAL = /[\s\u200C()[\]«»"'“”‘’،,.؛;:!؟?\-–—/%٪+×~]/

function latinDigitRuns(text: string): { index: number; run: string }[] {
  const masked = text.replace(URLISH, (m) => ' '.repeat(m.length))
  const out: { index: number; run: string }[] = []
  for (const m of masked.matchAll(/\d+(?:[.,:/]\d+)*/g)) {
    const before = neighbour(masked, m.index - 1, -1)
    const after = neighbour(masked, m.index + m[0].length, 1)
    // a digit glued to Latin letters is a code or a Latin token (v2, 3rd, A4)
    if (isLatinLetter(masked[m.index - 1] ?? '') || isLatinLetter(masked[m.index + m[0].length] ?? '')) continue
    if (isLtr(before) || isLtr(after)) continue
    if (!isPersianish(before) && !isPersianish(after)) continue
    out.push({ index: m.index, run: m[0] })
  }
  return out
}

function neighbour(s: string, from: number, step: 1 | -1): string {
  for (let i = from; i >= 0 && i < s.length; i += step) if (!NEUTRAL.test(s[i]) && !/\d/.test(s[i])) return s[i]
  return ''
}

// a Latin word or a formula (x³ + 200x = 2000) keeps its Latin digits
const isLtr = (c: string) => isLatinLetter(c) || /[=²³^*<>]/.test(c)
const isPersianish = (c: string) => isPersianLetter(c) || PERSIAN_DIGITS.includes(c)

export const bceAbbreviation = regexRule({
  id: 'bce-abbreviation',
  summary: '«پیش از میلاد» در متن کوتاه‌شده «پ.م.» با نقطهٔ پایانی: «۵۵۰ پ.م.»، نه «۵۵۰ پ.م»',
  message: 'BCE written پ.م without its closing dot; write پ.م.',
  // a template chunk that ends right after پ.م is a computed label (src/lib/format.ts), not prose
  pattern: /پ\.م(?=[^.\u200C\u0600-\u06FF])/g,
  replacement: 'پ.م.',
})

export const MECHANICAL_RULES: readonly Rule[] = [
  arabicYehKaf, arabicDigits, hehYehLigature, ezafeYeh, spaceBeforePunct, spaceAfterPunct, straightQuotes, zwnjMi, zwnjPlural, latinDigits, bceAbbreviation,
]

/** Every mechanical fix, for generated data (scripts that write Persian text call this so their output passes the check). */
export const normalizePersian = (text: string) => MECHANICAL_RULES.reduce((t, r) => (r.fix ? r.fix(t) : t), text)
