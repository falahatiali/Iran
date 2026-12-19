/* Signed one-click unsubscribe tokens for email campaigns (HMAC-SHA256, timing-safe verification). */
import { createHmac, timingSafeEqual } from 'node:crypto'
import { normalizeEmail } from '../comments/sanitize'

export interface UnsubscribePayload {
  email: string
  campaignId?: number
  iat: number
}

const b64u = (buf: Buffer | string) => Buffer.from(buf).toString('base64url')

function signPart(secret: string, body: string): string {
  return createHmac('sha256', secret).update(`campaign-unsub:${body}`).digest('base64url')
}

export function createUnsubscribeToken(secret: string, email: string, campaignId?: number, now = Date.now()): string {
  const payload: UnsubscribePayload = {
    email: normalizeEmail(email) ?? email.trim().toLowerCase(),
    ...(campaignId != null ? { campaignId } : {}),
    iat: Math.floor(now / 1000),
  }
  const body = b64u(JSON.stringify(payload))
  const sig = signPart(secret, body)
  return `${body}.${sig}`
}

export function verifyUnsubscribeToken(secret: string, token: string): UnsubscribePayload | null {
  if (!token || typeof token !== 'string') return null
  const parts = token.split('.')
  if (parts.length !== 2) return null
  const [body, sig] = parts
  if (!body || !sig) return null
  const expected = signPart(secret, body)
  const a = Buffer.from(sig)
  const b = Buffer.from(expected)
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null
  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as Partial<UnsubscribePayload>
    if (typeof parsed.email !== 'string' || !parsed.email.includes('@')) return null
    return {
      email: normalizeEmail(parsed.email) ?? parsed.email.trim().toLowerCase(),
      campaignId: typeof parsed.campaignId === 'number' ? parsed.campaignId : undefined,
      iat: typeof parsed.iat === 'number' ? parsed.iat : 0,
    }
  } catch {
    return null
  }
}

export function unsubscribeUrl(siteUrl: string, secret: string, email: string, campaignId?: number, now = Date.now()): string {
  const base = siteUrl.replace(/\/+$/, '')
  const token = createUnsubscribeToken(secret, email, campaignId, now)
  return `${base}/unsubscribe/campaign?token=${encodeURIComponent(token)}`
}
