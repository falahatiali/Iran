/* The daily game's results, mirrored to Telegram CloudStorage (https://core.telegram.org/bots/webapps#cloudstorage)
 * so a reader's streak follows their Telegram account to another phone or to Telegram Desktop. One key per day
 * (`chistan_YYYYMMDD`), since a value holds at most 4096 characters and a key 1–128 of A-Z a-z 0-9 _ -.
 * The browser's own progress store stays the source of truth; this only merges in what it lacks. */
import type { ChistanState, DayResult } from '../chistan/game'

export const CLOUD_PREFIX = 'chistan_'
const MAX_VALUE = 4096

export const cloudKey = (date: string) => CLOUD_PREFIX + date.replace(/-/g, '')

export function dateOfCloudKey(key: string): string | null {
  const m = /^chistan_(\d{4})(\d{2})(\d{2})$/.exec(key)
  return m ? `${m[1]}-${m[2]}-${m[3]}` : null
}

/** The value stored for a day, or null when it would not fit. */
export function encodeDay(r: DayResult): string | null {
  const v = JSON.stringify(r)
  return v.length <= MAX_VALUE ? v : null
}

export function decodeDay(raw: string | undefined): DayResult | null {
  if (!raw) return null
  try {
    const o = JSON.parse(raw) as Partial<DayResult>
    if (!o || !Array.isArray(o.guesses) || typeof o.done !== 'boolean' || typeof o.won !== 'boolean') return null
    if (o.guesses.length > 6 || !o.guesses.every((g) => g && typeof g.id === 'string' && typeof g.correct === 'boolean')) return null
    return { guesses: o.guesses, done: o.done, won: o.won }
  } catch { return null }
}

/** Which of two records of the same day goes further: a finished game beats an open one, then more guesses. */
const further = (a: DayResult, b: DayResult) => (a.done !== b.done ? (a.done ? a : b) : a.guesses.length >= b.guesses.length ? a : b)

/** Local state plus whatever the cloud knows that this device does not. Returns the same object when nothing changes. */
export function mergeCloud(local: ChistanState, cloud: Record<string, string>): ChistanState {
  let days: Record<string, DayResult> | null = null
  for (const [key, raw] of Object.entries(cloud)) {
    const date = dateOfCloudKey(key)
    const r = date ? decodeDay(raw) : null
    if (!date || !r) continue
    const mine = local.days[date]
    const best = mine ? further(mine, r) : r
    if (best !== mine) { days ??= { ...local.days }; days[date] = best }
  }
  return days ? { ...local, days } : local
}

/** Days whose local record differs from (or is missing in) the cloud: what to upload. */
export function daysToUpload(local: ChistanState, cloud: Record<string, string>): [string, string][] {
  const out: [string, string][] = []
  for (const [date, r] of Object.entries(local.days)) {
    const v = encodeDay(r)
    if (v !== null && cloud[cloudKey(date)] !== v) out.push([cloudKey(date), v])
  }
  return out
}
