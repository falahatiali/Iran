/* The HTTP edge shared by every reader-facing server function: the service singleton, cookies,
 * CSRF, client IP, and error shaping. Rules live in ./comments/service.ts and ./accounts/*. */
import { deleteCookie, getCookie, getRequestHeader, getRequestIP, setCookie } from '@tanstack/react-start/server'
import { readConfig } from './comments/config'
import { createMailer } from './comments/mailer'
import { createStorage } from './comments/storage'
import { createService, type CommentsService, type RequestFacts } from './comments/service'
import { AppError } from './comments/errors'
import { randomToken, safeEqual } from './comments/crypto'
import { createLogger, describeError } from './log'

const log = createLogger('accounts')

export type Fail = { ok: false; error: string; extra?: Record<string, number | string> }

export const config = readConfig()
/* The session cookie's name contains "session" on purpose: Cloudflare's cache rule skips any request whose cookie
 * contains it, so a signed-in reader never gets (or fills the cache with) a page cached for someone else.
 * `LEGACY_SESSION` is the old name; it is still read, and swapped for the new one on first use. */
const SESSION = config.production ? '__Host-ih_session' : 'ih_session'
const LEGACY_SESSION = config.production ? '__Host-ih_sid' : 'ih_sid'
/** the most a browser keeps a cookie (Chrome's cap); the server's sliding lifetime is the same */
const COOKIE_MAX_AGE = 400 * 24 * 3600
const CSRF = 'ih_csrf'
const DEVICE = config.production ? '__Host-ih_dev' : 'ih_dev'

let servicePromise: Promise<CommentsService> | null = null
export function service(): Promise<CommentsService> {
  servicePromise ??= (async () => {
    // Which database: decided once, in ./comments/storage/index.ts (COMMENTS_DB_DRIVER).
    const s = await createService({ storage: await createStorage(), mailer: createMailer(config.mail), config })
    const keepHouse = () => s.housekeeping().catch((e) => log.warn('housekeeping failed', describeError(e)))
    void keepHouse()
    setInterval(() => { void keepHouse() }, 6 * 3600_000).unref?.()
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

export const sessionToken = () => getCookie(SESSION) ?? getCookie(LEGACY_SESSION)

/** The signed-in reader, if any. A used session is extended on the server, and the browser gets a fresh long cookie,
 * so a reader who keeps coming back is never signed out. Also moves an old-named cookie to the new name. */
export async function current(s: CommentsService) {
  const token = sessionToken()
  const u = await s.sessionUser(token)
  // Only on a call from our script (a POST to /_serverFn): never put a session cookie on a page's HTML, which an
  // edge cache could keep and hand to someone else.
  const fromScript = getRequestHeader('x-tsr-serverfn') === 'true'
  if (u && token && fromScript && (u.sessionRenewed || !getCookie(SESSION))) setSession(token, u.sessionExpiresAt)
  return u
}

/** A long-lived cookie (Max-Age 400 days), HttpOnly, Secure, SameSite=Lax. */
export function setSession(token: string, expiresAt: number) {
  const seconds = Math.min(COOKIE_MAX_AGE, Math.max(1, Math.floor((expiresAt - Date.now()) / 1000)))
  setCookie(SESSION, token, { ...cookieBase, httpOnly: true, maxAge: seconds })
  if (getCookie(LEGACY_SESSION)) deleteCookie(LEGACY_SESSION, { ...cookieBase, httpOnly: true })
}

export function clearSession() {
  deleteCookie(SESSION, { ...cookieBase, httpOnly: true })
  deleteCookie(LEGACY_SESSION, { ...cookieBase, httpOnly: true })
}


export async function guard<T extends object>(fn: (s: CommentsService) => Promise<T>): Promise<({ ok: true } & T) | Fail> {
  try {
    const s = await service()
    return { ok: true, ...(await fn(s)) }
  } catch (e) {
    if (e instanceof AppError) return { ok: false, error: e.code, extra: e.extra }
    log.error('server function failed', e)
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
