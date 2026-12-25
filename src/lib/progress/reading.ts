/* What the reader has read: the last positions (for «ادامه بده») and every reading page seen (for journeys).
 * Pure state transitions over the 'reading' and 'journeys' progress namespaces. */

export interface ReadingEntry {
  path: string
  title: string
  kind: string
  /** ms since epoch */
  at: number
  /** how far down the page, 0..1 */
  pct: number
  /** the bayt or section the reader was at, e.g. "b-12" */
  anchor?: string
}
export interface ReadingState { v: 1; recent: ReadingEntry[]; seen: Record<string, { at: number; pct: number; title?: string }> }
export const EMPTY_READING: ReadingState = { v: 1, recent: [], seen: {} }

export interface JourneysState { v: 1; marked: Record<string, string[]> }
export const EMPTY_JOURNEYS: JourneysState = { v: 1, marked: {} }

const RECENT_MAX = 12
/** A page counts as read once the reader got this far down it. */
export const READ_PCT = 0.5

const KINDS: [RegExp, string][] = [
  [/^\/library\/hafez\/ghazal\/\d+$/, 'دیوان حافظ'],
  [/^\/library\/hafez\/montasab\/\d+$/, 'دیوان حافظ'],
  [/^\/library\/bustan\/[^/]+\/\d+$/, 'بوستان سعدی'],
  [/^\/library\/golestan\/[^/]+\/\d+$/, 'گلستان سعدی'],
  [/^\/library\/mantiq-al-tayr\/[^/]+$/, 'منطق‌الطیر'],
  [/^\/library\/khayyam\/[^/]+$/, 'خیام'],
  [/^\/shahnameh\/[^/]+$/, 'شاهنامه'],
  [/^\/king\/[^/]+$/, 'پروندهٔ فرمانروا'],
  [/^\/dynasty\/[^/]+$/, 'دودمان'],
  [/^\/event\/[^/]+(\/[^/]+)?$/, 'رویداد'],
  [/^\/(battle|place)\/[^/]+$/, 'پرونده'],
  [/^\/civilizations\/[^/]+$/, 'تمدن‌های کهن'],
  [/^\/festivals\/[^/]+$/, 'جشن‌های ایرانی'],
  [/^\/houses\/[^/]+$/, 'خاندان‌های بزرگ'],
  [/^\/province\/[^/]+$/, 'ایران من'],
  [/^\/(cylinder|archives|property|darius)$/, 'پرونده'],
]

/** The label of a reading page, or null for pages that are not read in sequence (home, lists, the game…). */
export function readableKind(path: string): string | null {
  const p = path.replace(/\/+$/, '') || '/'
  return KINDS.find(([re]) => re.test(p))?.[1] ?? null
}

/** Remember a visit: newest first in `recent` (one entry per path), and the furthest point reached in `seen`. */
export function recordVisit(s: ReadingState, e: ReadingEntry): ReadingState {
  const pct = Math.max(0, Math.min(1, e.pct))
  const old = s.seen[e.path]
  const seen = { ...s.seen, [e.path]: { at: e.at, pct: Math.max(pct, old?.pct ?? 0), title: e.title || old?.title } }
  const recent = [{ ...e, pct }, ...s.recent.filter((r) => r.path !== e.path)].slice(0, RECENT_MAX)
  return { v: 1, recent, seen }
}

export const isRead = (r: ReadingState, j: JourneysState, slug: string, path: string) =>
  (r.seen[path]?.pct ?? 0) >= READ_PCT || (j.marked[slug] ?? []).includes(path)

export function toggleMark(j: JourneysState, slug: string, path: string): JourneysState {
  const cur = j.marked[slug] ?? []
  return { v: 1, marked: { ...j.marked, [slug]: cur.includes(path) ? cur.filter((p) => p !== path) : [...cur, path] } }
}

/** Steps done, and the first one not yet read. */
export function journeyProgress(slug: string, steps: readonly string[], r: ReadingState, j: JourneysState) {
  const done = steps.filter((p) => isRead(r, j, slug, p)).length
  const next = steps.find((p) => !isRead(r, j, slug, p)) ?? null
  const started = done > 0 || steps.some((p) => r.seen[p])
  return { done, total: steps.length, next, started }
}

/** Where «ادامه بده» should go: the page with the reader's place in it. */
export const resumeHref = (e: ReadingEntry) => (e.anchor ? `${e.path}#${e.anchor}` : e.path)
