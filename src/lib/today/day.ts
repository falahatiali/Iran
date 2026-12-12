/* The year of leaves: 366 Solar Hijri days (30 Esfand included), each with a MM-DD key, and the reader's own book
 * of the leaves they have read. Pure: callers pass the dates. */
import { daysIn, keyOf, parseKey, type MonthDay } from '../birthday/date'

export const LEAF_PATH = '/today'
export const BOOK_PATH = '/today/daftar'
export const leafPath = (key: string) => `${LEAF_PATH}/${key}`

/** every day of the year in order, 01-01 … 12-30 */
export const YEAR_KEYS: readonly string[] = Array.from({ length: 12 }, (_, i) => i + 1)
  .flatMap((m) => Array.from({ length: daysIn('jalali', m) }, (_, j) => keyOf({ m, d: j + 1 })))

/** the day before and the day after, round the year */
export function neighbours(md: MonthDay): { prev: string; next: string } {
  const i = YEAR_KEYS.indexOf(keyOf(md))
  const n = YEAR_KEYS.length
  return { prev: YEAR_KEYS[(i - 1 + n) % n], next: YEAR_KEYS[(i + 1) % n] }
}

export { parseKey, keyOf }

/* ── the reader's book ─────────────────────────────────────────────────────────────────────────────────── */

/** leaf key → the Tehran day (YYYY-MM-DD) it was first read on */
export interface LeafBook { v: 1; read: Record<string, string> }
export const BOOK_KEY = 'iiraan-leaves'
/** leaves of one month that earn its seal */
export const SEAL_AT = 20

const ISO = /^\d{4}-\d{2}-\d{2}$/
export function parseBook(raw: unknown): LeafBook {
  const read: Record<string, string> = {}
  const src = raw && typeof raw === 'object' ? (raw as { read?: unknown }).read : null
  if (src && typeof src === 'object') {
    for (const [k, v] of Object.entries(src as Record<string, unknown>)) {
      if (parseKey(k) && typeof v === 'string' && ISO.test(v)) read[k] = v
    }
  }
  return { v: 1, read }
}

/** the book with this leaf in it; the first reading keeps its date */
export function withLeaf(book: LeafBook, key: string, onIso: string): LeafBook {
  if (book.read[key] || !parseKey(key) || !ISO.test(onIso)) return book
  return { v: 1, read: { ...book.read, [key]: onIso } }
}

const dayBefore = (iso: string) => new Date(Date.parse(`${iso}T00:00:00Z`) - 86_400_000).toISOString().slice(0, 10)

/** days in a row with a leaf read, ending today (or yesterday, while today's is still unread) */
export function streak(book: LeafBook, todayIso: string): number {
  const days = new Set(Object.values(book.read))
  let at = days.has(todayIso) ? todayIso : dayBefore(todayIso)
  let n = 0
  while (days.has(at)) { n++; at = dayBefore(at) }
  return n
}

export interface MonthPage { m: number; days: { key: string; d: number; read: boolean }[]; count: number; sealed: boolean }
export function bookPages(book: LeafBook): MonthPage[] {
  return Array.from({ length: 12 }, (_, i) => {
    const m = i + 1
    const days = Array.from({ length: daysIn('jalali', m) }, (_, j) => { const key = keyOf({ m, d: j + 1 }); return { key, d: j + 1, read: !!book.read[key] } })
    const count = days.filter((x) => x.read).length
    return { m, days, count, sealed: count >= SEAL_AT }
  })
}
