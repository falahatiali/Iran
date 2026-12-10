/* The two links a subscriber gets: «confirm» (double opt-in, so nothing is stored for an address until its owner
 * clicks) and «unsubscribe» (one click, no sign-in). Both are stateless: the claim travels in the link, signed with
 * an HMAC of the server's secret, so the database holds no pending addresses and no tokens. */
import { hmac, safeEqual } from '../comments/crypto'
import { isJalaliDay, isOptInKind, isReminderKind, type OptInKind, type ReminderChannel, type ReminderKind } from '../../lib/retention/remind'

export interface ConfirmClaim { use: 'confirm'; kind: OptInKind; email: string; m: number | null; d: number | null; expiresAt: number }
export interface UnsubscribeClaim { use: 'unsubscribe'; kind: ReminderKind; channel: ReminderChannel; address: string }
export type Claim = ConfirmClaim | UnsubscribeClaim

/** a confirm link works for a week */
export const CONFIRM_TTL = 7 * 24 * 3600_000
const MAX_TOKEN = 600

export interface TokenSigner {
  seal(claim: Claim): string
  /** the claim of a well-formed, correctly signed token; null for anything else */
  open(token: unknown): Claim | null
}

/** `secret` is the service's own (AUTH_SECRET or the stored one); the purpose prefix keeps these MACs apart from
 * every other use of it. */
export function tokenSigner(secret: string): TokenSigner {
  const mac = (body: string) => hmac(secret, `retention:${body}`)
  return {
    seal(claim) {
      const body = Buffer.from(JSON.stringify(compact(claim))).toString('base64url')
      return `${body}.${mac(body)}`
    },
    open(token) {
      if (typeof token !== 'string' || token.length > MAX_TOKEN) return null
      const [body, sig, extra] = token.split('.')
      if (!body || !sig || extra !== undefined || !safeEqual(sig, mac(body))) return null
      try { return expand(JSON.parse(Buffer.from(body, 'base64url').toString('utf8'))) } catch { return null }
    },
  }
}

/* short keys keep the links short */
function compact(c: Claim) {
  return c.use === 'confirm'
    ? { u: 'c', k: c.kind, a: c.email, m: c.m, d: c.d, x: c.expiresAt }
    : { u: 'u', k: c.kind, c: c.channel, a: c.address }
}

function expand(o: Record<string, unknown>): Claim | null {
  if (!o || typeof o !== 'object' || !isReminderKind(o.k) || typeof o.a !== 'string' || !o.a) return null
  if (o.u === 'u') return o.c === 'email' || o.c === 'telegram' ? { use: 'unsubscribe', kind: o.k, channel: o.c, address: o.a } : null
  // only the opt-in reminders have a confirm link: «سالگردها» is switched on from the reader's own account
  if (o.u !== 'c' || typeof o.x !== 'number' || !isOptInKind(o.k)) return null
  if (o.k === 'birthday' ? !isJalaliDay(o.m, o.d) : o.m !== null || o.d !== null) return null
  return { use: 'confirm', kind: o.k, email: o.a, m: o.m as number | null, d: o.d as number | null, expiresAt: o.x }
}
