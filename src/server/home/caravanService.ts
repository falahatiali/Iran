/* The caravan's journey on the account: the browser sends the journey it holds, the account keeps the two merged
 * (lib/home/caravan mergeCaravan: nothing either side has is lost), and the merged journey comes back. Untrusted
 * input is cleaned here: the same parser the browser uses, and no day of the fire later than tomorrow. */
import { AppError } from '../comments/errors'
import type { SessionUser } from '../comments/service'
import type { AccountContext } from '../accounts/context'
import { mergeCaravan, parseCaravan, type CaravanState } from '../../lib/home/caravan'

export const CARAVAN_SYNC = {
  /** calls per reader per hour (a visit sends one or two) */
  rate: 240,
  /** the largest document accepted, in characters: 400 days and 100 stops fit in well under this */
  maxChars: 20_000,
} as const

/** Untrusted journey from the browser → a clean one. Days after tomorrow (UTC) are a clock error or a hand edit. */
export function cleanCaravan(raw: unknown, now: number): CaravanState {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new AppError('invalid_input')
  if (JSON.stringify(raw).length > CARAVAN_SYNC.maxChars) throw new AppError('invalid_input')
  const c = parseCaravan(raw)
  const limit = new Date(now + 86_400_000).toISOString().slice(0, 10)
  const ok = (d: string | null | undefined) => !!d && d <= limit
  return {
    ...c,
    pathAt: Math.min(c.pathAt, now),
    startedOn: ok(c.startedOn) ? c.startedOn : null,
    firstStop: c.firstStop && ok(c.firstStop.answeredOn) ? c.firstStop : null,
    lastVisit: ok(c.lastVisit) ? c.lastVisit : null,
    fire: { v: 1, days: c.fire.days.filter(ok), ...(ok(c.fire.dimmedOn) ? { dimmedOn: c.fire.dimmedOn } : {}) },
  }
}

function stored(text: string | null): CaravanState | null {
  if (!text) return null
  try { return parseCaravan(JSON.parse(text)) } catch { return null }
}

export function caravanService(ctx: Pick<AccountContext, 'db' | 'now' | 'rl'>) {
  const { db, now, rl } = ctx
  return {
    /** Merge the browser's journey into the account; returns the account's journey. Idempotent. */
    async syncCaravan(user: SessionUser | null, state: unknown): Promise<{ state: CaravanState }> {
      if (!user) throw new AppError('unauthorized')
      const mine = cleanCaravan(state, now())
      const bucket = `caravan:user:${user.id}`
      if (await rl.exceeded(bucket, CARAVAN_SYNC.rate, 3_600_000)) throw new AppError('too_many_requests', { retryAfter: 600 })
      await rl.hit(bucket)
      const before = await db.caravan.get(user.id)
      const theirs = stored(before)
      const merged = theirs ? mergeCaravan(mine, theirs) : mine
      const text = JSON.stringify(merged)
      // an account with no journey on either side keeps no row
      const empty = !merged.path && !merged.firstStop && !merged.fire.days.length && !merged.opened.length
      if (text !== before && !(empty && !before)) await db.caravan.put(user.id, text, now())
      return { state: merged }
    },
  }
}
