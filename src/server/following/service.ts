/* A signed-in reader's followed entries, kept in the account (the `favorites` table, under the kind `follow`, so no
 * new table is needed). The browser's own list merges in on sign-in. Signed out, the browser's list is all there is
 * and nothing here is called. */
import { AppError } from '../comments/errors'
import type { SessionUser } from '../comments/service'
import type { Storage } from '../comments/storage/types'
import type { AccountContext } from '../accounts/context'
import { cleanFollowKeys, FOLLOW_MAX, type FollowKey } from '../../lib/following/keys'
import { followCatalog, type FollowCatalog } from './catalog'

/** the `favorites` kind of a followed entry */
export const FOLLOW = 'follow'
const LIMITS = { writesPerHour: 240 } as const

/** a reader's followed keys that still name something, newest first */
export async function followsOf(db: Pick<Storage, 'favorites'>, userId: number, catalog: FollowCatalog = followCatalog()): Promise<FollowKey[]> {
  return (await db.favorites.list(userId)).filter((f) => f.kind === FOLLOW && catalog.has(f.slug)).map((f) => f.slug as FollowKey)
}

export function followingService(ctx: Pick<AccountContext, 'db' | 'now' | 'rl'>, catalog: () => FollowCatalog = followCatalog) {
  const { db, now, rl } = ctx
  const need = (u: SessionUser | null): SessionUser => { if (!u) throw new AppError('unauthorized'); return u }
  async function limit(u: SessionUser) {
    const bucket = `follow:user:${u.id}`
    if (await rl.exceeded(bucket, LIMITS.writesPerHour, 3_600_000)) throw new AppError('too_many_requests', { retryAfter: 600 })
    await rl.hit(bucket)
  }

  return {
    /** follow or unfollow one entry */
    async setEntryFollow(user: SessionUser | null, key: unknown, on: unknown): Promise<{ keys: FollowKey[] }> {
      const u = need(user)
      if (!catalog().has(key)) throw new AppError('not_found')
      await limit(u)
      if (on === true) {
        const have = await followsOf(db, u.id, catalog())
        if (!have.includes(key) && have.length >= FOLLOW_MAX) throw new AppError('invalid_input')
        await db.favorites.add(u.id, FOLLOW, key, now())
      } else await db.favorites.remove(u.id, FOLLOW, key)
      return { keys: await followsOf(db, u.id, catalog()) }
    },

    /** union with what the browser kept while signed out; returns the account's whole list. Idempotent. */
    async syncEntryFollows(user: SessionUser | null, keys: unknown): Promise<{ keys: FollowKey[] }> {
      const u = need(user)
      if (!Array.isArray(keys)) throw new AppError('invalid_input')
      const local = cleanFollowKeys(keys).filter((k) => catalog().has(k))
      if (local.length) {
        await limit(u)
        const have = new Set(await followsOf(db, u.id, catalog()))
        // oldest first, so the browser's newest stays newest; never past the cap
        const t = now()
        const fresh = local.filter((k) => !have.has(k)).slice(0, Math.max(0, FOLLOW_MAX - have.size)).reverse()
        for (const [i, k] of fresh.entries()) await db.favorites.add(u.id, FOLLOW, k, t - fresh.length + i)
      }
      return { keys: await followsOf(db, u.id, catalog()) }
    },
  }
}
