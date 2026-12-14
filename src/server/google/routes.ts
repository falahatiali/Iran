/* The two HTTP handlers of Google sign-in. Cookies and sessions go through ../http like every other sign-in. */
import { deleteCookie, getCookie, setCookie } from '@tanstack/react-start/server'
import { config, facts, service, setSession } from '../http'
import { AppError } from '../comments/errors'
import { createLogger } from '../log'
import { authorizeUrl, checkIdToken, decodeFlow, encodeFlow, exchangeCode, newFlow, readGoogleConfig } from './oauth'

/** same rule as the sign-in pages: a path on this site, never a pointer to another origin or back into /account */
const safeNext = (v: unknown) => (typeof v === 'string' && /^\/(?!\/)[^\s\\]*$/.test(v) && !v.startsWith('/account') ? v.slice(0, 300) : null)

const log = createLogger('google-auth')
const FLOW = config.production ? '__Host-ih_goauth' : 'ih_goauth'
const flowCookie = { path: '/', secure: config.production, sameSite: 'lax' as const, httpOnly: true }

const redirect = (to: string) => new Response(null, { status: 302, headers: { location: to, 'cache-control': 'no-store' } })
const fail = (why: string) => redirect(`/account/login?google=${why}`)

export async function startGoogle(request: Request): Promise<Response> {
  const cfg = readGoogleConfig(process.env, config.siteUrl)
  if (!cfg) return fail('off')
  const next = safeNext(new URL(request.url).searchParams.get('next'))
  const flow = newFlow(next)
  // Lax is enough: the cookie must come back on Google's top-level redirect to us.
  setCookie(FLOW, encodeFlow(flow), { ...flowCookie, maxAge: 10 * 60 })
  return redirect(authorizeUrl(cfg, flow))
}

export async function finishGoogle(request: Request): Promise<Response> {
  const cfg = readGoogleConfig(process.env, config.siteUrl)
  if (!cfg) return fail('off')
  const flow = decodeFlow(getCookie(FLOW))
  deleteCookie(FLOW, flowCookie) // one use
  const q = new URL(request.url).searchParams
  if (q.get('error')) return fail('cancelled')
  const code = q.get('code')
  const state = q.get('state')
  if (!flow || !code || !state || state !== flow.state) return fail('state')
  const idToken = await exchangeCode(cfg, code, flow.verifier)
  const claims = checkIdToken(idToken, cfg, flow.nonce, Math.floor(Date.now() / 1000))
  if (!claims.ok) {
    log.warn('google id token refused', { reason: claims.reason })
    return fail(claims.reason === 'email-unverified' ? 'unverified' : 'failed')
  }
  try {
    const s = await service()
    const r = await s.loginWithGoogle(claims.profile.email, claims.profile.name, facts())
    setSession(r.token, r.expiresAt)
  } catch (e) {
    if (e instanceof AppError) return fail(e.code === 'blocked' ? 'blocked' : 'failed')
    log.error('google sign-in failed', e)
    return fail('failed')
  }
  return redirect(flow.next ?? '/me')
}
