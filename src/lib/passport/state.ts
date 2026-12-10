/* The passport as data: which stamps the reader has, and when each was first earned. Pure transitions.
 * Kept in the browser (lib/passport/store.ts) and, for a signed-in reader, on the account; both sides merge the
 * same way, so a merge is a union that keeps the earliest time and can be repeated without changing anything. */
import { parseStampId, type StampId } from './stamps'

export const PASSPORT_VERSION = 1
/** far more than the site has (dynasties, rulers, the daily stamps): a cap against a runaway or hand-edited store */
export const MAX_STAMPS = 1000

export interface StampRecord { id: StampId; at: number }
export interface PassportState { v: typeof PASSPORT_VERSION; stamps: Readonly<Record<string, number>> }
export const EMPTY_PASSPORT: PassportState = { v: PASSPORT_VERSION, stamps: {} }

const validTime = (t: unknown): t is number => typeof t === 'number' && Number.isFinite(t) && t > 0

/** Whatever the store held (another version, a hand edit, half a write) as a valid state; bad entries are dropped. */
export function parsePassport(raw: unknown): PassportState {
  if (!raw || typeof raw !== 'object') return EMPTY_PASSPORT
  const o = raw as { v?: unknown; stamps?: unknown }
  if (o.v !== PASSPORT_VERSION || !o.stamps || typeof o.stamps !== 'object' || Array.isArray(o.stamps)) return EMPTY_PASSPORT
  const stamps: Record<string, number> = {}
  let n = 0
  for (const [k, t] of Object.entries(o.stamps as Record<string, unknown>)) {
    const id = parseStampId(k)
    if (!id || !validTime(t)) continue
    stamps[id] = Math.round(t)
    if (++n >= MAX_STAMPS) break
  }
  return { v: PASSPORT_VERSION, stamps }
}

export const hasStamp = (s: PassportState, id: StampId) => id in s.stamps
export const stampIds = (s: PassportState): StampId[] => Object.keys(s.stamps) as StampId[]

/** Adds the stamps not held yet, at `at`. Returns the same object when nothing is new. */
export function earn(s: PassportState, ids: readonly StampId[], at: number): PassportState {
  const fresh = ids.filter((id, i) => !hasStamp(s, id) && ids.indexOf(id) === i)
  if (!fresh.length || Object.keys(s.stamps).length >= MAX_STAMPS) return s
  return { v: PASSPORT_VERSION, stamps: { ...s.stamps, ...Object.fromEntries(fresh.map((id) => [id, Math.round(at)])) } }
}

/** Union with records from elsewhere (the account, another tab); the earliest time of a stamp wins. */
export function mergeRecords(s: PassportState, records: readonly StampRecord[]): PassportState {
  const stamps: Record<string, number> = { ...s.stamps }
  let changed = false
  for (const r of records) {
    const id = parseStampId(r.id)
    if (!id || !validTime(r.at)) continue
    const old = stamps[id]
    if (old !== undefined && old <= r.at) continue
    if (old === undefined && Object.keys(stamps).length >= MAX_STAMPS) continue
    stamps[id] = Math.round(r.at)
    changed = true
  }
  return changed ? { v: PASSPORT_VERSION, stamps } : s
}

/** the state as a list, oldest first (then by id, so the order is stable) */
export const toRecords = (s: PassportState): StampRecord[] =>
  stampIds(s).map((id) => ({ id, at: s.stamps[id] })).sort((a, b) => a.at - b.at || (a.id < b.id ? -1 : 1))
