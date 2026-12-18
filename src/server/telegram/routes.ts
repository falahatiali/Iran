/* HTTP handler for Telegram Login Widget callback (sign-in and account linking). */
import { current, facts, service, setSession } from '../http'
import { AppError } from '../comments/errors'
import { createLogger } from '../log'
import { readTelegramLoginConfig, verifyTelegramLogin } from './auth'

const safeNext = (v: unknown) => (typeof v === 'string' && /^\/(?!\/)[^\s\\]*$/.test(v) && !v.startsWith('/account') ? v.slice(0, 300) : null)

const log = createLogger('telegram-auth')
const redirect = (to: string) => new Response(null, { status: 302, headers: { location: to, 'cache-control': 'no-store' } })
const failLogin = (why: string) => redirect(`/account/login?telegram=${why}`)
const failLink = (why: string) => redirect(`/me?tab=settings&social=telegram-${why}`)

export async function finishTelegram(request: Request): Promise<Response> {
  const url = new URL(request.url)
  const mode = url.searchParams.get('mode') === 'link' ? 'link' : 'login'
  const fail = mode === 'link' ? failLink : failLogin

  const cfg = readTelegramLoginConfig(process.env)
  if (!cfg) return fail('off')

  let payload: URLSearchParams | Record<string, unknown> = url.searchParams
  if (request.method === 'POST') {
    try {
      const body = (await request.json()) as unknown
      if (!body || typeof body !== 'object') return fail('failed')
      payload = body as Record<string, unknown>
    } catch {
      return fail('failed')
    }
  }

  const verified = verifyTelegramLogin(payload, cfg.botToken, { nowSec: Math.floor(Date.now() / 1000) })
  if (!verified.ok) {
    log.warn('telegram login refused', { reason: verified.reason })
    return fail(verified.reason === 'stale' ? 'expired' : 'failed')
  }

  try {
    const s = await service()
    if (mode === 'link') {
      const u = await current(s)
      if (!u) return failLogin('failed')
      await s.linkTelegram(u, verified.data)
      return redirect('/me?tab=settings&social=telegram-linked')
    }
    const r = await s.loginWithTelegram(verified.data, facts())
    setSession(r.token, r.expiresAt)
  } catch (e) {
    if (e instanceof AppError) {
      if (e.code === 'blocked') return fail('blocked')
      if (e.code === 'already_linked') return fail('taken')
      return fail('failed')
    }
    log.error('telegram sign-in failed', e)
    return fail('failed')
  }

  const next = safeNext(url.searchParams.get('next'))
  return redirect(next ?? '/me')
}
