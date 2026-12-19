/* Subscribing to «یادآوری تولد» and «امروز در تاریخ ایران». No site account is involved at any step (only
 * «یادآوری سالگردها», further down, belongs to a signed-in reader: it reads the followed list the account keeps):
 * - email: the reader asks, gets a signed confirm link (double opt-in), and only that click stores the address;
 * - Telegram: only from the Mini App, with the user id the edge took from Telegram's signed initData;
 * - every message carries a signed one-click unsubscribe link, which deletes the row.
 * Pure of HTTP: the edge (src/server/retentionApi.ts) checks CSRF and passes the request facts. */
import { AppError } from '../comments/errors'
import { normalizeEmail } from '../comments/sanitize'
import { sha256 } from '../comments/crypto'
import type { SessionUser, RequestFacts } from '../comments/service'
import type { AccountContext } from '../accounts/context'
import type { RetentionStats, Subscription } from '../comments/storage/types'
import { isJalaliDay, isOptInKind, type AnniversaryReminderState, type OptInKind, type ReminderKind, type TelegramReminders } from '../../lib/retention/remind'
import { CONFIRM_TTL, type TokenSigner } from './tokens'
import type { RetentionConfig } from './config'
import { confirmMail } from './messages'
import { needPermission } from '../accounts/staff'

const HOUR = 3_600_000
const DAY = 24 * HOUR
export const RETENTION_LIMITS = { perIpHour: 10, perAddressDay: 3, telegramPerIpHour: 30, accountPerHour: 20 } as const

export interface RetentionContext extends Pick<AccountContext, 'db' | 'config' | 'now' | 'rl' | 'ipKey' | 'sendOrFail'> {
  tokens: TokenSigner
  retention: RetentionConfig
}

export interface ReminderRequest { kind?: unknown; email?: unknown; m?: unknown; d?: unknown }
export interface ConfirmedReminder { kind: OptInKind; m: number | null; d: number | null; unsubscribe: string }

/** kind, and for a birthday its Solar Hijri day; anything else is `invalid_input` */
function wanted(raw: { kind?: unknown; m?: unknown; d?: unknown }): { kind: OptInKind; m: number | null; d: number | null } {
  if (!isOptInKind(raw.kind)) throw new AppError('invalid_input')
  if (raw.kind === 'daily') return { kind: 'daily', m: null, d: null }
  if (!isJalaliDay(raw.m, raw.d)) throw new AppError('invalid_input')
  return { kind: 'birthday', m: raw.m as number, d: raw.d as number }
}

export function retentionSubscriptions(ctx: RetentionContext) {
  const { db, config, now, rl, ipKey, tokens, retention } = ctx
  const R = db.retention

  async function limit(buckets: [bucket: string, max: number, windowMs: number][]) {
    for (const [b, max, w] of buckets) if (await rl.exceeded(b, max, w)) throw new AppError('too_many_requests')
    await rl.hit(...buckets.map(([b]) => b))
  }
  const stopLink = (s: Pick<Subscription, 'kind' | 'channel' | 'address'>) =>
    `${config.siteUrl}/remind/stop?t=${tokens.seal({ use: 'unsubscribe', kind: s.kind, channel: s.channel, address: s.address })}`
  const telegramOn = (telegramUserId: number | null | undefined): string => {
    if (!retention.telegram) throw new AppError('not_found')
    if (!telegramUserId) throw new AppError('unauthorized')
    return String(telegramUserId)
  }

  async function telegramReminders(telegramUserId: number | null | undefined): Promise<TelegramReminders> {
    const address = telegramOn(telegramUserId)
    const [b, d] = await Promise.all([R.find('birthday', 'telegram', address), R.find('daily', 'telegram', address)])
    return { birthday: b && b.month && b.day ? { m: b.month, d: b.day } : null, daily: !!d }
  }

  return {
    reminderChannels: () => ({ email: retention.email, telegram: retention.telegram }),

    /** Step 1 by email: mails a confirm link. The answer is the same whether or not the address is subscribed. */
    async requestReminder(raw: ReminderRequest, req: RequestFacts): Promise<{ sent: true }> {
      if (!retention.email) throw new AppError('not_found')
      const want = wanted(raw)
      const email = normalizeEmail(raw.email)
      if (!email) throw new AppError('invalid_email')
      await limit([[`rt:ip:${ipKey(req.ip)}`, RETENTION_LIMITS.perIpHour, HOUR], [`rt:to:${sha256(email)}`, RETENTION_LIMITS.perAddressDay, DAY]])
      const token = tokens.seal({ use: 'confirm', kind: want.kind, email, m: want.m, d: want.d, expiresAt: now() + CONFIRM_TTL })
      const link = `${config.siteUrl}/remind/confirm?t=${token}`
      await ctx.sendOrFail(email, confirmMail({ siteUrl: config.siteUrl, ...want, link, ttlDays: CONFIRM_TTL / DAY }))
      return { sent: true }
    },

    /** Step 2 by email: the confirm link. Opening it twice is harmless. */
    async confirmReminder(token: unknown): Promise<ConfirmedReminder> {
      if (!retention.email) throw new AppError('not_found')
      const c = tokens.open(token)
      if (!c || c.use !== 'confirm') throw new AppError('invalid_token')
      if (c.expiresAt < now()) throw new AppError('expired')
      const s = await R.upsert({ kind: c.kind, channel: 'email', address: c.email, month: c.m, day: c.d, at: now() })
      return { kind: c.kind, m: c.m, d: c.d, unsubscribe: stopLink(s) }
    },

    /** The one-click link in every message (email or Telegram). Unsubscribing twice is harmless. */
    async stopReminder(token: unknown): Promise<{ kind: ReminderKind; removed: boolean }> {
      const c = tokens.open(token)
      if (!c || c.use !== 'unsubscribe') throw new AppError('invalid_token')
      return { kind: c.kind, removed: await R.remove(c.kind, c.channel, c.address) }
    },

    /** The Mini App's switches. */
    telegramReminders,

    /** Turns one Telegram reminder on (for a birthday, on that day) or off. The Mini App asks Telegram for
     * permission to message the user first; a user who later blocks the bot is dropped on the first failed send. */
    async setTelegramReminder(raw: { kind?: unknown; on?: unknown; m?: unknown; d?: unknown }, telegramUserId: number | null | undefined, req: RequestFacts): Promise<TelegramReminders> {
      const address = telegramOn(telegramUserId)
      await limit([[`rt:tg:${ipKey(req.ip)}`, RETENTION_LIMITS.telegramPerIpHour, HOUR]])
      if (raw.on === false) {
        if (!isOptInKind(raw.kind)) throw new AppError('invalid_input')
        await R.remove(raw.kind, 'telegram', address)
      } else {
        const want = wanted(raw)
        await R.upsert({ kind: want.kind, channel: 'telegram', address, month: want.m, day: want.d, at: now() })
      }
      return telegramReminders(telegramUserId)
    },

    /** «یادآوری سالگردها» on /following: never an error for a reader who is signed out. */
    async anniversaryReminder(user: SessionUser | null): Promise<AnniversaryReminderState> {
      const available = retention.email
      if (!user) return { available, signedIn: false, on: false }
      // an account with no email yet (a Telegram sign-in) has no address to send to: the card says so instead
      if (!user.email) return { available, signedIn: true, on: false, noEmail: true }
      return { available, signedIn: true, on: available && !!(await R.find('anniversary', 'email', user.email)) }
    },

    /** Turns «یادآوری سالگردها» on or off for the signed-in reader's own (verified) address: a message on the day a
     * followed entry's anniversary comes round, read from the followed list the account keeps. No confirm link: the
     * reader is signed in, and the address is the account's. Every message still carries a one-click unsubscribe. */
    async setAnniversaryReminder(user: SessionUser | null, on: unknown): Promise<AnniversaryReminderState> {
      if (!retention.email) throw new AppError('not_found')
      if (!user) throw new AppError('unauthorized')
      if (typeof on !== 'boolean') throw new AppError('invalid_input')
      await limit([[`rt:ann:user:${user.id}`, RETENTION_LIMITS.accountPerHour, HOUR]])
      if (!user.email) throw new AppError('email_required')
      if (on === true) await R.upsert({ kind: 'anniversary', channel: 'email', address: user.email, month: null, day: null, at: now() })
      else await R.remove('anniversary', 'email', user.email)
      return { available: true, signedIn: true, on: on === true }
    },

    /** /admin: counts only, never an address. */
    async retentionStats(user: SessionUser | null): Promise<{ channels: { email: boolean; telegram: boolean; scheduler: boolean }; day: RetentionStats; month: RetentionStats }> {
      needPermission(user, 'analytics.view')
      const t = now()
      const [day, month] = await Promise.all([R.stats(t - DAY), R.stats(t - 30 * DAY)])
      return { channels: { email: retention.email, telegram: retention.telegram, scheduler: retention.scheduler }, day, month }
    },
  }
}
