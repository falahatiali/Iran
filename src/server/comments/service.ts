/* Accounts, one-time codes, sessions, and comments. Pure of HTTP: the server functions in
 * src/server/commentsApi.ts hand it the request facts (ip hash, user agent) and the cookies. */
import { isPlaceholderEmail, placeholderEmail, realEmail } from '../../lib/accountEmail'
import { journeyService, logWindow } from '../journey/service'
import type { Comment, SocialProvider, Storage, User } from './storage/types'
import type { GitHubProfile } from '../github/oauth'
import type { TelegramLoginPayload } from '../telegram/auth'
import type { Mailer } from './mailer'
import { MailUnavailableError } from './mailer'
import type { CommentsConfig } from './config'
import { AppError } from './errors'
import { codeEmail, passwordChangedEmail } from './emailTemplate'
import { rateLimiter } from './rateLimit'
import { hashPassword, hmac, newCode, randomToken, safeEqual, sha256, verifyPassword } from './crypto'
import { cleanAnchor, cleanLine, cleanPath, cleanText, normalizeCode, normalizeEmail } from './sanitize'
import type { AdminComment, CommentStatus, Me, PublicComment } from '../../lib/commentTypes'
import { avatarFor } from '../../lib/accountTypes'
import { linkTokens } from '../accounts/links'
import { registration } from '../accounts/registration'
import { recovery } from '../accounts/recovery'
import { accountSettings } from '../accounts/settings'
import { ownComments } from './ownComments'
import { libraryService } from '../accounts/library'
import { followingService } from '../following/service'
import { socialService } from '../accounts/social'
import { adminUsers } from '../accounts/adminUsers'
import { needPermission, staffResolver, staffService } from '../accounts/staff'
import { isFullAdmin, type Staff } from '../../lib/staff'
import { cityRequests } from '../cities/requests'
import { cityIndex } from '../cities/generated'
import { getCity } from '../../data/cities'

import { birthdayLookups } from '../birthday/lookups'
import { retentionSubscriptions } from '../retention/subscriptions'
import { readRetentionConfig, type RetentionConfig } from '../retention/config'
import { tokenSigner } from '../retention/tokens'
import { assignUsername } from '../accounts/usernames'
import { passportService } from '../passport/service'
import { contributionsService } from '../contributions/service'
import { medalsService } from '../medals/service'
import { createLogger } from '../log'
import { gamesService } from '../games/service'
import { membershipService } from '../membership/service'
import { ganjService } from '../ganj/service'
import { caravanService } from '../home/caravanService'
import { agoraService } from '../agora/service'

const log = createLogger('accounts')

const cityNames = new Map(cityIndex.map((c) => [c.slug, c.name]))

const MIN = 60_000
const HOUR = 60 * MIN
const DAY = 24 * HOUR

export const LIMITS = {
  codeTtl: 10 * MIN,
  resendAfter: 60_000,
  codesPerEmailHour: 5,
  codesPerIpHour: 15,
  codesGlobalHour: 300,
  attemptsPerCode: 5,
  failsPerEmail15m: 10,
  failsPerIpHour: 40,
  passwordFailsPerEmail15m: 5,
  passwordFailsPerIpHour: 20,
  /** A session never ends by itself while it is used: every use pushes this out again (the cookie too). 400 days is
   * the most a browser keeps a cookie, so it is also the longest a reader can stay away and still be signed in. */
  sessionTtl: 400 * DAY,
  /** how often a used session writes its new expiry (and the browser gets a fresh cookie) */
  sessionRenewEvery: HOUR,
  /** how long the reminder send log is kept: the admin page counts the last 30 days, and a day's message is never
   * sent again once that day is over */
  sendLogKeep: 90 * DAY,
  verifyTtl: 48 * HOUR,
  resetTtl: 30 * MIN,
  emailChangeTtl: 24 * HOUR,
  registersPerIpHour: 10,
  linkMailsPerEmailHour: 3,
  linkMailsPerIpHour: 12,
  editsPerUserHour: 30,
  likesPerUserHour: 300,
  followsPerUserDay: 200,
  bioMax: 280,
  freshLogin: 15 * MIN,
  commentsPerUser10m: 6,
  commentsPerUserDay: 40,
  commentsPerIpHour: 20,
  bodyMin: 2,
  bodyMax: 4000,
  quoteMax: 500,
  blockTextMax: 600,
  nameMax: 40,
  passwordMin: 8,
  passwordMax: 200,
} as const

export interface RequestFacts { ip: string; userAgent?: string; deviceId?: string }
export interface SessionUser {
  /** null when the account has no real email (a Telegram sign-in); never the storage placeholder */
  id: number; email: string | null; displayName: string | null; hasPassword: boolean; isAdmin: boolean; blocked: boolean
  authMethod: string; sessionCreatedAt: number; sessionIdHash: string; username: string | null; avatar: string | null
  /** when this session now expires, and whether it was just extended (the edge then sends the browser a fresh cookie) */
  sessionExpiresAt: number; sessionRenewed: boolean
  /** the reader asked that the pages they open are not kept (server/journey) */
  journeyOff: boolean
  /** the reader's place in the panel's team (lib/staff.ts), or null; `isAdmin` is true for the super admin and admins */
  staff: Staff | null
}


/** Constructor injection: the service sees only the Storage interface, a Mailer, config, and a clock. */
/** The key every MAC and keyed hash derives from: AUTH_SECRET, or one generated once and kept in the database (so
 * both blue/green containers, and the retention sender, share it). */
export const serviceSecret = async (db: Storage, config: CommentsConfig) => config.authSecret ?? (await db.secrets.getOrCreate('auth', randomToken(48)))

export async function createService(deps: { storage: Storage; mailer: Mailer; config: CommentsConfig; now?: () => number; retention?: RetentionConfig }) {
  const { storage: db, mailer, config } = deps
  const now = deps.now ?? Date.now
  const rl = rateLimiter(db.rateLimits, now)
  const secret = await serviceSecret(db, config)
  const ipKey = (ip: string) => hmac(secret, `ip:${ip}`).slice(0, 22)
  const codeHash = (id: string, email: string, code: string) => hmac(secret, `code:${id}:${email}:${code}`)
  const staffOf = staffResolver(db, config, now)

  /** Every session is long-lived and sliding; the only ways one ends are signing out, a password reset or change,
   * revoking it in the panel, deleting the account, or a block. */
  async function startSession(user: User, method: 'code' | 'password' | 'link' | 'google' | 'telegram' | 'github', req: RequestFacts) {
    const token = randomToken(32)
    const t = now()
    const ttl = LIMITS.sessionTtl
    const persistent = true
    await db.sessions.create({
      idHash: sha256(token), userId: user.id, authMethod: method, createdAt: t, expiresAt: t + ttl, lastSeenAt: t,
      deviceId: req.deviceId ?? null, userAgent: (req.userAgent ?? '').slice(0, 200) || null, ipHash: ipKey(req.ip), persistent,
    })
    await db.users.recordLogin(user.id, t)
    if (!user.username) await assignUsername(db.users, user)
    return { token, expiresAt: t + ttl, persistent }
  }

  /** Mail that must not fail the request (notices). Errors are logged without the address. */
  async function notify(to: string, mail: { subject: string; text: string; html: string }) {
    if (isPlaceholderEmail(to)) return
    try { await mailer.send({ to, ...mail }) } catch (e) { log.error('notice mail failed', e) }
  }
  /** Mail the request depends on (a link): a failure is the reader's error to see. */
  async function sendOrFail(to: string, mail: { subject: string; text: string; html: string }) {
    if (mailer.name === 'disabled') throw new AppError('mail_unavailable')
    try { await mailer.send({ to, ...mail }) } catch (e) {
      log.error('mail send failed', e)
      throw new AppError(e instanceof MailUnavailableError ? 'mail_unavailable' : 'mail_failed')
    }
  }

  async function usersById(rows: Comment[]): Promise<Map<number, User>> {
    return new Map((await db.users.findByIds([...new Set(rows.map((c) => c.userId))])).map((u) => [u.id, u]))
  }

  function toMe(u: SessionUser | null): Me | null {
    return u && { email: u.email, displayName: u.displayName, hasPassword: u.hasPassword, isAdmin: u.isAdmin, username: u.username, avatar: avatarFor(u.avatar, u.email ?? String(u.id)), staff: u.staff, memberNo: u.id }
  }

  const service = {
    limits: LIMITS,
    ipKey,
    toMe,

    /** Step 1 of the only sign-in a reader needs: an email. Idempotent within the resend window. */
    async requestCode(rawEmail: unknown, req: RequestFacts) {
      const email = normalizeEmail(rawEmail)
      if (!email) throw new AppError('invalid_email')
      if (mailer.name === 'disabled') throw new AppError('mail_unavailable')
      const t = now()
      const last = await db.codes.latestUnconsumed(email)
      if (last && t - last.createdAt < LIMITS.resendAfter) {
        // A reload or a double click: the code already sent is still the right one.
        return { requestId: last.id, email, expiresAt: last.expiresAt, resendAt: last.createdAt + LIMITS.resendAfter, reused: true }
      }
      const ip = ipKey(req.ip)
      if (await rl.exceeded(`code:email:${email}`, LIMITS.codesPerEmailHour, HOUR)) throw new AppError('too_many_requests', { retryAfter: 15 * 60 })
      if (await rl.exceeded(`code:ip:${ip}`, LIMITS.codesPerIpHour, HOUR)) throw new AppError('too_many_requests', { retryAfter: 30 * 60 })
      if (await rl.exceeded('code:global', LIMITS.codesGlobalHour, HOUR)) throw new AppError('too_many_requests', { retryAfter: 10 * 60 })
      const id = randomToken(16)
      const code = newCode()
      await db.codes.create({ id, email, codeHash: codeHash(id, email, code), createdAt: t, expiresAt: t + LIMITS.codeTtl, attempts: 0, consumedAt: null, ipHash: ip })
      await rl.hit(`code:email:${email}`, `code:ip:${ip}`, 'code:global')
      try {
        await mailer.send({ to: email, ...codeEmail({ code, minutes: LIMITS.codeTtl / MIN, siteUrl: config.siteUrl }) })
      } catch (e) {
        await db.codes.delete(id)
        log.error('code mail send failed', e)
        throw new AppError(e instanceof MailUnavailableError ? 'mail_unavailable' : 'mail_failed')
      }
      return { requestId: id, email, expiresAt: t + LIMITS.codeTtl, resendAt: t + LIMITS.resendAfter, reused: false }
    },

    /** Is a pending code request still usable? Lets the code form survive reloads without guessing. */
    async pendingStatus(requestId: unknown) {
      if (typeof requestId !== 'string' || requestId.length > 64) return { valid: false as const }
      const r = await db.codes.findById(requestId)
      if (!r || r.consumedAt != null || r.expiresAt <= now() || r.attempts >= LIMITS.attemptsPerCode) return { valid: false as const }
      return { valid: true as const, expiresAt: r.expiresAt, resendAt: r.createdAt + LIMITS.resendAfter }
    },

    /** Step 2: the code. A right code signs the reader up and in at once. */
    async verifyCode(rawEmail: unknown, rawCode: unknown, req: RequestFacts) {
      const email = normalizeEmail(rawEmail)
      if (!email) throw new AppError('invalid_email')
      const code = normalizeCode(rawCode)
      if (code.length !== 6) throw new AppError('invalid_code', { remaining: -1 })
      const ip = ipKey(req.ip)
      if (await rl.exceeded(`vfail:email:${email}`, LIMITS.failsPerEmail15m, 15 * MIN)) throw new AppError('too_many_attempts')
      if (await rl.exceeded(`vfail:ip:${ip}`, LIMITS.failsPerIpHour, HOUR)) throw new AppError('too_many_attempts')
      const t = now()
      const rows = await db.codes.findUsable(email, t, LIMITS.attemptsPerCode, 5)
      if (!rows.length) {
        const any = await db.codes.anyCreatedSince(email, t - DAY)
        throw new AppError(any ? 'expired' : 'invalid_code', { remaining: 0 })
      }
      let match: string | null = null
      for (const r of rows) if (safeEqual(codeHash(r.id, email, code), r.codeHash)) match = r.id
      if (!match) {
        await db.codes.incrementAttempts(rows.map((r) => r.id))
        await rl.hit(`vfail:email:${email}`, `vfail:ip:${ip}`)
        const remaining = Math.max(0, LIMITS.attemptsPerCode - 1 - Math.min(...rows.map((r) => Number(r.attempts))))
        throw new AppError(remaining ? 'invalid_code' : 'expired', { remaining })
      }
      // Single use, even under a race: only the request that flips consumed_at wins.
      if (!(await db.codes.consume(match, t))) throw new AppError('expired', { remaining: 0 })
      await db.codes.consumeAllFor(email, t)
      await rl.clear(`vfail:email:${email}`)
      const user = await db.users.ensure(email, t)
      if (user.blocked) throw new AppError('blocked')
      // a right code proves the address, also for an account registered but never confirmed
      await db.users.markVerified(user.id, t)
      const session = await startSession(user, 'code', req)
      return { ...session, isNewUser: !user.displayName && !user.passwordHash }
    },

    async loginPassword(rawEmail: unknown, password: unknown, req: RequestFacts) {
      const email = normalizeEmail(rawEmail)
      if (!email || typeof password !== 'string' || password.length > LIMITS.passwordMax) throw new AppError('invalid_credentials')
      const ip = ipKey(req.ip)
      if (await rl.exceeded(`pfail:email:${email}`, LIMITS.passwordFailsPerEmail15m, 15 * MIN)) throw new AppError('too_many_attempts')
      if (await rl.exceeded(`pfail:ip:${ip}`, LIMITS.passwordFailsPerIpHour, HOUR)) throw new AppError('too_many_attempts')
      const user = await db.users.findByEmail(email)
      const ok = await verifyPassword(password, user?.passwordHash ?? null)
      if (!ok || !user) {
        await rl.hit(`pfail:email:${email}`, `pfail:ip:${ip}`)
        // Registered but not confirmed yet: say so only to someone who knows the password they chose.
        if (user && !user.emailVerifiedAt && (await flows.pendingPasswordMatches(user.id, password))) throw new AppError('unverified')
        throw new AppError('invalid_credentials')
      }
      if (user.blocked) throw new AppError('blocked')
      await rl.clear(`pfail:email:${email}`)
      return startSession(user, 'password', req)
    },

    /** Sign in with Google. The caller has already checked Google's signed claims; we only accept a *verified* email.
     * An account with this email (password, code or earlier Google) is simply signed in, so one person keeps one account. */
    async loginWithGoogle(rawEmail: unknown, googleName: string | null, req: RequestFacts) {
      const email = normalizeEmail(rawEmail)
      if (!email) throw new AppError('invalid_email')
      const ip = ipKey(req.ip)
      if (await rl.exceeded(`google:ip:${ip}`, 30, HOUR)) throw new AppError('too_many_attempts')
      await rl.hit(`google:ip:${ip}`)
      const t = now()
      const user = await db.users.ensure(email, t)
      if (user.blocked) throw new AppError('blocked')
      await db.users.markVerified(user.id, t)
      if (!user.displayName && googleName) {
        const n = cleanLine(googleName, LIMITS.nameMax)
        if (n) await db.users.setDisplayName(user.id, n)
      }
      return startSession(user, 'google', req)
    },

    /** Sign in with Telegram Login Widget. The caller has already verified Telegram's HMAC-SHA-256 signature and auth_date. */
    async loginWithTelegram(tg: TelegramLoginPayload, req: RequestFacts) {
      if (!Number.isSafeInteger(tg.id) || tg.id <= 0) throw new AppError('invalid_input')
      const ip = ipKey(req.ip)
      if (await rl.exceeded(`telegram:ip:${ip}`, 30, HOUR)) throw new AppError('too_many_attempts')
      await rl.hit(`telegram:ip:${ip}`)
      const t = now()
      const providerUserId = String(tg.id)
      const fullName = cleanLine([tg.firstName, tg.lastName].filter(Boolean).join(' ') || tg.username || '', LIMITS.nameMax)
      const existing = await db.social.findByProvider('telegram', providerUserId)
      let user: User | null = existing ? await db.users.findById(existing.userId) : null
      if (!user) {
        user = await db.users.ensure(placeholderEmail('telegram', providerUserId), t)
      }
      if (user.blocked) throw new AppError('blocked')
      await db.users.markVerified(user.id, t)
      if (!user.displayName && fullName) await db.users.setDisplayName(user.id, fullName)
      await db.social.link({
        provider: 'telegram',
        providerUserId,
        userId: user.id,
        username: tg.username,
        displayName: fullName || null,
        avatarUrl: tg.photoUrl,
        createdAt: existing?.createdAt ?? t,
      })
      return startSession(user, 'telegram', req)
    },

    /** Link a verified Telegram account to the currently signed-in reader. */
    async linkTelegram(user: SessionUser | null, tg: TelegramLoginPayload) {
      if (!user) throw new AppError('unauthorized')
      if (user.blocked) throw new AppError('blocked')
      if (!Number.isSafeInteger(tg.id) || tg.id <= 0) throw new AppError('invalid_input')
      const providerUserId = String(tg.id)
      const existing = await db.social.findByProvider('telegram', providerUserId)
      if (existing && existing.userId !== user.id) throw new AppError('already_linked')
      const fullName = cleanLine([tg.firstName, tg.lastName].filter(Boolean).join(' ') || tg.username || '', LIMITS.nameMax)
      await db.social.link({
        provider: 'telegram',
        providerUserId,
        userId: user.id,
        username: tg.username,
        displayName: fullName || null,
        avatarUrl: tg.photoUrl,
        createdAt: existing?.createdAt ?? now(),
      })
      return {}
    },

    /** Sign in with GitHub OAuth. The caller has already traded the code and fetched a verified GitHub email. */
    async loginWithGitHub(gh: GitHubProfile, req: RequestFacts) {
      const email = normalizeEmail(gh.email)
      if (!email) throw new AppError('invalid_email')
      if (!gh.id || !/^\d{1,20}$/.test(gh.id)) throw new AppError('invalid_input')
      const ip = ipKey(req.ip)
      if (await rl.exceeded(`github:ip:${ip}`, 30, HOUR)) throw new AppError('too_many_attempts')
      await rl.hit(`github:ip:${ip}`)
      const t = now()
      const displayName = cleanLine(gh.name || gh.username || '', LIMITS.nameMax)
      const existing = await db.social.findByProvider('github', gh.id)
      let user: User | null = existing ? await db.users.findById(existing.userId) : null
      if (!user) user = await db.users.ensure(email, t)
      if (user.blocked) throw new AppError('blocked')
      await db.users.markVerified(user.id, t)
      if (!user.displayName && displayName) await db.users.setDisplayName(user.id, displayName)
      await db.social.link({
        provider: 'github',
        providerUserId: gh.id,
        userId: user.id,
        username: gh.username,
        displayName: displayName || null,
        avatarUrl: gh.avatarUrl,
        createdAt: existing?.createdAt ?? t,
      })
      return startSession(user, 'github', req)
    },

    /** Link a verified GitHub account to the currently signed-in reader. */
    async linkGitHub(user: SessionUser | null, gh: GitHubProfile) {
      if (!user) throw new AppError('unauthorized')
      if (user.blocked) throw new AppError('blocked')
      if (!gh.id || !/^\d{1,20}$/.test(gh.id)) throw new AppError('invalid_input')
      const existing = await db.social.findByProvider('github', gh.id)
      if (existing && existing.userId !== user.id) throw new AppError('already_linked')
      const displayName = cleanLine(gh.name || gh.username || '', LIMITS.nameMax)
      await db.social.link({
        provider: 'github',
        providerUserId: gh.id,
        userId: user.id,
        username: gh.username,
        displayName: displayName || null,
        avatarUrl: gh.avatarUrl,
        createdAt: existing?.createdAt ?? now(),
      })
      return {}
    },

    async listSocialAccounts(user: SessionUser | null) {
      if (!user) throw new AppError('unauthorized')
      const rows = await db.social.listForUser(user.id)
      return {
        accounts: rows.map((r) => ({
          provider: r.provider,
          username: r.username,
          displayName: r.displayName,
          createdAt: r.createdAt,
        })),
      }
    },

    async unlinkSocialAccount(user: SessionUser | null, rawProvider: unknown) {
      if (!user) throw new AppError('unauthorized')
      if (rawProvider !== 'telegram' && rawProvider !== 'github') throw new AppError('invalid_input')
      const provider: SocialProvider = rawProvider
      const linked = await db.social.listForUser(user.id)
      const target = linked.find((x) => x.provider === provider)
      if (!target) throw new AppError('not_found')
      // with no email there is no other way in (a password signs in with an email), so the last provider stays
      const remainingSocial = linked.filter((x) => x.provider !== provider).length
      if (!user.email && remainingSocial === 0) {
        throw new AppError('cannot_unlink_last')
      }
      await db.social.unlink(user.id, provider)
      return {}
    },

    async sessionUser(token: string | undefined): Promise<SessionUser | null> {
      if (!token || token.length > 100) return null
      const t = now()
      const sess = await db.sessions.findByIdHash(sha256(token))
      if (!sess || sess.expiresAt <= t) return null
      const u = await db.users.findById(sess.userId)
      if (!u) return null
      // Sliding expiry, written at most hourly; an older short ("remember me" off) session becomes a long one here.
      const renewed = t - sess.lastSeenAt > LIMITS.sessionRenewEvery || !sess.persistent
      const expiresAt = renewed ? t + LIMITS.sessionTtl : sess.expiresAt
      if (renewed) await db.sessions.touch(sess.idHash, t, expiresAt)
      const username = u.username ?? (await assignUsername(db.users, u))
      const staff = await staffOf(u)
      return {
        id: u.id, email: realEmail(u.email), displayName: u.displayName, hasPassword: !!u.passwordHash,
        isAdmin: isFullAdmin(staff), staff, blocked: u.blocked, authMethod: sess.authMethod, sessionCreatedAt: sess.createdAt,
        sessionIdHash: sess.idHash, username, avatar: u.avatar, sessionExpiresAt: expiresAt, sessionRenewed: renewed, journeyOff: u.journeyOff,
      }
    },

    async logout(token: string | undefined) {
      if (token) await db.sessions.delete(sha256(token))
    },

    async setPassword(user: SessionUser, newPassword: unknown, currentPassword: unknown) {
      if (typeof newPassword !== 'string' || newPassword.length < LIMITS.passwordMin || newPassword.length > LIMITS.passwordMax || !/\S/.test(newPassword))
        throw new AppError('weak_password', { min: LIMITS.passwordMin })
      const fresh = (user.authMethod === 'code' || user.authMethod === 'google' || user.authMethod === 'telegram' || user.authMethod === 'github') && now() - user.sessionCreatedAt < LIMITS.freshLogin
      if (user.hasPassword && !fresh) {
        const row = await db.users.findById(user.id)
        if (typeof currentPassword !== 'string' || !(await verifyPassword(currentPassword, row?.passwordHash ?? null)))
          throw new AppError('current_password_required')
      }
      await db.users.setPasswordHash(user.id, await hashPassword(newPassword))
      if (user.hasPassword) {
        // a changed password ends every other session, and the owner hears about it
        await db.sessions.deleteOthers(user.id, user.sessionIdHash)
        if (user.email) await notify(user.email, passwordChangedEmail({ siteUrl: config.siteUrl }))
      }
    },

    async setDisplayName(user: SessionUser, name: unknown) {
      const n = cleanLine(name, LIMITS.nameMax)
      await db.users.setDisplayName(user.id, n || null)
      return n || null
    },

    /* ---------------- comments ---------------- */

    async createComment(user: SessionUser, input: { path: unknown; anchor?: unknown; quote?: unknown; blockText?: unknown; parentId?: unknown; body: unknown; locale?: unknown; displayName?: unknown }, req: RequestFacts) {
      if (user.blocked) throw new AppError('blocked')
      const path = cleanPath(input.path)
      const anchor = cleanAnchor(input.anchor)
      if (path === null || anchor === null) throw new AppError('invalid_input')
      const body = cleanText(input.body, LIMITS.bodyMax + 1)
      if (body.length < LIMITS.bodyMin) throw new AppError('too_short', { min: LIMITS.bodyMin })
      if (body.length > LIMITS.bodyMax) throw new AppError('too_long', { max: LIMITS.bodyMax })
      if ((body.match(/https?:\/\//gi) ?? []).length > 3) throw new AppError('spam')
      const locale = input.locale === 'en' ? 'en' : 'fa'
      let quote = cleanLine(input.quote, LIMITS.quoteMax) || null
      let blockText = cleanLine(input.blockText, LIMITS.blockTextMax) || null
      let parentId: number | null = null
      let finalAnchor = anchor
      if (input.parentId != null) {
        const pid = Number(input.parentId)
        if (!Number.isInteger(pid) || pid <= 0) throw new AppError('invalid_input')
        const parent = await db.comments.findById(pid)
        if (!parent || parent.pagePath !== path || (parent.status !== 'approved' && parent.userId !== user.id && !user.isAdmin)) throw new AppError('not_found')
        // One level of threading, like a review thread: replies to replies join the root.
        parentId = parent.parentId ?? parent.id
        finalAnchor = parent.anchor
        quote = null
        blockText = null
      }
      const ip = ipKey(req.ip)
      if (!user.isAdmin) {
        if (await rl.exceeded(`cmt:user:${user.id}`, LIMITS.commentsPerUser10m, 10 * MIN)) throw new AppError('too_many_requests', { retryAfter: 600 })
        if (await rl.exceeded(`cmtday:user:${user.id}`, LIMITS.commentsPerUserDay, DAY)) throw new AppError('too_many_requests', { retryAfter: 3600 })
        if (await rl.exceeded(`cmt:ip:${ip}`, LIMITS.commentsPerIpHour, HOUR)) throw new AppError('too_many_requests', { retryAfter: 1800 })
        if (await db.comments.existsSince(user.id, body, now() - HOUR)) throw new AppError('duplicate')
      }
      if (input.displayName !== undefined) await service.setDisplayName(user, input.displayName)
      const status: CommentStatus = user.isAdmin ? 'approved' : 'pending'
      const t = now()
      const id = await db.comments.create({
        pagePath: path, anchor: finalAnchor, quote, blockText, parentId, userId: user.id, body, status, isAdmin: user.isAdmin, locale,
        createdAt: t, moderatedAt: user.isAdmin ? t : null, moderatedBy: user.isAdmin ? user.id : null, ipHash: ip,
      })
      if (!user.isAdmin) await rl.hit(`cmt:user:${user.id}`, `cmtday:user:${user.id}`, `cmt:ip:${ip}`)
      return { id, status }
    },

    /** Approved comments for a page, plus the viewer's own still-pending ones. */
    async listForPage(rawPath: unknown, viewer: SessionUser | null): Promise<PublicComment[]> {
      const path = cleanPath(rawPath)
      if (path === null) throw new AppError('invalid_input')
      const all = await db.comments.listVisible(path, viewer?.id ?? null, 2000)
      // a removed comment stays only as the head of a thread that still has replies
      const hasReplies = new Set(all.flatMap((c) => (c.parentId != null && !c.deletedAt ? [c.parentId] : [])))
      const rows = all.filter((c) => !c.deletedAt || hasReplies.has(c.id))
      const authors = await usersById(rows)
      const ids = rows.map((c) => c.id)
      const likes = await db.likes.counts(ids)
      const liked = viewer ? await db.likes.likedBy(viewer.id, ids) : new Set<number>()
      return rows.map((c) => {
        const a = authors.get(c.userId)
        const deleted = !!c.deletedAt
        return {
          id: c.id, anchor: c.anchor, quote: deleted ? null : c.quote, blockText: c.blockText, parentId: c.parentId, body: deleted ? '' : c.body, status: c.status,
          isAdmin: c.isAdmin, authorName: deleted ? null : a?.displayName ?? null, createdAt: c.createdAt, mine: viewer?.id === c.userId,
          authorUsername: !deleted && a?.profilePublic && a.username ? a.username : null, authorAvatar: avatarFor(a?.avatar, a?.email ?? String(c.userId)),
          editedAt: c.editedAt, deleted, likes: likes.get(c.id) ?? 0, liked: liked.has(c.id),
        }
      })
    },

    /* ---------------- moderation ---------------- */


    /** the moderation queue's gate: comments, replies as the site, and blocking readers */
    requireAdmin(user: SessionUser | null): SessionUser {
      return needPermission(user, 'moderation.manage')
    },

    async adminList(user: SessionUser | null, q: { status?: unknown; path?: unknown; limit?: unknown; offset?: unknown }) {
      service.requireAdmin(user)
      const status = q.status === 'approved' || q.status === 'rejected' || q.status === 'all' ? q.status : 'pending'
      const path = q.path ? cleanPath(q.path) : null
      const limit = Math.min(100, Math.max(1, Number(q.limit) || 50))
      const offset = Math.max(0, Number(q.offset) || 0)
      const rows = await db.comments.query({ status: status === 'all' ? undefined : status, pagePath: path ?? undefined, order: status === 'pending' ? 'asc' : 'desc', limit, offset })
      const authors = await usersById(rows)
      const parents = new Map((await db.comments.findByIds([...new Set(rows.flatMap((c) => (c.parentId != null ? [c.parentId] : [])))])).map((p) => [p.id, p]))
      const items: AdminComment[] = rows.map((c) => {
        const a = authors.get(c.userId)
        return {
          id: c.id, path: c.pagePath, anchor: c.anchor, quote: c.quote, blockText: c.blockText,
          parentId: c.parentId, parentBody: c.parentId != null ? parents.get(c.parentId)?.body ?? null : null, body: c.body, status: c.status,
          isAdmin: c.isAdmin, locale: c.locale, createdAt: c.createdAt, moderatedAt: c.moderatedAt,
          authorEmail: a?.email ?? '', authorName: a?.displayName ?? null, authorBlocked: !!a?.blocked, userId: c.userId, editedAt: c.editedAt,
        }
      })
      return { items, counts: await db.comments.countByStatus(), pages: await db.comments.pages(300) }
    },

    async moderate(user: SessionUser | null, rawId: unknown, action: unknown) {
      const admin = service.requireAdmin(user)
      const id = Number(rawId)
      if (!Number.isInteger(id) || id <= 0) throw new AppError('invalid_input')
      if (action === 'delete') {
        if (!(await db.comments.delete(id))) throw new AppError('not_found')
        return { id, status: 'deleted' as const }
      }
      const status = action === 'approve' ? 'approved' : action === 'reject' ? 'rejected' : action === 'pending' ? 'pending' : null
      if (!status) throw new AppError('invalid_input')
      if (!(await db.comments.setStatus(id, status, now(), admin.id))) throw new AppError('not_found')
      return { id, status }
    },

    async adminReply(user: SessionUser | null, rawId: unknown, body: unknown, req: RequestFacts) {
      const admin = service.requireAdmin(user)
      const pid = Number(rawId)
      const parent = Number.isInteger(pid) && pid > 0 ? await db.comments.findById(pid) : null
      if (!parent) throw new AppError('not_found')
      // Answering a reader is also approving what they said.
      if (parent.status === 'pending') await service.moderate(admin, pid, 'approve')
      return service.createComment(admin, { path: parent.pagePath, parentId: pid, body }, req)
    },

    async setBlocked(user: SessionUser | null, rawUserId: unknown, blocked: boolean) {
      const me = service.requireAdmin(user)
      const id = Number(rawUserId)
      if (!Number.isInteger(id) || id <= 0) throw new AppError('invalid_input')
      // the super admin is never blocked, and only the super admin blocks an admin
      const target = await db.users.findById(id)
      const targetStaff = target ? await staffOf(target) : null
      if (target && (targetStaff?.role === 'super_admin' || (isFullAdmin(targetStaff) && me.staff?.role !== 'super_admin') || target.id === me.id)) throw new AppError('forbidden')
      await db.users.setBlocked(id, blocked)
      if (blocked) await db.sessions.deleteForUser(id)
    },

    async housekeeping() {
      const t = now()
      await rl.prune()
      await db.codes.deleteExpiredBefore(t - DAY)
      await db.sessions.deleteExpired(t)
      await db.tokens.deleteExpiredBefore(t - DAY)
      await db.aiCache.pruneBefore(t)
      await db.retention.pruneSendsBefore(t - LIMITS.sendLogKeep)
      // raw log rows older than their window: summed per day, then forgotten (guests sooner than members)
      const window = logWindow(t)
      await db.journey.prune(window)
      await db.audience.prune(window)
      await db.maintain()
    },
  }

  const ctx = { db, mailer, config, now, rl, ipKey, startSession, notify, sendOrFail, limits: LIMITS }
  const cityName = (slug: string) => getCity(slug)?.name ?? cityNames.get(slug) ?? null
  const cities = cityRequests(db, { cityName })
  const links = linkTokens(ctx)
  const flows = registration(ctx, links)
  // each feature adds its methods to the one service (Object.assign is typed for up to three sources at a time)
  const accounts = Object.assign(service, flows, recovery(ctx, links), accountSettings(ctx, links))
  const retention = retentionSubscriptions({ ...ctx, tokens: tokenSigner(secret), retention: deps.retention ?? readRetentionConfig(process.env, config.mail.transport) })
  return Object.assign(accounts, ownComments(ctx), Object.assign(libraryService(ctx), followingService(ctx)), Object.assign(socialService(ctx), Object.assign(adminUsers(ctx), staffService(ctx)), Object.assign(birthdayLookups(ctx), cities, Object.assign(retention, passportService(ctx), Object.assign(gamesService(ctx), caravanService(ctx), medalsService(ctx), Object.assign(contributionsService(ctx), agoraService(ctx), Object.assign(ganjService(ctx), journeyService(ctx), membershipService(ctx))))))))
}
export type CommentsService = Awaited<ReturnType<typeof createService>>
