/* «پیشنهاد اصلاح»: a signed-in reader proposes a correction to a page of the site; an admin accepts or rejects it; the
 * reader is told by mail at each step (when a mail transport is set up, else nothing is sent) and an accepted proposal
 * counts toward «نشان بیهقی». Accepting records the decision only: the site's texts live in code, so the change itself
 * is made by a person and reviewed like any other. */
import { AppError } from '../comments/errors'
import type { SessionUser } from '../comments/service'
import type { AccountContext } from '../accounts/context'
import type { Contribution, ContributionStatus } from '../comments/storage/types'
import { cleanProposal, LIMITS, tidy } from '../../lib/contributions/rules'
import { adminMail, decidedMail, receivedMail } from './mails'

const DAY = 86_400_000
const LIST_MAX = 100

/** one proposal as the browser gets it; the reader's own never carry anyone else's data */
export interface ContributionWire {
  id: number; page: string; kind: string; quote: string; proposal: string; source: string
  status: ContributionStatus; adminNote: string; createdAt: number; decidedAt: number | null
}
export interface AdminContributionWire extends ContributionWire { author: string }

const wire = (c: Contribution): ContributionWire => ({
  id: c.id, page: c.page, kind: c.kind, quote: c.quote, proposal: c.proposal, source: c.source,
  status: c.status, adminNote: c.adminNote, createdAt: c.createdAt, decidedAt: c.decidedAt,
})

export function contributionsService(ctx: Pick<AccountContext, 'db' | 'now' | 'mailer' | 'config' | 'notify'>) {
  const { db, now, mailer, config, notify } = ctx
  const mailOn = () => mailer.name !== 'disabled'
  const requireAdmin = (u: SessionUser | null): SessionUser => {
    if (!u) throw new AppError('unauthorized')
    if (!u.isAdmin) throw new AppError('forbidden')
    return u
  }

  return {
    /** Stores a proposal and sends the receipt (and a heads-up to the admins). */
    async submitContribution(user: SessionUser | null, raw: unknown): Promise<{ contribution: ContributionWire }> {
      if (!user) throw new AppError('unauthorized')
      if (user.blocked) throw new AppError('blocked')
      const checked = cleanProposal(raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {})
      if (!checked.ok) throw new AppError(checked.error)
      const t = now()
      if ((await db.contributions.countPending(user.id)) >= LIMITS.pending || (await db.contributions.countSince(user.id, t - DAY)) >= LIMITS.perDay) {
        throw new AppError('too_many_requests')
      }
      const saved = await db.contributions.add({ userId: user.id, ...checked.value, createdAt: t })
      if (mailOn()) {
        const siteUrl = config.siteUrl
        void notify(user.email, receivedMail(siteUrl, saved))
        for (const to of config.adminEmails) void notify(to, adminMail(siteUrl, saved))
      }
      return { contribution: wire(saved) }
    },

    /** The reader's own proposals, newest first. */
    async myContributions(user: SessionUser | null): Promise<{ contributions: ContributionWire[]; accepted: number }> {
      if (!user) throw new AppError('unauthorized')
      const [list, accepted] = await Promise.all([db.contributions.listByUser(user.id, LIST_MAX), db.contributions.countAccepted(user.id)])
      return { contributions: list.map(wire), accepted }
    },

    /** Admin: proposals with who wrote them (display name, else the part of the email before the @). */
    async adminContributions(user: SessionUser | null, status?: unknown): Promise<{ contributions: AdminContributionWire[]; pending: number }> {
      requireAdmin(user)
      const only = status === 'pending' || status === 'accepted' || status === 'rejected' ? status : undefined
      const [list, pending] = await Promise.all([db.contributions.list({ status: only, limit: LIST_MAX }), db.contributions.list({ status: 'pending', limit: 1000 })])
      const people = new Map((await db.users.findByIds([...new Set(list.map((c) => c.userId))])).map((u) => [u.id, u]))
      return {
        pending: pending.length,
        contributions: list.map((c) => {
          const u = people.get(c.userId)
          return { ...wire(c), author: u?.displayName || u?.email.split('@')[0] || '—' }
        }),
      }
    },

    /** Admin: accepts or rejects a pending proposal, once. The reader is told by mail. */
    async decideContribution(user: SessionUser | null, input: unknown): Promise<{ contribution: ContributionWire }> {
      requireAdmin(user)
      const i = input && typeof input === 'object' ? (input as Record<string, unknown>) : {}
      const decision = i.decision === 'accepted' || i.decision === 'rejected' ? i.decision : null
      if (!decision || typeof i.id !== 'number' || !Number.isInteger(i.id)) throw new AppError('invalid_input')
      const note = tidy(i.note)
      if (note.length > LIMITS.adminNoteMax) throw new AppError('too_long')
      const done = await db.contributions.decide(i.id, { status: decision, adminNote: note, at: now() })
      if (!done) throw new AppError((await db.contributions.get(i.id)) ? 'duplicate' : 'not_found')
      const author = mailOn() ? await db.users.findById(done.userId) : null
      if (author) void notify(author.email, decidedMail(config.siteUrl, done))
      return { contribution: wire(done) }
    },
  }
}
