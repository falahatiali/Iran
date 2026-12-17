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

export const getPeople = createServerFn({ method: 'POST' })
  .validator(v<{ username: string; dir: 'followers' | 'following'; before?: string }>())
  .handler(async ({ data }) => guard(async (s) => s.people(await current(s), data)))

export const discoverPeople = createServerFn({ method: 'POST' })
  .validator(v<{ search?: string }>())
  .handler(async ({ data }) => guard(async (s) => s.discover(await current(s), data)))

export const getFollowRequests = createServerFn({ method: 'POST' }).handler(async () => guard(async (s) => s.followRequests(await signedIn(s))))

export const answerFollowRequest = createServerFn({ method: 'POST' })
  .validator(v<{ username: string; accept: boolean }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return s.answerRequest(await signedIn(s), data.username, data.accept) }))

export const removeFollower = createServerFn({ method: 'POST' })
  .validator(v<{ username: string }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return s.removeFollower(await signedIn(s), data.username) }))
