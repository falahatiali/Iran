/* What «یادآوری سالگردها» sends to one account on one day: the anniversaries of its followed entries whose Gregorian
 * month and day are today's (29 February only in leap years, as in the calendar feed). The retention sender
 * (src/server/retention/job.ts) asks this through its `anniversaries` dependency. */
import type { YMD } from '../../lib/daily/calendar'
import type { FollowKey } from '../../lib/following/keys'
import type { Anniversary } from '../../lib/following/types'
import type { Storage } from '../comments/storage/types'
import type { AnniversaryIndex } from './anniversaries'
import { followsOf } from './service'

/** the followed entries' anniversaries on this day, each once, oldest first */
export function anniversariesOn(keys: readonly FollowKey[], day: Pick<YMD, 'm' | 'd'>, index: AnniversaryIndex): Anniversary[] {
  const by = new Map<string, Anniversary>()
  for (const k of keys) for (const a of index.of(k)) if (a.m === day.m && a.d === day.d) by.set(a.id, a)
  return [...by.values()].sort((a, b) => a.y - b.y)
}

/** the sender's lookup: by the subscription's address, the account and its followed list; null when the account is gone */
export function followedAnniversaries(db: Pick<Storage, 'users' | 'favorites'>, index: AnniversaryIndex) {
  return async (address: string, today: YMD): Promise<Anniversary[] | null> => {
    const user = await db.users.findByEmail(address)
    if (!user) return null
    if (user.blocked) return []
    return anniversariesOn(await followsOf(db, user.id), today, index)
  }
}
