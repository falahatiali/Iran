/* «از خودش بپرس»: a private question sheet for interviewing an elder of the family, and the book their answers
 * become. Pure. The questions are of two kinds: a fixed bank of open questions about a life, and questions made from
 * entries the site already holds for the years of that person's life (lib/life/model.ts), each with one line saying
 * why it is asked and a link to the page and source. Nothing is invented: an event question repeats the site's own
 * title word for word and asks openly («چیزی به یاد دارید یا شنیده‌اید؟»), never as if the person had been there.
 * Answers never leave the browser (components/elders/store.ts). */
import type { LifeYear } from '../life/model'
import { fa } from '../format'

export const THEMES = [
  { id: 'home', label: 'خانهٔ کودکی' },
  { id: 'school', label: 'مدرسه' },
  { id: 'work', label: 'کار' },
  { id: 'move', label: 'سفر و کوچ' },
  { id: 'property', label: 'ملک و خانه' },
  { id: 'days', label: 'روزهای بزرگ' },
] as const
export type ThemeId = (typeof THEMES)[number]['id']

export interface Why { line: string; href: string; source: string; sourceUrl?: string }
export interface Question { id: string; theme: ThemeId; text: string; why?: Why }

export interface Elder { name: string; born: number; town: string; relation: string }
export const LIMITS = { name: 40, town: 40, relation: 30, answer: 4000, answers: 300, removed: 400 } as const
export const ELDER_STORE = 'ih.elders.v1'

const T = (town: string) => town || 'شهر یا روستایی که بزرگ شدید'

/** the fixed bank: open, kind, each answerable in a word or in an hour */
export function generalQuestions(e: Pick<Elder, 'town'>): Question[] {
  const t = T(e.town)
  const q = (id: string, theme: ThemeId, text: string): Question => ({ id: `g-${id}`, theme, text })
  return [
    q('h1', 'home', `خانهٔ کودکی‌تان در ${t} چه شکلی بود؟ از در و حیاط و اتاق‌ها بگویید.`),
    q('h2', 'home', 'بوی کدام غذا یا کدام فصل هنوز شما را به آن خانه می‌برد؟'),
    q('h3', 'home', 'بازی‌های بچگی‌تان چه بود و با چه کسانی بازی می‌کردید؟'),
    q('h4', 'home', 'نام شما را چه کسی انتخاب کرد؟ چیزی از معنایش می‌دانید؟'),
    q('s1', 'school', 'نخستین روز مدرسه یا مکتب را به یاد دارید؟'),
    q('s2', 'school', 'معلمی بود که هنوز نامش یادتان باشد؟ چه چیزی از او مانده است؟'),
    q('s3', 'school', 'راه خانه تا مدرسه چه بود و چقدر طول می‌کشید؟'),
    q('w1', 'work', 'نخستین کاری که در عمرتان کردید چه بود؟'),
    q('w2', 'work', 'کاری را که بهتر از همه بلد بودید، از که یاد گرفتید؟'),
    q('w3', 'work', 'کدام کار یا روز کاری را هرگز فراموش نمی‌کنید؟'),
    q('m1', 'move', `آیا از ${t} جایی دیگر رفتید؟ چرا و چگونه رفتید؟`),
    q('m2', 'move', 'دورترین سفرتان کجا بود و برای چه رفتید؟'),
    q('m3', 'move', 'چه چیزهایی را در سفر یا کوچ با خودتان بردید؟'),
    q('p1', 'property', 'خانه یا زمینی که در خانواده بود، چه سرنوشتی پیدا کرد؟ از که به که رسید؟'),
    q('p2', 'property', 'چیزی هست که از نسل‌های پیش از شما مانده باشد؟ داستانش را می‌دانید؟'),
    q('p3', 'property', 'نخستین چیزی که با دسترنج خودتان خریدید چه بود؟'),
    q('d1', 'days', 'شادترین روز زندگی‌تان کدام است؟'),
    q('d2', 'days', 'روزهای سخت را چگونه گذراندید و چه چیزی کمک‌تان کرد؟'),
    q('d3', 'days', 'اگر می‌توانستید چیزی را به نوه‌هایتان بگویید، آن چه بود؟'),
  ]
}

const squash = (s: string) => s.replace(/[\s\u200C«»،.؛:()\-–]/g, '').replace(/[يى]/g, 'ی').replace(/ك/g, 'ک')

/** The entries of the elder's years, ranked, as questions. Rank: the site's own order within the year (weightiest
 * first), the years when a memory is likely (about 8 to 35), and, strongest, the person's town named in the title.
 * At most two from a year; nothing before the age of 4. */
export function eventQuestions(years: readonly LifeYear[], elder: Pick<Elder, 'town'>, max = 12): Question[] {
  const town = squash(elder.town)
  const scored: { q: Question; s: number; year: number }[] = []
  for (const y of years) {
    if (y.age < 4) continue
    y.events.forEach((ev, i) => {
      const here = town.length >= 3 && squash(ev.title).includes(town)
      const s = (i === 0 ? 3 : i === 1 ? 2 : 1) + (y.age >= 8 && y.age <= 35 ? 2 : 0) + (here ? 4 : 0)
      const src = ev.sources[0]
      scored.push({
        s, year: y.jalali,
        q: {
          id: `e-${ev.id}`, theme: 'days',
          text: `آیا از «${ev.title}»${ev.when ? ` (${ev.when})` : ''} چیزی به یاد دارید یا شنیده‌اید؟`,
          why: {
            line: `در سایت، این برای سال ${fa(y.jalali)} ثبت شده؛ آن سال حدود ${fa(y.age)} ساله بودید${here ? `، و نام «${elder.town}» در عنوانش هست` : ''}.`,
            href: ev.href, source: src?.title ?? ev.page, sourceUrl: src?.url,
          },
        },
      })
    })
  }
  scored.sort((a, b) => b.s - a.s || a.year - b.year)
  const perYear = new Map<number, number>()
  const out: typeof scored = []
  for (const c of scored) {
    if (out.length >= max) break
    const n = perYear.get(c.year) ?? 0
    if (n >= 2) continue
    perYear.set(c.year, n + 1); out.push(c)
  }
  return out.sort((a, b) => a.year - b.year).map((c) => c.q)
}

export interface Sheet { removed: string[]; answers: Record<string, string> }
export const EMPTY_SHEET: Sheet = { removed: [], answers: {} }

const str = (v: unknown, n: number) => (typeof v === 'string' ? v.replace(/\p{Cc}/gu, (c) => (c === '\n' ? c : '')).slice(0, n) : '')
const KEY = /^[a-z]-[\w:.-]{1,80}$/i

export function cleanElder(raw: unknown, thisYear: number): Elder | null {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const born = typeof r.born === 'number' ? Math.floor(r.born) : NaN
  if (!(born >= 1260 && born <= thisYear)) return null
  return { name: str(r.name, LIMITS.name).trim(), born, town: str(r.town, LIMITS.town).trim(), relation: str(r.relation, LIMITS.relation).trim() }
}
export function cleanSheet(raw: unknown): Sheet {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const answers: Record<string, string> = {}
  if (r.answers && typeof r.answers === 'object' && !Array.isArray(r.answers)) {
    for (const [k, v] of Object.entries(r.answers as Record<string, unknown>).slice(0, LIMITS.answers)) {
      const a = str(v, LIMITS.answer)
      if (KEY.test(k) && a.trim()) answers[k] = a
    }
  }
  const removed = Array.isArray(r.removed) ? [...new Set(r.removed.filter((k): k is string => typeof k === 'string' && KEY.test(k)))].slice(0, LIMITS.removed) : []
  return { removed, answers }
}

/** the file the reader saves and may bring back */
export const packFile = (elder: Elder, sheet: Sheet): string => JSON.stringify({ v: 1, elder, sheet })
export function unpackFile(text: string, thisYear: number): { elder: Elder; sheet: Sheet } | null {
  try {
    const j = JSON.parse(text) as { v?: unknown; elder?: unknown; sheet?: unknown }
    const elder = j?.v === 1 ? cleanElder(j.elder, thisYear) : null
    return elder ? { elder, sheet: cleanSheet(j.sheet) } : null
  } catch { return null }
}

export interface BookTheme { id: ThemeId; label: string; items: { q: Question; answer: string }[] }
/** the book: the themes in order, each with the questions not removed (answered ones always stay) */
export function bookOf(questions: readonly Question[], sheet: Sheet): BookTheme[] {
  const gone = new Set(sheet.removed)
  return THEMES.map((t) => ({
    id: t.id, label: t.label,
    items: questions.filter((q) => q.theme === t.id && (!gone.has(q.id) || sheet.answers[q.id])).map((q) => ({ q, answer: sheet.answers[q.id] ?? '' })),
  })).filter((t) => t.items.length)
}
/** the sources behind the event questions that are in the book, each once */
export function bookSources(book: readonly BookTheme[]): { title: string; url?: string; href: string }[] {
  const seen = new Set<string>()
  const out: { title: string; url?: string; href: string }[] = []
  for (const t of book) for (const { q } of t.items) {
    if (!q.why) continue
    const k = `${q.why.source}|${q.why.sourceUrl ?? q.why.href}`
    if (!seen.has(k)) { seen.add(k); out.push({ title: q.why.source, url: q.why.sourceUrl, href: q.why.href }) }
  }
  return out
}
export const bookTitle = (e: Pick<Elder, 'name' | 'relation'>) => `کتاب زندگیِ ${e.name || (e.relation ? `${e.relation}‌ام` : 'یکی از بزرگان خانواده')}`
