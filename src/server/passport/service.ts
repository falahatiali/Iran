/* «گذرنامهٔ تاریخ» on the account: the browser sends the stamps it holds, the account keeps the union, and the merged
 * set comes back. Untrusted input is cleaned here: unknown stamps are dropped and times are clamped. */
import { AppError } from '../comments/errors'
import type { PassportStamp } from '../comments/storage/types'
import type { SessionUser } from '../comments/service'
import type { AccountContext } from '../accounts/context'
import { parseStampId } from '../../lib/passport/stamps'
import { MAX_STAMPS } from '../../lib/passport/state'
import { isKnownStamp } from './catalog'

export const PASSPORT = {
  /** the most stamps one call may carry: more than the site has, so one call holds a whole passport */
  batch: 500,
  /** no stamp is older than the site's first reading progress; earlier times are a clock error or a hand edit */
  epoch: Date.UTC(2025, 0, 1),
  /** calls per reader per hour */
  rate: 240,
} as const

/** Untrusted stamps from the browser → clean ones (known, deduplicated, earliest time, times within epoch..now). */
export function cleanStamps(raw: unknown, now: number): PassportStamp[] {
  if (!Array.isArray(raw)) throw new AppError('invalid_input')
  const out = new Map<string, number>()
  for (const e of raw.slice(0, PASSPORT.batch)) {
    if (!e || typeof e !== 'object') continue
    const r = e as { id?: unknown; at?: unknown }
    const id = parseStampId(r.id)
    if (!id || !isKnownStamp(id)) continue
    const t = Number(r.at)
    const at = Math.round(Math.min(now, Math.max(PASSPORT.epoch, Number.isFinite(t) ? t : now)))
    out.set(id, Math.min(out.get(id) ?? at, at))
  }
  return [...out].map(([id, earnedAt]) => ({ id, earnedAt }))
}

export function passportService(ctx: Pick<AccountContext, 'db' | 'now' | 'rl'>) {
  const { db, now, rl } = ctx
  return {
    /** Merge the browser's stamps into the account; returns every stamp the account holds (oldest first). Idempotent. */
    async syncPassport(user: SessionUser | null, stamps: unknown): Promise<{ stamps: { id: string; at: number }[] }> {
      if (!user) throw new AppError('unauthorized')
      const clean = cleanStamps(stamps, now())
      if (clean.length) {
        const bucket = `passport:user:${user.id}`
        if (await rl.exceeded(bucket, PASSPORT.rate, 3_600_000)) throw new AppError('too_many_requests', { retryAfter: 600 })
        await rl.hit(bucket)
        await db.passport.merge(user.id, clean)
      }
      const all = (await db.passport.list(user.id)).slice(0, MAX_STAMPS)
      return { stamps: all.map((s) => ({ id: s.id, at: s.earnedAt })) }
    },
  }
}
