/* HTTP edge of «انجمن»: the feed, a thread, writing, likes, reports, notices and the admin's queue. Rules live in
 * ./agora/service.ts and lib/agora/rules.ts. Reading is open to guests; every write needs an account and the CSRF token. */
import { createServerFn } from '@tanstack/react-start'
import { AppError } from './comments/errors'
import { checkCsrf, current, facts, guard, signedIn, v } from './http'

export const agoraFeed = createServerFn({ method: 'POST' })
  .validator(v<{ scope?: string; at?: number; tag?: string; by?: string; only?: string }>())
  .handler(async ({ data }) => guard(async (s) => s.agoraFeed(await current(s), data)))

export const agoraThread = createServerFn({ method: 'POST' })
  .validator(v<{ id: number }>())
  .handler(async ({ data }) => guard(async (s) => s.agoraThread(await current(s), data)))

export const agoraReplies = createServerFn({ method: 'POST' })
  .validator(v<{ id: number; sort?: 'top' | 'new'; offset?: number }>())
  .handler(async ({ data }) => guard(async (s) => s.agoraReplies(await current(s), data)))

export const agoraPost = createServerFn({ method: 'POST' })
  .validator(v<{ body: string; parentId?: number | null; topic?: string; website?: string }>())
  .handler(async ({ data }) => guard(async (s) => {
    checkCsrf()
    if (data.website) throw new AppError('spam') // honeypot field, invisible to people
    return s.agoraPost(await signedIn(s), data, facts())
  }))

export const agoraDelete = createServerFn({ method: 'POST' })
  .validator(v<{ id: number }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return s.agoraDelete(await signedIn(s), data) }))

export const agoraLike = createServerFn({ method: 'POST' })
  .validator(v<{ id: number; on: boolean }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return s.agoraLike(await signedIn(s), data) }))

export const agoraBookmark = createServerFn({ method: 'POST' })
  .validator(v<{ id: number; on: boolean }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return s.agoraBookmark(await signedIn(s), data) }))

export const agoraReport = createServerFn({ method: 'POST' })
  .validator(v<{ id: number; reason: string; note?: string }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return s.agoraReport(await signedIn(s), data) }))

export const agoraNotices = createServerFn({ method: 'POST' })
  .handler(async () => guard(async (s) => s.agoraNotices(await signedIn(s))))

export const agoraUnread = createServerFn({ method: 'POST' })
  .handler(async () => guard(async (s) => s.agoraUnread(await current(s))))

export const agoraSeen = createServerFn({ method: 'POST' })
  .handler(async () => guard(async (s) => { checkCsrf(); return s.agoraSeen(await signedIn(s)) }))

export const agoraModQueue = createServerFn({ method: 'POST' })
  .handler(async () => guard(async (s) => s.agoraModQueue(await current(s))))

export const agoraModerate = createServerFn({ method: 'POST' })
  .validator(v<{ id: number; action: 'hide' | 'restore' | 'delete' | 'dismiss' }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return s.agoraModerate(await current(s), data) }))
