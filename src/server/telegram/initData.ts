/* Server-side check of Telegram Mini App launch data (`Telegram.WebApp.initData`).
 * Algorithm, from https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app :
 *   data_check_string = every received field except `hash`, as `key=value`, sorted by key, joined with "\n"
 *   secret_key        = HMAC-SHA-256(key = "WebAppData", message = bot_token)
 *   valid             = hex(HMAC-SHA-256(key = secret_key, message = data_check_string)) == hash
 * plus a freshness check on `auth_date`. Pure: the caller passes the token and the clock; nothing is stored. */
import { createHmac, timingSafeEqual } from 'node:crypto'

export interface TelegramUser {
  id: number
  firstName: string
  lastName?: string
  username?: string
  languageCode?: string
  isPremium?: boolean
  photoUrl?: string
}

export interface VerifiedInitData {
  user: TelegramUser | null
  /** Unix seconds when Telegram signed the data */
  authDate: number
  /** the `startapp` value of the link that opened the Mini App, if any */
  startParam?: string
  chatType?: string
}

export type InitDataFailure = 'missing' | 'malformed' | 'no-token' | 'bad-hash' | 'stale' | 'future'
export type InitDataResult = { ok: true; data: VerifiedInitData } | { ok: false; reason: InitDataFailure }

/** One day: long enough for a Mini App left open, short enough that a leaked string soon stops working. */
export const DEFAULT_MAX_AGE_SEC = 24 * 3600
/** allowed clock skew for an auth_date slightly in the future */
const SKEW_SEC = 60
const MAX_INIT_DATA = 8192
const BOT_TOKEN = /^\d{3,20}:[A-Za-z0-9_-]{20,100}$/

/** `key=value` lines of every field but `hash`, sorted by key (the docs' data-check-string). */
export function dataCheckString(params: URLSearchParams): string {
  const pairs: [string, string][] = []
  for (const [k, v] of params) if (k !== 'hash') pairs.push([k, v])
  pairs.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
  return pairs.map(([k, v]) => `${k}=${v}`).join('\n')
}

export function signInitData(dcs: string, botToken: string): string {
  const secret = createHmac('sha256', 'WebAppData').update(botToken).digest()
  return createHmac('sha256', secret).update(dcs).digest('hex')
}

export const isBotToken = (t: string | undefined): t is string => !!t && BOT_TOKEN.test(t.trim())

function readUser(raw: string | null): TelegramUser | null | 'bad' {
  if (raw === null) return null
  let u: unknown
  try { u = JSON.parse(raw) } catch { return 'bad' }
  if (!u || typeof u !== 'object') return 'bad'
  const o = u as Record<string, unknown>
  if (typeof o.id !== 'number' || !Number.isSafeInteger(o.id) || typeof o.first_name !== 'string') return 'bad'
  const str = (v: unknown, max: number) => (typeof v === 'string' && v.length > 0 ? v.slice(0, max) : undefined)
  const photo = str(o.photo_url, 500)
  return {
    id: o.id,
    firstName: o.first_name.slice(0, 128),
    lastName: str(o.last_name, 128),
    username: str(o.username, 64),
    languageCode: str(o.language_code, 16),
    isPremium: o.is_premium === true ? true : undefined,
    photoUrl: photo && photo.startsWith('https://') ? photo : undefined,
  }
}

/** Validates `initData` against the bot token. Never trust `initDataUnsafe`; only what passes here. */
export function verifyInitData(initData: unknown, botToken: string | undefined, opts: { nowSec: number; maxAgeSec?: number }): InitDataResult {
  if (typeof initData !== 'string' || initData.length === 0) return { ok: false, reason: 'missing' }
  if (!isBotToken(botToken)) return { ok: false, reason: 'no-token' }
  if (initData.length > MAX_INIT_DATA) return { ok: false, reason: 'malformed' }
  const params = new URLSearchParams(initData)
  const hash = params.get('hash') ?? ''
  if (!/^[0-9a-f]{64}$/.test(hash) || params.getAll('hash').length !== 1) return { ok: false, reason: 'malformed' }
  const expected = Buffer.from(signInitData(dataCheckString(params), botToken.trim()), 'hex')
  if (!timingSafeEqual(expected, Buffer.from(hash, 'hex'))) return { ok: false, reason: 'bad-hash' }
  const authDate = Number(params.get('auth_date'))
  if (!Number.isSafeInteger(authDate) || authDate <= 0) return { ok: false, reason: 'malformed' }
  if (authDate > opts.nowSec + SKEW_SEC) return { ok: false, reason: 'future' }
  if (opts.nowSec - authDate > (opts.maxAgeSec ?? DEFAULT_MAX_AGE_SEC)) return { ok: false, reason: 'stale' }
  const user = readUser(params.get('user'))
  if (user === 'bad') return { ok: false, reason: 'malformed' }
  const startParam = params.get('start_param') ?? undefined
  const chatType = params.get('chat_type') ?? undefined
  return { ok: true, data: { user, authDate, startParam, chatType } }
}
