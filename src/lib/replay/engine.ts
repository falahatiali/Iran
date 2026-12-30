/* «نامه می‌رسد»: the engine that serves a dated, published source to a reader in instalments, at the gaps between
 * its original dates, each reader on their own clock. A series is data (below); everything else is pure functions of
 * the series, the day the reader began, and today. Nothing here knows which source it serves, so the next series (a
 * dated line a day, a serial of refusals) is a new data file. Days are calendar days as ISO strings (YYYY-MM-DD). */

/** One instalment: a passage of the source with the date the source itself gives it. */
export interface Instalment {
  /** stable, unique in the series; part of the link */
  id: string
  /** the instalment's date as a count of days on the series' own calendar (differences are what matter) */
  day: number
  /** the date as shown to the reader, in the source's calendar */
  dateLabel: string
  /** the words of the passage that carry the date, copied from it (a test checks they are in the text) */
  anchor: string
  /** the heading of the passage in the edition it comes from */
  title: string
  /** the passage, verbatim; […] marks anything left out */
  text: string
  /** where it is in the source, for the citation */
  locator: string
  url: string
  /** a short editor's note, shown apart and labelled as ours; never part of the quotation */
  note?: string
}

export interface Series {
  id: string
  title: string
  subtitle: string
  /** two or three plain sentences for the shelf */
  blurb: string
  source: { work: string; author: string; edition: string; url: string; rights: string }
  /** source days that pass in one day of the reader's; 1 keeps the original gaps */
  scale: number
  instalments: readonly Instalment[]
}

/* ---------- days ---------- */
const DAY = 86_400_000
const ISO = /^(\d{4})-(\d{2})-(\d{2})$/

/** the calendar day of a moment in the reader's own clock */
export const isoOf = (d: Date): string => `${String(d.getFullYear()).padStart(4, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** whole days since 1970-01-01, or null when the text is not a real calendar day */
export function dayNumber(iso: unknown): number | null {
  const m = typeof iso === 'string' ? ISO.exec(iso) : null
  if (!m) return null
  const t = Date.UTC(+m[1], +m[2] - 1, +m[3])
  const d = new Date(t)
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3] ? Math.round(t / DAY) : null
}
export const addDays = (iso: string, n: number): string => new Date((dayNumber(iso)! + n) * DAY).toISOString().slice(0, 10)

/** A day of the civil (tabular) Hijri calendar as a day count: day-of-month, plus the months before it, plus the
 * years before it. The observed calendar of the 5th century can differ by a day or two; this is only ever used for
 * the distance between two dates, which a series then divides by its scale. */
export const hijriDay = (y: number, m: number, d: number): number => d + Math.ceil(29.5 * (m - 1)) + (y - 1) * 354 + Math.floor((3 + 11 * y) / 30)

/* ---------- the schedule ---------- */
/** For each instalment, the day of the reader's journey (0 is the day they began) on which it opens. */
export function offsets(s: Series): number[] {
  const first = s.instalments[0].day
  return s.instalments.map((i) => Math.round((i.day - first) / s.scale))
}

export interface Progress {
  /** days since the reader began (0 on the first day) */
  elapsed: number
  /** instalments open now: the first `open` of them */
  open: number
  total: number
  /** the next instalment to arrive, or null when all are open */
  next: { index: number; inDays: number; onIso: string } | null
}

/** Where a reader who began on `startIso` stands on `nowIso`. A clock set back before the start counts as day 0. */
export function progressOf(s: Series, startIso: string, nowIso: string): Progress | null {
  const a = dayNumber(startIso), b = dayNumber(nowIso)
  if (a === null || b === null) return null
  const elapsed = Math.max(0, b - a)
  const at = offsets(s)
  const open = at.filter((o) => o <= elapsed).length
  const next = open < at.length ? { index: open, inDays: at[open] - elapsed, onIso: addDays(startIso, at[open]) } : null
  return { elapsed, open, total: at.length, next }
}

/** the instalments a reader has open */
export const openInstalments = (s: Series, p: Progress): readonly Instalment[] => s.instalments.slice(0, p.open)

/* ---------- words ---------- */
const FA = '۰۱۲۳۴۵۶۷۸۹'
const fa = (n: number) => String(n).replace(/\d/g, (d) => FA[+d])

/** «فردا»، «۳ روز دیگر»، «حدود ۲ ماه دیگر» */
export function countdown(inDays: number): string {
  if (inDays <= 1) return 'فردا'
  if (inDays < 14) return `${fa(inDays)} روز دیگر`
  if (inDays < 60) return `${fa(Math.round(inDays / 7))} هفتهٔ دیگر`
  return `حدود ${fa(Math.round(inDays / 30))} ماه دیگر`
}

/** «امروز، روز اولِ سفر توست» on the first day, else «روز ۴۱ از ۳۵۷» */
export const dayLine = (p: Progress, last: number): string => (p.elapsed === 0 ? 'امروز، روز اولِ سفر توست' : `روز ${fa(p.elapsed + 1)} از سفر تو (سفر ${fa(last + 1)} روز است)`)

/** the plain sentence a series with a scale owes its reader, or null when the gaps are the original ones */
export function scaleNote(s: Series): string | null {
  if (s.scale === 1) return null
  const unit = s.scale === 7 ? 'یک هفته' : `${fa(s.scale)} روز`
  return `فاصله‌های اصلی میان تاریخ‌ها خیلی بلند است، پس آن‌ها را کوتاه کرده‌ایم: هر روز تو برابر ${unit} از این سفر است. ترتیب و نسبت فاصله‌ها همان است که متن می‌گوید.`
}

/** What is wrong with a series, as sentences (empty: it is sound). Used by the tests, so a bad data file cannot ship. */
export function problems(s: Series): string[] {
  const out: string[] = []
  if (!/^[a-z][a-z0-9-]{0,39}$/.test(s.id)) out.push('the series id is not a short slug')
  if (!(s.scale >= 1) || !Number.isInteger(s.scale)) out.push('the scale must be a whole number, 1 or more')
  if (!s.instalments.length) return [...out, 'the series has no instalments']
  const ids = new Set<string>()
  let prev = -1
  s.instalments.forEach((i, n) => {
    const at = `instalment ${n + 1} (${i.id})`
    if (!/^[a-z0-9]{1,12}$/.test(i.id) || ids.has(i.id)) out.push(`${at}: the id is not a short unique slug`)
    ids.add(i.id)
    if (!i.text.trim()) out.push(`${at}: no text`)
    if (!i.anchor || !i.text.includes(i.anchor)) out.push(`${at}: the dating words are not in the text`)
    if (!i.locator || !/^https:\/\//.test(i.url)) out.push(`${at}: no citation`)
    if (i.note !== undefined && (!i.note.trim() || i.note.length > 240)) out.push(`${at}: the editor's note is empty or long`)
    const o = Math.round((i.day - s.instalments[0].day) / s.scale)
    if (o <= prev) out.push(`${at}: it does not open after the one before it (days ${o} and ${prev}); order the dates or lower the scale`)
    prev = o
  })
  return out
}
