/* A reader's journeys in «نامه می‌رسد»: for each series, the day they began and when they last set it. Kept in the
 * browser (localStorage) for a guest and joined with the account for a member, the way «دفتر من» is: the copy set
 * last stands. Pure: cleaning untrusted input, merging two copies, packing for storage. */
import { dayNumber } from './engine'

export interface Journey { start: string; at: number }
export type Journeys = Record<string, Journey>
export const JOURNEY_STORE = 'ih.replay.v1'
export const JOURNEY_SYNC = { max: 40, rate: 120 } as const

const SERIES = /^[a-z][a-z0-9-]{0,39}$/

/** The journeys in untrusted input: a real series id, a real day, a moment that is not in the future. */
export function cleanJourneys(raw: unknown, now: number): Journeys {
  const out: Journeys = {}
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out
  for (const [id, v] of Object.entries(raw as Record<string, unknown>).slice(0, JOURNEY_SYNC.max)) {
    const j = v as { start?: unknown; at?: unknown } | null
    const at = typeof j?.at === 'number' && Number.isFinite(j.at) && j.at > 0 ? Math.min(Math.floor(j.at), now) : 0
    if (SERIES.test(id) && at && dayNumber(j?.start) !== null) out[id] = { start: j!.start as string, at }
  }
  return out
}

/** Two copies joined: for each series the one set last; on a tie the earlier start (a day cannot be lost twice). */
export function mergeJourneys(a: Journeys, b: Journeys): Journeys {
  const out: Journeys = { ...a }
  for (const [id, j] of Object.entries(b)) {
    const k = out[id]
    if (!k || j.at > k.at || (j.at === k.at && j.start < k.start)) out[id] = j
  }
  return out
}

export const packJourneys = (j: Journeys): string => JSON.stringify(j)
export function unpackJourneys(raw: string | null, now: number): Journeys {
  if (!raw) return {}
  try { return cleanJourneys(JSON.parse(raw), now) } catch { return {} }
}

export const REPLAY_EVENT = 'ih:replay'
