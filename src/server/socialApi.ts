/* HTTP edge of public profiles, follows and the feed. */
import { createServerFn } from '@tanstack/react-start'
import { checkCsrf, current, guard, signedIn, v } from './http'

export const getProfile = createServerFn({ method: 'POST' })
  .validator(v<{ username: string }>())
  .handler(async ({ data }) => guard(async (s) => s.profile(await current(s), data.username)))

export const setFollow = createServerFn({ method: 'POST' })
  .validator(v<{ username: string; on: boolean }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return s.setFollow(await signedIn(s), data.username, data.on) }))

export const getFeed = createServerFn({ method: 'POST' }).handler(async () => guard(async (s) => s.feed(await signedIn(s))))
