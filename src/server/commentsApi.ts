/* HTTP edge of the comments system: cookies, CSRF, client IP, and error shaping.
 * All rules live in ./comments/service.ts. */
import type { GateState } from '../lib/gates'
import { createServerFn } from '@tanstack/react-start'
import { AppError } from './comments/errors'
import { checkCsrf, clearSession, config, current, ensureCsrf, facts, guard, obj, sessionToken, setSession, signedIn, v } from './http'
import { readGoogleConfig } from './google/oauth'
import { readGitHubConfig } from './github/oauth'
import { readTelegramLoginConfig } from './telegram/auth'
import type { AdminComment, Me, PublicComment } from '../lib/commentTypes'

export const getMe = createServerFn({ method: 'POST' }).handler(async () =>
  guard(async (s): Promise<{ me: Me | null; csrf: string; canSignIn: boolean; google: boolean; github: boolean; telegramBot: string | null; gates: GateState }> => {
    const csrf = ensureCsrf()
    const google = readGoogleConfig(process.env, config.siteUrl)
    const github = readGitHubConfig(process.env, config.siteUrl)
    const telegram = readTelegramLoginConfig(process.env)
    return { me: s.toMe(await current(s)), csrf, canSignIn: config.mail.transport !== 'disabled', google: !!google, github: !!github, telegramBot: telegram?.botUsername ?? null, gates: await s.gateStates() }
  }))

export const requestLoginCode = createServerFn({ method: 'POST' })
  .validator((d: { email: string; website?: string }) => obj<{ email: string; website?: string }>(d))
  .handler(async ({ data }) => guard(async (s) => {
    checkCsrf()
    if (data.website) throw new AppError('spam') // honeypot field, invisible to people
    return s.requestCode(data.email, facts())
  }))

export const getPendingStatus = createServerFn({ method: 'POST' })
  .validator((d: { requestId: string }) => obj<{ requestId: string }>(d))
  .handler(async ({ data }) => guard((s) => s.pendingStatus(data.requestId)))

export const verifyLoginCode = createServerFn({ method: 'POST' })
  .validator((d: { email: string; code: string }) => obj<{ email: string; code: string }>(d))
  .handler(async ({ data }) => guard(async (s) => {
    checkCsrf()
    const r = await s.verifyCode(data.email, data.code, facts())
    setSession(r.token, r.expiresAt)
    return { me: s.toMe(await s.sessionUser(r.token)), isNewUser: r.isNewUser }
  }))

export const loginWithPassword = createServerFn({ method: 'POST' })
  .validator((d: { email: string; password: string }) => obj<{ email: string; password: string }>(d))
  .handler(async ({ data }) => guard(async (s) => {
    checkCsrf()
    const r = await s.loginPassword(data.email, data.password, facts())
    setSession(r.token, r.expiresAt)
    return { me: s.toMe(await s.sessionUser(r.token)) }
  }))

export const logout = createServerFn({ method: 'POST' }).handler(async () => guard(async (s) => {
  checkCsrf()
  await s.logout(sessionToken())
  clearSession()
  return {}
}))

export const setAccountPassword = createServerFn({ method: 'POST' })
  .validator((d: { password: string; current?: string }) => obj<{ password: string; current?: string }>(d))
  .handler(async ({ data }) => guard(async (s) => {
    checkCsrf()
    const u = await current(s)
    if (!u) throw new AppError('unauthorized')
    await s.setPassword(u, data.password, data.current)
    return {}
  }))

export const setAccountName = createServerFn({ method: 'POST' })
  .validator((d: { name: string }) => obj<{ name: string }>(d))
  .handler(async ({ data }) => guard(async (s) => {
    checkCsrf()
    const u = await current(s)
    if (!u) throw new AppError('unauthorized')
    return { displayName: await s.setDisplayName(u, data.name) }
  }))

export const listPageComments = createServerFn({ method: 'POST' })
  .validator((d: { path: string }) => obj<{ path: string }>(d))
  .handler(async ({ data }) => guard(async (s): Promise<{ comments: PublicComment[] }> => ({ comments: await s.listForPage(data.path, await current(s)) })))

export interface NewCommentInput { path: string; anchor?: string; quote?: string; blockText?: string; parentId?: number | null; body: string; locale?: string; displayName?: string; website?: string }

export const postComment = createServerFn({ method: 'POST' })
  .validator((d: NewCommentInput) => obj<NewCommentInput>(d))
  .handler(async ({ data }) => guard(async (s) => {
    checkCsrf()
    if (data.website) throw new AppError('spam')
    const u = await current(s)
    if (!u) throw new AppError('unauthorized')
    return s.createComment(u, data, facts())
  }))

export const editComment = createServerFn({ method: 'POST' })
  .validator((d: { id: number; body: string }) => obj<{ id: number; body: string }>(d))
  .handler(async ({ data }) => guard(async (s) => {
    checkCsrf()
    return s.editComment(await current(s), data.id, data.body)
  }))

export const deleteMyComment = createServerFn({ method: 'POST' })
  .validator((d: { id: number }) => obj<{ id: number }>(d))
  .handler(async ({ data }) => guard(async (s) => {
    checkCsrf()
    return s.deleteOwnComment(await current(s), data.id)
  }))

export const likeComment = createServerFn({ method: 'POST' })
  .validator((d: { id: number }) => obj<{ id: number }>(d))
  .handler(async ({ data }) => guard(async (s) => {
    checkCsrf()
    return s.toggleLike(await current(s), data.id)
  }))

export const adminListComments = createServerFn({ method: 'POST' })
  .validator((d: { status?: string; path?: string; offset?: number }) => obj<{ status?: string; path?: string; offset?: number }>(d))
  .handler(async ({ data }) => guard(async (s): Promise<{ items: AdminComment[]; counts: Record<'pending' | 'approved' | 'rejected', number>; pages: { path: string; total: number; pending: number }[] }> =>
    s.adminList(await current(s), data)))

export const adminModerate = createServerFn({ method: 'POST' })
  .validator((d: { id: number; action: string }) => obj<{ id: number; action: string }>(d))
  .handler(async ({ data }) => guard(async (s) => {
    checkCsrf()
    return s.moderate(await current(s), data.id, data.action)
  }))

export const adminReply = createServerFn({ method: 'POST' })
  .validator((d: { id: number; body: string }) => obj<{ id: number; body: string }>(d))
  .handler(async ({ data }) => guard(async (s) => {
    checkCsrf()
    return s.adminReply(await current(s), data.id, data.body, facts())
  }))

export const adminBlockUser = createServerFn({ method: 'POST' })
  .validator((d: { userId: number; blocked: boolean }) => obj<{ userId: number; blocked: boolean }>(d))
  .handler(async ({ data }) => guard(async (s) => {
    checkCsrf()
    await s.setBlocked(await current(s), data.userId, !!data.blocked)
    return {}
  }))

/** the signed-in reader's own comments, for the panel */
export const getMyComments = createServerFn({ method: 'POST' })
  .validator(v<{ offset?: number; status?: string }>())
  .handler(async ({ data }) => guard(async (s) => s.myComments(await signedIn(s), data)))
