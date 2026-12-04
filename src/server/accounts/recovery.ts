/* Forgot → reset link → a new password. Always "check your inbox", whether or not the address has an account. */
import { AppError } from '../comments/errors'
import { hashPassword, sha256 } from '../comments/crypto'
import { normalizeEmail } from '../comments/sanitize'
import { passwordChangedEmail, resetEmail } from '../comments/emailTemplate'
import type { RequestFacts } from '../comments/service'
import type { AccountContext } from './context'
import { checkPassword, type LinkTokens } from './links'

export function recovery(ctx: AccountContext, links: LinkTokens) {
  const { db, config, now, rl, ipKey, limits: L } = ctx
  const { link, issue, redeem, linkBudget } = links
  return {
    /** Always "check your inbox". A link goes only to an address that has an account. */
    async forgotPassword(rawEmail: unknown, req: RequestFacts) {
      const email = normalizeEmail(rawEmail)
      if (!email) throw new AppError('invalid_email')
      const user = await db.users.findByEmail(email)
      if (!user || user.blocked || !(await linkBudget(email, ipKey(req.ip)))) return { email }
      const token = await issue('reset', user, email, null, L.resetTtl)
      await ctx.sendOrFail(email, resetEmail({ siteUrl: config.siteUrl, link: link('/account/reset', token), ttl: L.resetTtl }))
      return { email }
    },

    /** The reset link: a new password, every old session ends, and this browser is signed in. */
    async resetPassword(raw: unknown, rawPassword: unknown, req: RequestFacts) {
      if (typeof raw !== 'string') throw new AppError('invalid_token')
      const peek = await db.tokens.findByHash(sha256(raw))
      const password = checkPassword(rawPassword, peek?.email ?? null, L.passwordMin, L.passwordMax) // a weak password must not burn the link
      const { user } = await redeem('reset', raw)
      const t = now()
      await db.users.setPasswordHash(user.id, await hashPassword(password))
      await db.users.markVerified(user.id, t) // the link proved the mailbox
      await db.sessions.deleteForUser(user.id)
      await rl.clear(`pfail:email:${user.email}`)
      await ctx.notify(user.email, passwordChangedEmail({ siteUrl: config.siteUrl }))
      return ctx.startSession(user, 'password', req, true)
    },

  }
}
