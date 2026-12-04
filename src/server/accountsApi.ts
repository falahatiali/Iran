/* HTTP edge of sign-up: register, resend the link, open the link. Every mutation checks CSRF; the rules live in ./accounts. */
import { createServerFn } from '@tanstack/react-start'
import { AppError } from './comments/errors'
import { checkCsrf, facts, guard, setSession, v } from './http'

export const registerAccount = createServerFn({ method: 'POST' })
  .validator(v<{ email: string; password: string; displayName?: string; website?: string }>())
  .handler(async ({ data }) => guard(async (s) => {
    checkCsrf()
    if (data.website) throw new AppError('spam')
    return s.register(data, facts())
  }))

export const resendVerification = createServerFn({ method: 'POST' })
  .validator(v<{ email: string }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return s.resendVerification(data.email, facts()) }))

export const confirmEmail = createServerFn({ method: 'POST' })
  .validator(v<{ token: string }>())
  .handler(async ({ data }) => guard(async (s) => {
    checkCsrf()
    const r = await s.verifyEmailLink(data.token, facts())
    setSession(r.token, r.expiresAt, r.persistent)
    return { me: s.toMe(await s.sessionUser(r.token)) }
  }))
