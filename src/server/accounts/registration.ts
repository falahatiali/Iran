/* Register → one verify link → signed in. The emailed-code sign-in in ../comments/service.ts stays as the
 * passwordless way in. No user enumeration: register and resend answer the same whether or not the address
 * has an account; only the mailbox owner learns which case it was. */
import { AppError } from '../comments/errors'
import { hashPassword, verifyPassword } from '../comments/crypto'
import { cleanLine, normalizeEmail } from '../comments/sanitize'
import { alreadyRegisteredEmail, verifyEmail } from '../comments/emailTemplate'
import type { User } from '../comments/storage/types'
import type { RequestFacts } from '../comments/service'
import type { AccountContext } from './context'
import { checkPassword, HOUR, type LinkTokens } from './links'
import { assignUsername } from './usernames'

interface VerifyPayload { ph: string; name: string | null }

export function registration(ctx: AccountContext, links: LinkTokens) {
  const { db, config, now, rl, ipKey, limits: L } = ctx
  const { link, issue, redeem, linkBudget } = links
  return {
    /** Email + password + name. The account works once the emailed link is opened. Same answer for every address. */
    async register(input: { email: unknown; password: unknown; displayName?: unknown }, req: RequestFacts) {
      const email = normalizeEmail(input.email)
      if (!email) throw new AppError('invalid_email')
      const password = checkPassword(input.password, email, L.passwordMin, L.passwordMax)
      const name = cleanLine(input.displayName, L.nameMax) || null
      if (input.displayName != null && input.displayName !== '' && !name) throw new AppError('invalid_name')
      const ip = ipKey(req.ip)
      if (await rl.exceeded(`register:ip:${ip}`, L.registersPerIpHour, HOUR)) throw new AppError('too_many_requests', { retryAfter: 30 * 60 })
      await rl.hit(`register:ip:${ip}`)
      const ph = await hashPassword(password) // always pay the hashing cost, so timing says nothing either
      const existing = await db.users.findByEmail(email)
      if (!(await linkBudget(email, ip))) return { email }
      if (existing?.emailVerifiedAt || existing?.passwordHash) {
        await ctx.sendOrFail(email, alreadyRegisteredEmail({ siteUrl: config.siteUrl }))
        return { email }
      }
      const user = existing ?? (await db.users.createUnverified(email, name, now()))
      // The chosen password waits with the link, not on the account: an unconfirmed address never has a password.
      const token = await issue('verify', user, email, JSON.stringify({ ph, name } satisfies VerifyPayload), L.verifyTtl)
      await ctx.sendOrFail(email, verifyEmail({ siteUrl: config.siteUrl, link: link('/account/verify', token), name, ttl: L.verifyTtl }))
      return { email }
    },

    /** a fresh verify link with the same chosen password; silent for anything else */
    async resendVerification(rawEmail: unknown, req: RequestFacts) {
      const email = normalizeEmail(rawEmail)
      if (!email) throw new AppError('invalid_email')
      const user = await db.users.findByEmail(email)
      const pending = user && !user.emailVerifiedAt ? await db.tokens.latestFor(user.id, 'verify') : null
      if (!user || !pending?.payload || !(await linkBudget(email, ipKey(req.ip)))) return { email }
      const token = await issue('verify', user, email, pending.payload, L.verifyTtl)
      await ctx.sendOrFail(email, verifyEmail({ siteUrl: config.siteUrl, link: link('/account/verify', token), name: user.displayName, ttl: L.verifyTtl }))
      return { email }
    },

    async pendingPasswordMatches(userId: number, password: string) {
      const pending = await db.tokens.latestFor(userId, 'verify')
      if (!pending?.payload || pending.expiresAt <= now()) return false
      try { return await verifyPassword(password, (JSON.parse(pending.payload) as VerifyPayload).ph) } catch { return false }
    },

    /** The verify link: confirms the address, sets the chosen password, signs in on this browser. */
    async verifyEmailLink(raw: unknown, req: RequestFacts) {
      const { row, user } = await redeem('verify', raw)
      const p = JSON.parse(row.payload ?? '{}') as Partial<VerifyPayload>
      const t = now()
      await db.users.markVerified(user.id, t)
      if (!user.passwordHash && p.ph) await db.users.setPasswordHash(user.id, p.ph)
      if (p.name && p.name !== user.displayName) await db.users.updateProfile(user.id, { displayName: p.name })
      return ctx.startSession({ ...user, emailVerifiedAt: t }, 'link', req, true)
    },

    ensureUsername: (u: User) => assignUsername(db.users, u),
  }
}
