/* Sign in with GitHub: standard Authorization Code Flow done on the server.
 * Pure helpers and GitHub API fetches; cookies and sessions live in ./routes and ../comments/service.
 * We ask for `read:user user:email` only, and require a verified email address. */
import { randomBytes } from 'node:crypto'

export interface GitHubConfig {
  clientId: string
  clientSecret: string
  redirectUri: string
}

export function readGitHubConfig(env: NodeJS.ProcessEnv, siteUrl: string): GitHubConfig | null {
  const clientId = env.GITHUB_CLIENT_ID?.trim()
  const clientSecret = env.GITHUB_CLIENT_SECRET?.trim()
  if (!clientId || !clientSecret) return null
  return { clientId, clientSecret, redirectUri: `${siteUrl.replace(/\/+$/, '')}/account/github/callback` }
}

const randomUrlToken = (bytes = 24) => randomBytes(bytes).toString('base64url')

export interface GitHubFlowState {
  state: string
  next: string | null
  mode: 'login' | 'link'
}

export const newGitHubFlow = (next: string | null, mode: 'login' | 'link' = 'login'): GitHubFlowState => ({
  state: randomUrlToken(24),
  next,
  mode,
})

export function githubAuthorizeUrl(cfg: GitHubConfig, flow: GitHubFlowState): string {
  const q = new URLSearchParams({
    client_id: cfg.clientId,
    redirect_uri: cfg.redirectUri,
    scope: 'read:user user:email',
    state: flow.state,
  })
  return `https://github.com/login/oauth/authorize?${q}`
}

export const encodeGitHubFlow = (f: GitHubFlowState) => Buffer.from(JSON.stringify(f)).toString('base64url')

export function decodeGitHubFlow(raw: string | undefined): GitHubFlowState | null {
  if (!raw || raw.length > 1000) return null
  try {
    const o = JSON.parse(Buffer.from(raw, 'base64url').toString('utf8')) as Record<string, unknown>
    const state = typeof o.state === 'string' && /^[A-Za-z0-9_-]{16,100}$/.test(o.state) ? o.state : null
    if (!state) return null
    const mode = o.mode === 'link' ? 'link' : 'login'
    return { state, next: typeof o.next === 'string' ? o.next : null, mode }
  } catch {
    return null
  }
}

export interface GitHubProfile {
  id: string
  username: string | null
  name: string | null
  email: string
  avatarUrl: string | null
}

export type GitHubProfileResult =
  | { ok: true; profile: GitHubProfile }
  | { ok: false; reason: 'bad-profile' | 'no-email' | 'unverified-email' }

/** Trades the one-time authorization code for a GitHub access token. */
export async function exchangeGitHubCode(
  cfg: GitHubConfig,
  code: string,
  fetchImpl: typeof fetch = fetch,
): Promise<string | null> {
  const body = new URLSearchParams({
    client_id: cfg.clientId,
    client_secret: cfg.clientSecret,
    code,
    redirect_uri: cfg.redirectUri,
  })
  const res = await fetchImpl('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'content-type': 'application/x-www-form-urlencoded',
    },
    body: body.toString(),
    signal: AbortSignal.timeout(10_000),
  })
  if (!res.ok) return null
  const data = (await res.json().catch(() => null)) as Record<string, unknown> | null
  return typeof data?.access_token === 'string' && data.access_token.length > 0 ? data.access_token : null
}

interface GitHubEmailItem {
  email?: unknown
  primary?: unknown
  verified?: unknown
}

/** Picks the primary verified email, or any verified email if the primary is unverified. */
export function selectVerifiedEmail(emails: unknown): { ok: true; email: string } | { ok: false; reason: 'no-email' | 'unverified-email' } {
  if (!Array.isArray(emails) || emails.length === 0) return { ok: false, reason: 'no-email' }
  const items = emails.filter((x): x is GitHubEmailItem => !!x && typeof x === 'object' && typeof (x as GitHubEmailItem).email === 'string')
  if (items.length === 0) return { ok: false, reason: 'no-email' }
  const primaryVerified = items.find((e) => e.primary === true && e.verified === true)
  if (primaryVerified) return { ok: true, email: String(primaryVerified.email) }
  const anyVerified = items.find((e) => e.verified === true)
  if (anyVerified) return { ok: true, email: String(anyVerified.email) }
  return { ok: false, reason: 'unverified-email' }
}

/** Fetches the GitHub user profile and verified email address. */
export async function fetchGitHubProfile(
  accessToken: string,
  fetchImpl: typeof fetch = fetch,
): Promise<GitHubProfileResult> {
  const headers = {
    authorization: `Bearer ${accessToken}`,
    accept: 'application/vnd.github+json',
    'user-agent': 'iiraan.com',
  }
  const [userRes, emailsRes] = await Promise.all([
    fetchImpl('https://api.github.com/user', { headers, signal: AbortSignal.timeout(10_000) }),
    fetchImpl('https://api.github.com/user/emails', { headers, signal: AbortSignal.timeout(10_000) }),
  ])
  if (!userRes.ok) return { ok: false, reason: 'bad-profile' }
  const user = (await userRes.json().catch(() => null)) as Record<string, unknown> | null
  if (!user || typeof user.id !== 'number' || !Number.isSafeInteger(user.id) || user.id <= 0) {
    return { ok: false, reason: 'bad-profile' }
  }

  let email: string | null = null
  if (emailsRes.ok) {
    const picked = selectVerifiedEmail(await emailsRes.json().catch(() => null))
    if (!picked.ok) return { ok: false, reason: picked.reason }
    email = picked.email
  } else if (typeof user.email === 'string' && user.email.includes('@')) {
    email = user.email
  }
  if (!email) return { ok: false, reason: 'no-email' }

  const avatar = typeof user.avatar_url === 'string' && user.avatar_url.startsWith('https://') ? user.avatar_url.slice(0, 500) : null
  const username = typeof user.login === 'string' && user.login.trim() ? user.login.trim().slice(0, 64) : null
  const name = typeof user.name === 'string' && user.name.trim() ? user.name.trim().slice(0, 128) : null
  return {
    ok: true,
    profile: { id: String(user.id), username, name, email, avatarUrl: avatar },
  }
}
