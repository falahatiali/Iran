/* HTTP edge of password recovery: forgot → reset link → new password. */
import { createServerFn } from '@tanstack/react-start'
import { AppError } from './comments/errors'
import { checkCsrf, facts, guard, setSession, v } from './http'

export const forgotPassword = createServerFn({ method: 'POST' })
  .validator(v<{ email: string; website?: string }>())
  .handler(async ({ data }) => guard(async (s) => {
    checkCsrf()
    if (data.website) throw new AppError('spam')
    return s.forgotPassword(data.email, facts())
  }))

export const resetPassword = createServerFn({ method: 'POST' })
  .validator(v<{ token: string; password: string }>())
  .handler(async ({ data }) => guard(async (s) => {
    checkCsrf()
    const r = await s.resetPassword(data.token, data.password, facts())
    setSession(r.token, r.expiresAt, r.persistent)
    return { me: s.toMe(await s.sessionUser(r.token)) }
  }))
