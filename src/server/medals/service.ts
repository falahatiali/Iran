/* «نشان‌های دودمانی» on the account. A medal's grade follows from the reader's passport stamps, which the account
 * already keeps (server/passport): `syncMedals` reads them, works out every grade, and keeps the highest the reader has
 * reached (grades never go down). The medals are for readers with an account, so every call needs one. */
import { AppError } from '../comments/errors'
import type { SessionUser } from '../comments/service'
import type { AccountContext } from '../accounts/context'
import { medalById } from '../../lib/medals/catalog'
import { earnedGrades, standings } from '../../lib/medals/rules'
import { medalShelves } from './shelves'

/** one medal a reader holds, as the browser gets it */
export interface MedalWire { id: string; grade: number; at: number; seen: boolean }

/** the most ids one `markMedalsSeen` call reads: more than the site has medals */
const MAX_IDS = 60

export function medalsService(ctx: Pick<AccountContext, 'db' | 'now'>) {
  const { db, now } = ctx
  const wire = async (userId: number): Promise<MedalWire[]> =>
    (await db.medals.list(userId)).map((a) => ({ id: a.medalId, grade: a.grade, at: a.awardedAt, seen: a.seenAt !== null }))
  return {
    /** Works out the reader's medals from their passport, keeps the new ones, and returns every medal they hold. Idempotent. */
    async syncMedals(user: SessionUser | null): Promise<{ medals: MedalWire[] }> {
      if (!user) throw new AppError('unauthorized')
      const held = new Set((await db.passport.list(user.id)).map((s) => s.id))
      const accepted = await db.contributions.countAccepted(user.id)
      await db.medals.raise(user.id, earnedGrades(standings(medalShelves(), held, accepted)), now())
      return { medals: await wire(user.id) }
    },
    /** The reader has seen the unlock of these medals (ids the site does not know are ignored). */
    async markMedalsSeen(user: SessionUser | null, ids: unknown): Promise<{ medals: MedalWire[] }> {
      if (!user) throw new AppError('unauthorized')
      if (!Array.isArray(ids)) throw new AppError('invalid_input')
      const known = [...new Set(ids.slice(0, MAX_IDS).filter((x): x is string => typeof x === 'string' && medalById(x) !== null))]
      await db.medals.markSeen(user.id, known, now())
      return { medals: await wire(user.id) }
    },
  }
}
