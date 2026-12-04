/* The HTTP edge shared by every reader-facing server function: the service singleton, cookies,
 * CSRF, client IP, and error shaping. Rules live in ./comments/service.ts and ./accounts/*. */
import { deleteCookie, getCookie, getRequestHeader, getRequestIP, setCookie } from '@tanstack/react-start/server'
import { readConfig } from './comments/config'
import { createMailer } from './comments/mailer'
import { createStorage } from './comments/storage'
import { createService, type CommentsService, type RequestFacts } from './comments/service'
import { AppError } from './comments/errors'
import { randomToken, safeEqual } from './comments/crypto'

export type Fail = { ok: false; error: string; extra?: Record<string, number | string> }

export const config = readConfig()
const SESSION = config.production ? '__Host-ih_sid' : 'ih_sid'
const CSRF = 'ih_csrf'
const DEVICE = config.production ? '__Host-ih_dev' : 'ih_dev'

let servicePromise: Promise<CommentsService> | null = null
export function service(): Promise<CommentsService> {
  servicePromise ??= (async () => {
    // Which database: decided once, in ./comments/storage/index.ts (COMMENTS_DB_DRIVER).
    const s = await createService({ storage: await createStorage(), mailer: createMailer(config.mail), config })
    s.housekeeping().catch(() => undefined)
    setInterval(() => s.housekeeping().catch(() => undefined), 6 * 3600_000).unref?.()
    return s
  })()
  servicePromise.catch(() => { servicePromise = null })
  return servicePromise
}

const cookieBase = { path: '/', secure: config.production, sameSite: 'lax' as const }

function clientIp(): string {
  const xff = (getRequestHeader('x-forwarded-for') ?? '').split(',').map((s) => s.trim()).filter(Boolean)
  // Each trusted proxy appends the address it saw; anything to the left of those may be forged.
  if (config.proxyHops > 0 && xff.length >= config.proxyHops) return xff[xff.length - config.proxyHops]
  return getRequestIP() ?? 'unknown'
}

export function facts(): RequestFacts {
  let deviceId = getCookie(DEVICE)
  if (!deviceId || !/^[A-Za-z0-9_-]{20,64}$/.test(deviceId)) {
    // A random per-browser id kept with each session: the hook for "trusted device" sign-in later.
    deviceId = randomToken(18)
    setCookie(DEVICE, deviceId, { ...cookieBase, httpOnly: true, maxAge: 400 * 24 * 3600 })
  }
  return { ip: clientIp(), userAgent: getRequestHeader('user-agent') ?? undefined, deviceId }
}

export function ensureCsrf(): string {
  const have = getCookie(CSRF)
  if (have && /^[A-Za-z0-9_-]{20,64}$/.test(have)) return have
  const t = randomToken(24)
  // Readable by our own script (double-submit token); SameSite=Strict so other sites never carry it.
  setCookie(CSRF, t, { path: '/', secure: config.production, sameSite: 'strict', httpOnly: false, maxAge: 400 * 24 * 3600 })
  return t
}

/** Every state-changing call: same-origin fetch metadata and a matching double-submit token. */
export function checkCsrf() {
  const site = getRequestHeader('sec-fetch-site')
  if (site && site !== 'same-origin' && site !== 'none') throw new AppError('csrf')
  const origin = getRequestHeader('origin')
  const host = getRequestHeader('x-forwarded-host') ?? getRequestHeader('host')
  if (origin && host && origin !== 'null') {
    try { if (new URL(origin).host !== host) throw new AppError('csrf') } catch (e) { if (e instanceof AppError) throw e; throw new AppError('csrf') }
  }
  const header = getRequestHeader('x-ih-csrf') ?? ''
  const cookie = getCookie(CSRF) ?? ''
  if (!cookie || !header || !safeEqual(header, cookie)) throw new AppError('csrf')
}

export async function current(s: CommentsService) {
  return s.sessionUser(getCookie(SESSION))
}

/** `persistent` false ("remember me" off): no expiry, so the browser drops the cookie when it closes. */
export function setSession(token: string, expiresAt: number, persistent = true) {
  setCookie(SESSION, token, { ...cookieBase, httpOnly: true, ...(persistent ? { expires: new Date(expiresAt) } : {}) })
}

export function clearSession() {
  deleteCookie(SESSION, { ...cookieBase, httpOnly: true })
}

export const sessionToken = () => getCookie(SESSION)


export async function guard<T extends object>(fn: (s: CommentsService) => Promise<T>): Promise<({ ok: true } & T) | Fail> {
  try {
    const s = await service()
    return { ok: true, ...(await fn(s)) }
  } catch (e) {
    if (e instanceof AppError) return { ok: false, error: e.code, extra: e.extra }
    console.error('[comments]', e)
    return { ok: false, error: 'server' }
  }
}

export const obj = <T>(d: unknown) => (d && typeof d === 'object' ? d : {}) as T


/** a validator that only checks the payload is a plain object; each service method validates its fields */
export const v = <T>() => (d: T): T => obj<T>(d)

/** the signed-in reader, or `unauthorized` */
export async function signedIn(s: CommentsService) {
  const u = await current(s)
  if (!u) throw new AppError('unauthorized')
  return u
}
