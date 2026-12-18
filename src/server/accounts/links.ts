/* Emailed links, shared by every account flow: one live token per purpose, 32 random bytes stored only as
 * their SHA-256, single use (atomic consume), short-lived; plus the password rules and the identity check
 * that sensitive changes ask for. */
import { AppError } from '../comments/errors'
import { randomToken, sha256, verifyPassword } from '../comments/crypto'
import type { EmailTokenKind, User } from '../comments/storage/types'
import type { SessionUser } from '../comments/service'
import type { AccountContext } from './context'

export const HOUR = 3_600_000
/** the few passwords every list starts with; length rules do the rest */
const TOO_COMMON = new Set(['12345678', '123456789', '1234567890', 'password', 'password1', 'qwertyuiop', 'qwerty123', '11111111', '00000000', 'iloveyou', 'iran1234', 'abcd1234', '87654321', '1q2w3e4r', 'asdfghjk'])

export function checkPassword(pw: unknown, email: string | null, min: number, max: number): string {
  if (typeof pw !== 'string' || pw.length < min || pw.length > max || !/\S/.test(pw)) throw new AppError('weak_password', { min })
  const lower = pw.toLowerCase()
  if (TOO_COMMON.has(lower) || /^(.)\1+$/.test(pw) || (email && (lower === email || lower === email.split('@')[0]))) throw new AppError('weak_password', { min })
  return pw
}

export function linkTokens(ctx: AccountContext) {
  const { db, config, now, rl, limits: L } = ctx
  const link = (path: string, token: string) => `${config.siteUrl}${path}?token=${encodeURIComponent(token)}`

  async function issue(kind: EmailTokenKind, user: User, email: string, payload: string | null, ttl: number) {
    const token = randomToken(32)
    const t = now()
    await db.tokens.deleteFor(user.id, kind) // one live link per purpose: the newest mail is the one that works
    await db.tokens.create({ idHash: sha256(token), kind, userId: user.id, email, payload, createdAt: t, expiresAt: t + ttl, consumedAt: null })
    return token
  }

  /** One check for every link: right kind, not expired, used once. A used link says so (a mail scanner may have opened it). */
  async function redeem(kind: EmailTokenKind, raw: unknown) {
    if (typeof raw !== 'string' || !/^[A-Za-z0-9_-]{30,100}$/.test(raw)) throw new AppError('invalid_token')
    const row = await db.tokens.findByHash(sha256(raw))
    if (!row || row.kind !== kind) throw new AppError('invalid_token')
    if (row.consumedAt != null) throw new AppError('token_used')
    if (row.expiresAt <= now()) throw new AppError('expired')
    if (!(await db.tokens.consume(row.idHash, now()))) throw new AppError('token_used')
    const user = await db.users.findById(row.userId)
    if (!user || user.email !== row.email) throw new AppError('invalid_token')
    if (user.blocked) throw new AppError('blocked')
    return { row, user }
  }

  /** shared budget for every "we sent you a link" mail, per address and per network */
  async function linkBudget(email: string, ip: string) {
    if (await rl.exceeded(`link:email:${email}`, L.linkMailsPerEmailHour, HOUR)) return false
    if (await rl.exceeded(`link:ip:${ip}`, L.linkMailsPerIpHour, HOUR)) throw new AppError('too_many_requests', { retryAfter: 30 * 60 })
    await rl.hit(`link:email:${email}`, `link:ip:${ip}`)
    return true
  }

  function needsReauth(user: SessionUser) {
    return !(user.authMethod === 'code' || user.authMethod === 'link' || user.authMethod === 'google' || user.authMethod === 'telegram' || user.authMethod === 'github') || now() - user.sessionCreatedAt >= L.freshLogin
  }

  async function confirmIdentity(user: SessionUser, password: unknown) {
    if (user.hasPassword) {
      const row = await db.users.findById(user.id)
      if (typeof password !== 'string' || !(await verifyPassword(password, row?.passwordHash ?? null))) throw new AppError('current_password_required')
    } else if (needsReauth(user)) throw new AppError('reauth_required')
  }

  return { link, issue, redeem, linkBudget, confirmIdentity }
}
export type LinkTokens = ReturnType<typeof linkTokens>
