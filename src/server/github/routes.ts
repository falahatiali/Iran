/* The two HTTP handlers of GitHub OAuth (sign-in and account linking). */
import { deleteCookie, getCookie, setCookie } from '@tanstack/react-start/server'
import { config, current, facts, service, setSession } from '../http'
import { AppError } from '../comments/errors'
import { createLogger } from '../log'
import {
  decodeGitHubFlow,
  encodeGitHubFlow,
  exchangeGitHubCode,
  fetchGitHubProfile,
  githubAuthorizeUrl,
  newGitHubFlow,
  readGitHubConfig,
} from './oauth'

const safeNext = (v: unknown) => (typeof v === 'string' && /^\/(?!\/)[^\s\\]*$/.test(v) && !v.startsWith('/account') ? v.slice(0, 300) : null)

const log = createLogger('github-auth')
const FLOW = config.production ? '__Host-ih_ghoauth' : 'ih_ghoauth'
const flowCookie = { path: '/', secure: config.production, sameSite: 'lax' as const, httpOnly: true }

const redirect = (to: string) => new Response(null, { status: 302, headers: { location: to, 'cache-control': 'no-store' } })
const failLogin = (why: string) => redirect(`/account/login?github=${why}`)
const failLink = (why: string) => redirect(`/me?tab=settings&social=github-${why}`)

export async function startGitHub(request: Request): Promise<Response> {
  const url = new URL(request.url)
  const mode = url.searchParams.get('mode') === 'link' ? 'link' : 'login'
  const cfg = readGitHubConfig(process.env, config.siteUrl)
  if (!cfg) return mode === 'link' ? failLink('off') : failLogin('off')
  const next = safeNext(url.searchParams.get('next'))
  const flow = newGitHubFlow(next, mode)
  setCookie(FLOW, encodeGitHubFlow(flow), { ...flowCookie, maxAge: 10 * 60 })
  return redirect(githubAuthorizeUrl(cfg, flow))
}

export async function finishGitHub(request: Request): Promise<Response> {
  const flow = decodeGitHubFlow(getCookie(FLOW))
  deleteCookie(FLOW, flowCookie) // one use
  const mode = flow?.mode ?? 'login'
  const fail = mode === 'link' ? failLink : failLogin

  const cfg = readGitHubConfig(process.env, config.siteUrl)
  if (!cfg) return fail('off')
  const q = new URL(request.url).searchParams
  if (q.get('error')) return fail('cancelled')
  const code = q.get('code')
  const state = q.get('state')
  if (!flow || !code || !state || state !== flow.state) return fail('state')

  const token = await exchangeGitHubCode(cfg, code)
  if (!token) {
    log.warn('github token exchange failed')
    return fail('failed')
  }
  const prof = await fetchGitHubProfile(token)
  if (!prof.ok) {
    log.warn('github profile refused', { reason: prof.reason })
    return fail(prof.reason === 'unverified-email' || prof.reason === 'no-email' ? 'unverified' : 'failed')
  }

  try {
    const s = await service()
    if (mode === 'link') {
      const u = await current(s)
      if (!u) return failLogin('failed')
      await s.linkGitHub(u, prof.profile)
      return redirect('/me?tab=settings&social=github-linked')
    }
    const r = await s.loginWithGitHub(prof.profile, facts())
    setSession(r.token, r.expiresAt)
  } catch (e) {
    if (e instanceof AppError) {
      if (e.code === 'blocked') return fail('blocked')
      if (e.code === 'already_linked') return fail('taken')
      return fail('failed')
    }
    log.error('github sign-in failed', e)
    return fail('failed')
  }
  return redirect(flow.next ?? '/me')
}
