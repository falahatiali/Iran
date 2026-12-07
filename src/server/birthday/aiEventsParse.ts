/* Cleans the model's «بیشتر از این روز» answer before the strict schema sees it. Models differ in shape (an object or a
 * bare list, English or Persian keys, years as numbers or words), so this is tolerant about form and strict about
 * content: every text is stripped of HTML, links and control characters and capped; bad items are dropped one by one;
 * items the model itself marks unsure are dropped; items about the person the site never names are dropped; Iran comes
 * first; at most AI_EVENTS_MAX remain. */
import { z } from 'zod'
import {
  AI_EVENTS_MAX, AI_EVENT_TEXT_MAX, AI_EVENT_TITLE_MAX,
  type AiEventCategory, type AiEventConfidence, type AiEventYear, type AiDayEvent, aiDayEventSchema,
} from '../../lib/birthday/aiEvents'

type Obj = Record<string, unknown>
/** control characters, zero-width spaces and bidi overrides/isolates */
const CONTROL = new Set([0x7f, 0x200b, 0x200e, 0x200f, 0x2028, 0x2029, ...Array.from({ length: 9 }, (_, i) => i), 0x0b, 0x0c, ...Array.from({ length: 0x1f - 0x0e + 1 }, (_, i) => 0x0e + i), ...Array.from({ length: 5 }, (_, i) => 0x202a + i), ...Array.from({ length: 4 }, (_, i) => 0x2066 + i)])
const isObj = (v: unknown): v is Obj => !!v && typeof v === 'object' && !Array.isArray(v)

const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹'
const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩'
export const latinDigits = (s: string) => s.replace(/[۰-۹٠-٩]/g, (c) => {
  const i = FA_DIGITS.indexOf(c)
  return String(i >= 0 ? i : AR_DIGITS.indexOf(c))
})

/** plain text: no tags, no links, no markdown, no control or bidi-override characters, single spaces */
export function plainText(v: unknown): string {
  if (typeof v !== 'string' && typeof v !== 'number') return ''
  let s = String(v)
  s = s.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, ' ')
  s = s.replace(/<[^>]*>/g, ' ')
  s = s.replace(/&(?:nbsp|#160);/gi, ' ').replace(/&amp;/gi, '&').replace(/&lt;/gi, '<').replace(/&gt;/gi, '>').replace(/&quot;/gi, '"').replace(/&#39;/gi, "'")
  s = s.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
  s = s.replace(/\b(?:https?:\/\/|www\.)[^\s<>()]+/gi, ' ')
  s = s.replace(/\b[a-z0-9-]+\.(?:com|org|net|ir|io|info)\b(?:\/[^\s]*)?/gi, ' ')
  s = s.replace(/[*_`#>|]+/g, ' ')
  s = [...s].filter((ch) => !CONTROL.has(ch.codePointAt(0)!)).join('')
  return s.replace(/\s+/g, ' ').trim()
}

const cap = (s: string, n: number) => {
  if (s.length <= n) return s
  const cut = s.slice(0, n - 1)
  const sp = cut.lastIndexOf(' ')
  return `${(sp > n * 0.6 ? cut.slice(0, sp) : cut).trim()}…`
}

/** a name the site never mentions (built from its letters so it is not written here) */
const NEVER = new RegExp(`${['\u062c', '\u0646', '\u062a'].join('')}[\\s\u200c]*${['\u062e', '\u0648', '\u0627', '\u0647'].join('')}|${'jannat'}\\s*khah`, 'i')

const pick = (o: Obj, keys: string[]): unknown => {
  for (const k of keys) if (o[k] != null) return o[k]
  const lower = Object.fromEntries(Object.entries(o).map(([k, v]) => [k.toLowerCase().replace(/[\s_-]/g, ''), v]))
  for (const k of keys) { const v = lower[k.toLowerCase().replace(/[\s_-]/g, '')]; if (v != null) return v }
  return undefined
}

const BCE = /(?:پیش\s*از\s*میلاد|قبل\s*از\s*میلاد|ق\s*\.?\s*م|پ\s*\.?\s*م|\bb\.?\s*c\.?\s*e?\b)/i

/** a year as number or text, with its era and «حدوداً»; null when there is no sensible year */
export function parseYear(v: unknown, circaHint = false): AiEventYear | null {
  if (v == null || v === '') return null
  if (isObj(v)) return parseYear(pick(v, ['year', 'value', 'y', 'سال']), circaHint || v.circa === true || v.approximate === true)
  let n: number
  let bce = false
  let circa = circaHint
  if (typeof v === 'number') n = v
  else if (typeof v === 'string') {
    const s = latinDigits(v)
    bce = BCE.test(s)
    circa = circa || /حدود|تقریبا|ح\s*\.|circa|\bc\.|about|~/i.test(s)
    const m = /-?\d{1,4}/.exec(s.replace(BCE, ' '))
    if (!m) return null
    n = Number(m[0])
  } else return null
  if (!Number.isInteger(n) || n === 0) return null
  if (bce && n > 0) n = -n
  if (n < -4000 || n > 2200) return null
  return { year: n, circa }
}

const CATEGORY_WORDS: [AiEventCategory, RegExp][] = [
  ['birth', /birth|born|زادروز|تولد|زاده/i],
  ['death', /death|died|درگذشت|وفات|مرگ/i],
  ['science', /scien|tech|invent|discover|space|علم|فناوری|اختراع|کشف|فضا/i],
  ['culture', /cultur|art|literat|music|sport|film|فرهنگ|هنر|ادبیات|موسیقی|ورزش|سینما/i],
  ['iran', /iran|persia|ایران|پارس/i],
  ['world', /world|global|جهان|دنیا|بین‌الملل/i],
]

export function parseCategory(v: unknown, iran: boolean): AiEventCategory {
  const s = typeof v === 'string' ? v : ''
  for (const [c, re] of CATEGORY_WORDS) if (re.test(s)) return c
  return iran ? 'iran' : 'world'
}

export function parseConfidence(v: unknown): AiEventConfidence | 'low' {
  if (typeof v === 'number') return v >= 0.8 || (v > 1 && v >= 80) ? 'high' : v >= 0.5 || (v > 1 && v >= 50) ? 'medium' : 'low'
  const s = typeof v === 'string' ? latinDigits(v).trim() : ''
  if (/^\d*\.?\d+%?$/.test(s)) { const n = Number(s.replace('%', '')); return parseConfidence(s.includes('%') ? n / 100 : n) }
  if (/^(high|sure|certain|بالا|زیاد|مطمئن|قطعی)$/i.test(s)) return 'high'
  if (/^(low|unsure|uncertain|guess|پایین|کم|نامطمئن|حدس)$/i.test(s)) return 'low'
  // missing or unknown: keep it, as medium, rather than lose a good item
  return 'medium'
}

function parseIran(o: Obj, category: unknown): boolean {
  const yes = (v: unknown) => v === true || (typeof v === 'string' && /^(true|yes|بله|1)$/i.test(v.trim()))
  const no = (v: unknown) => v === false || (typeof v === 'string' && /^(false|no|خیر|0)$/i.test(v.trim()))
  const flag = pick(o, ['iran', 'iranRelated', 'aboutIran', 'iran_related', 'ایران'])
  if (yes(flag)) return true
  if (no(flag)) return false
  const region = pick(o, ['region', 'scope', 'country', 'کشور', 'منطقه'])
  return /iran|persia|ایران/i.test(`${typeof category === 'string' ? category : ''} ${typeof region === 'string' ? region : ''}`)
}

const LIST_KEYS = ['events', 'items', 'more', 'list', 'data', 'results', 'رویدادها']

function listOf(raw: unknown): unknown[] {
  if (Array.isArray(raw)) return raw
  if (isObj(raw)) {
    for (const k of LIST_KEYS) { const v = pick(raw, [k]); if (Array.isArray(v)) return v }
    // one level deeper, e.g. { "result": { "events": [...] } }
    for (const v of Object.values(raw)) if (isObj(v)) { const inner = listOf(v); if (inner.length) return inner }
  }
  return []
}

const norm = (s: string) => latinDigits(s).replace(/[\s\u200c.,،؛:«»"'()-]/g, '').toLowerCase()

/** The cleaned list, Iran first (stable otherwise). Shape: `{ events: [...] }`, ready for aiDayEventsSchema. */
export function cleanAiEvents(raw: unknown): { events: AiDayEvent[] } {
  const seen = new Set<string>()
  const kept: { e: AiDayEvent; iran: boolean }[] = []
  for (const it of listOf(raw).slice(0, 40)) {
    if (!isObj(it)) continue
    const title = cap(plainText(pick(it, ['title', 'name', 'headline', 'عنوان', 'نام'])), AI_EVENT_TITLE_MAX)
    const description = cap(plainText(pick(it, ['description', 'text', 'summary', 'details', 'detail', 'توضیح', 'شرح', 'متن'])), AI_EVENT_TEXT_MAX)
    if (title.length < 3 || description.length < 10) continue
    if (NEVER.test(`${title} ${description}`)) continue
    const categoryRaw = pick(it, ['category', 'type', 'kind', 'دسته', 'نوع'])
    const iran = parseIran(it, categoryRaw)
    const confidence = parseConfidence(pick(it, ['confidence', 'certainty', 'اطمینان', 'قطعیت']))
    if (confidence === 'low') continue
    const circa = it.circa === true || it.approximate === true
    const gregorian = parseYear(pick(it, ['yearGregorian', 'gregorianYear', 'gregorian', 'year_gregorian', 'year', 'سال میلادی', 'میلادی']), circa)
    const jalali = parseYear(pick(it, ['yearJalali', 'jalaliYear', 'jalali', 'year_jalali', 'solar', 'سال خورشیدی', 'خورشیدی']), circa)
    if (!gregorian && !jalali) continue
    const key = `${norm(title)}|${gregorian?.year ?? ''}|${jalali?.year ?? ''}`
    if (seen.has(key) || seen.has(norm(title))) continue
    seen.add(key); seen.add(norm(title))
    kept.push({ e: { title, description, category: parseCategory(categoryRaw, iran), confidence, gregorian, jalali }, iran })
  }
  const iranFirst = [...kept.filter((k) => k.iran), ...kept.filter((k) => !k.iran)]
  return { events: iranFirst.slice(0, AI_EVENTS_MAX).map((k) => k.e) }
}

/** what the gateway validates and caches: the model's answer, cleaned item by item first; empty → invalid */
export const aiDayEventsSchema = z.preprocess(cleanAiEvents, z.object({ events: z.array(aiDayEventSchema).min(1).max(AI_EVENTS_MAX) })) as z.ZodType<{ events: AiDayEvent[] }>
