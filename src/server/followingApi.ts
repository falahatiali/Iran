/* HTTP edge of «دنبال‌شده‌ها». The page itself is a public read: the list of keys comes in the request (the browser's
 * own list), so the answer is the same for everyone who asks with it, and no account is needed. Only keeping the list
 * in the account (follow, unfollow, merge on sign-in) needs a session. Rules live in ./following/*. */
import { createServerFn } from '@tanstack/react-start'
import { tehranToday } from '../lib/daily/calendar'
import { cleanFollowKeys } from '../lib/following/keys'
import type { FollowingView } from '../lib/following/types'
import { checkCsrf, current, guard, obj, signedIn, v } from './http'
import { anniversaryIndex } from './following/anniversaries'
import { followCatalog } from './following/catalog'
import { followingView } from './following/view'

/** The anniversaries, followed entries and suggestions for the keys in `f` (joined by `~`); unknown keys are skipped. */
export const getFollowingView = createServerFn({ method: 'GET' })
  .validator((d: { f?: unknown }) => ({ f: obj<{ f?: unknown }>(d).f }))
  .handler(async ({ data }): Promise<FollowingView> => followingView(cleanFollowKeys(data.f), tehranToday(new Date()), followCatalog(), anniversaryIndex()))

export const setEntryFollow = createServerFn({ method: 'POST' })
  .validator(v<{ key: string; on: boolean }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return s.setEntryFollow(await signedIn(s), data.key, data.on) }))

export const syncEntryFollows = createServerFn({ method: 'POST' })
  .validator(v<{ keys: string[] }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return s.syncEntryFollows(await signedIn(s), data.keys ?? []) }))

/** «یادآوری سالگردها»: whether it is offered and on for this reader; a reader who is signed out simply gets
 * `signedIn: false`, never an error. A POST: it reads the session. */
export const getAnniversaryReminder = createServerFn({ method: 'POST' })
  .handler(async () => guard(async (s) => s.anniversaryReminder(await current(s))))

export const setAnniversaryReminder = createServerFn({ method: 'POST' })
  .validator(v<{ on: boolean }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return s.setAnniversaryReminder(await signedIn(s), data.on) }))
