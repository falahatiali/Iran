/* Sign in with Google: the authorization-code flow with PKCE, done on the server.
 * Pure helpers and two fetches (token endpoint); cookies and sessions live in the routes and the service.
 * We ask for `openid email profile` only. The ID token comes straight from Google's token endpoint over TLS,
 * so, as Google's docs allow, we check its claims (issuer, audience, expiry, nonce, verified email) instead of
 * its signature. Nothing about the Google account is stored except what the site already keeps: the email. */
import { createHash, randomBytes } from 'node:crypto'

export interface GoogleConfig { clientId: string; clientSecret: string; redirectUri: string }

export function readGoogleConfig(env: NodeJS.ProcessEnv, siteUrl: string): GoogleConfig | null {
  const clientId = env.GOOGLE_CLIENT_ID?.trim()
  const clientSecret = env.GOOGLE_CLIENT_SECRET?.trim()
  if (!clientId || !clientSecret) return null
  return { clientId, clientSecret, redirectUri: `${siteUrl.replace(/\/+$/, '')}/account/google/callback` }
}

const b64url = (b: Buffer) => b.toString('base64url')
export const randomUrlToken = (bytes = 32) => b64url(randomBytes(bytes))
export const pkceChallenge = (verifier: string) => b64url(createHash('sha256').update(verifier).digest())

export interface FlowState { state: string; verifier: string; nonce: string; next: string | null }
export const newFlow = (next: string | null): FlowState => ({ state: randomUrlToken(24), verifier: randomUrlToken(48), nonce: randomUrlToken(24), next })

export function authorizeUrl(cfg: GoogleConfig, f: FlowState): string {
  const q = new URLSearchParams({
    client_id: cfg.clientId, redirect_uri: cfg.redirectUri, response_type: 'code', scope: 'openid email profile',
    state: f.state, nonce: f.nonce, code_challenge: pkceChallenge(f.verifier), code_challenge_method: 'S256',
    prompt: 'select_account',
  })
  return `https://accounts.google.com/o/oauth2/v2/auth?${q}`
}

export const encodeFlow = (f: FlowState) => Buffer.from(JSON.stringify(f)).toString('base64url')
export function decodeFlow(raw: string | undefined): FlowState | null {
  if (!raw || raw.length > 1000) return null
  try {
    const o = JSON.parse(Buffer.from(raw, 'base64url').toString('utf8')) as Record<string, unknown>
    const s = (v: unknown) => (typeof v === 'string' && /^[A-Za-z0-9_-]{16,100}$/.test(v) ? v : null)
    const state = s(o.state), verifier = s(o.verifier), nonce = s(o.nonce)
    if (!state || !verifier || !nonce) return null
    return { state, verifier, nonce, next: typeof o.next === 'string' ? o.next : null }
  } catch { return null }
}

export interface GoogleProfile { email: string; name: string | null }
export type ClaimFailure = 'bad-token' | 'issuer' | 'audience' | 'expired' | 'nonce' | 'email-unverified' | 'no-email'

/** Checks the claims of an ID token fetched directly from the token endpoint. */
export function checkIdToken(idToken: unknown, cfg: GoogleConfig, nonce: string, nowSec: number): { ok: true; profile: GoogleProfile } | { ok: false; reason: ClaimFailure } {
  if (typeof idToken !== 'string') return { ok: false, reason: 'bad-token' }
  const parts = idToken.split('.')
  if (parts.length !== 3) return { ok: false, reason: 'bad-token' }
  let c: Record<string, unknown>
  try { c = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8')) } catch { return { ok: false, reason: 'bad-token' } }
  if (!c || typeof c !== 'object') return { ok: false, reason: 'bad-token' }
  if (c.iss !== 'https://accounts.google.com' && c.iss !== 'accounts.google.com') return { ok: false, reason: 'issuer' }
  if (c.aud !== cfg.clientId) return { ok: false, reason: 'audience' }
  if (typeof c.exp !== 'number' || c.exp <= nowSec) return { ok: false, reason: 'expired' }
  if (c.nonce !== nonce) return { ok: false, reason: 'nonce' }
  if (typeof c.email !== 'string' || !c.email) return { ok: false, reason: 'no-email' }
  if (c.email_verified !== true) return { ok: false, reason: 'email-unverified' }
  const name = typeof c.name === 'string' && c.name.trim() ? c.name.trim().slice(0, 80) : null
  return { ok: true, profile: { email: c.email, name } }
}

/** Trades the one-time code for tokens. Returns the raw ID token, or null on any failure (never throws). */
export async function exchangeCode(cfg: GoogleConfig, code: string, verifier: string, fetchImpl: typeof fetch = fetch): Promise<string | null> {
  try {
    const res = await fetchImpl('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ code, client_id: cfg.clientId, client_secret: cfg.clientSecret, redirect_uri: cfg.redirectUri, grant_type: 'authorization_code', code_verifier: verifier }),
      signal: AbortSignal.timeout(10_000),
    })
    if (!res.ok) return null
    const j = (await res.json()) as { id_token?: unknown }
    return typeof j.id_token === 'string' ? j.id_token : null
  } catch { return null }
}
