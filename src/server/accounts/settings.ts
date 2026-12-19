/* The signed-in reader's account: change email (re-verified by a link), sessions, delete. */
import { AppError } from '../comments/errors'
import { normalizeEmail } from '../comments/sanitize'
import { accountDeletedEmail, alreadyRegisteredEmail, emailChangeEmail, emailChangedNotice } from '../comments/emailTemplate'
import type { RequestFacts, SessionUser } from '../comments/service'
import type { AccountContext } from './context'
import type { LinkTokens } from './links'

export function accountSettings(ctx: AccountContext, links: LinkTokens) {
  const { db, config, now, ipKey, limits: L } = ctx
  const { link, issue, redeem, linkBudget, confirmIdentity } = links
  return {
    /** Asks for a link at the new address; nothing changes until it is opened. */
    async requestEmailChange(user: SessionUser | null, rawEmail: unknown, password: unknown, req: RequestFacts) {
      if (!user) throw new AppError('unauthorized')
      const email = normalizeEmail(rawEmail)
      if (!email) throw new AppError('invalid_email')
      if (email === user.email) throw new AppError('same_email')
      await confirmIdentity(user, password)
      const row = (await db.users.findById(user.id))!
      if (!(await linkBudget(email, ipKey(req.ip)))) return { email }
      if (await db.users.findByEmail(email)) {
        await ctx.notify(email, alreadyRegisteredEmail({ siteUrl: config.siteUrl })) // taken: tell that mailbox, not the asker
        return { email }
      }
      const token = await issue('email_change', row, row.email, email, L.emailChangeTtl)
      await ctx.sendOrFail(email, emailChangeEmail({ siteUrl: config.siteUrl, link: link('/account/confirm-email', token), ttl: L.emailChangeTtl, newEmail: email }))
      return { email }
    },

    async confirmEmailChange(raw: unknown) {
      const { row, user } = await redeem('email_change', raw)
      const next = normalizeEmail(row.payload)
      if (!next) throw new AppError('invalid_token')
      if (!(await db.users.setEmail(user.id, next))) throw new AppError('invalid_token')
      await db.users.markVerified(user.id, now())
      await ctx.notify(user.email, emailChangedNotice({ siteUrl: config.siteUrl, newEmail: next }))
      return { email: next }
    },

    async listSessions(user: SessionUser | null) {
      if (!user) throw new AppError('unauthorized')
      const rows = await db.sessions.listForUser(user.id)
      return {
        sessions: rows.filter((s) => s.expiresAt > now()).map((s) => ({
          id: s.idHash.slice(0, 16), current: s.idHash === user.sessionIdHash, createdAt: s.createdAt, lastSeenAt: s.lastSeenAt,
          device: deviceLabel(s.userAgent), method: String(s.authMethod), persistent: s.persistent,
        })),
      }
    },

    async revokeSession(user: SessionUser | null, id: unknown) {
      if (!user) throw new AppError('unauthorized')
      if (id === 'others') { await db.sessions.deleteOthers(user.id, user.sessionIdHash); return {} }
      if (typeof id !== 'string' || !/^[A-Za-z0-9_-]{16}$/.test(id)) throw new AppError('invalid_input')
      const hit = (await db.sessions.listForUser(user.id)).find((s) => s.idHash.slice(0, 16) === id)
      if (!hit) throw new AppError('not_found')
      await db.sessions.delete(hit.idHash)
      return {}
    },

    /** Deletes the account and all it holds. A password, or a sign-in in the last minutes, is the proof. */
    async deleteAccount(user: SessionUser | null, password: unknown, confirm: unknown) {
      if (!user) throw new AppError('unauthorized')
      if (confirm !== 'DELETE' && confirm !== 'حذف') throw new AppError('invalid_input')
      await confirmIdentity(user, password)
      const email = user.email
      await db.users.delete(user.id)
      if (email) await ctx.notify(email, accountDeletedEmail({ siteUrl: config.siteUrl }))
      return {}
    },
  }
}

/** "Chrome on Android" — enough to recognise a session, nothing more is kept or shown */
export function deviceLabel(ua: string | null): string {
  if (!ua) return 'دستگاه ناشناس'
  const browser = /Edg\//.test(ua) ? 'Edge' : /OPR\/|Opera/.test(ua) ? 'Opera' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'مرورگر'
  const os = /iPhone|iPad/.test(ua) ? 'iOS' : /Android/.test(ua) ? 'Android' : /Mac OS X/.test(ua) ? 'macOS' : /Windows/.test(ua) ? 'Windows' : /Linux/.test(ua) ? 'Linux' : ''
  return os ? `${browser} · ${os}` : browser
}
