/* Server-side verification for the official Telegram Login Widget.
 * Algorithm, from https://core.telegram.org/widgets/login#checking-authorization :
 *   data_check_string = every received Telegram field except `hash`, as `key=value`, sorted by key, joined with "\n"
 *   secret_key        = SHA-256(bot_token)
 *   valid             = hex(HMAC-SHA-256(key = secret_key, message = data_check_string)) == hash
 * plus a strict freshness window (default 5 minutes) on `auth_date` to block replay attacks. */
import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { isBotToken } from './initData'

export interface TelegramLoginConfig {
  botToken: string
  botUsername: string
}

const BOT_USERNAME = /^[A-Za-z][A-Za-z0-9_]{3,31}$/

export function readTelegramLoginConfig(env: NodeJS.ProcessEnv): TelegramLoginConfig | null {
  const token = env.TELEGRAM_BOT_TOKEN?.trim()
  const rawUser = env.TELEGRAM_BOT_USERNAME?.trim().replace(/^@/, '')
  if (!isBotToken(token) || !rawUser || !BOT_USERNAME.test(rawUser)) return null
  return { botToken: token, botUsername: rawUser }
}

/** 5 minutes: short replay window for Login Widget callbacks. */
export const TELEGRAM_AUTH_MAX_AGE_SEC = 5 * 60
const SKEW_SEC = 60

/** Only Telegram's own widget fields participate in the signature; extra routing params (next, mode) are ignored. */
const TELEGRAM_FIELDS = ['auth_date', 'first_name', 'id', 'last_name', 'photo_url', 'username'] as const

export interface TelegramLoginPayload {
  id: number
  firstName: string
  lastName: string | null
  username: string | null
  photoUrl: string | null
  authDate: number
}

export type TelegramVerifyFailure = 'no-token' | 'malformed' | 'bad-hash' | 'stale' | 'future'
export type TelegramVerifyResult = { ok: true; data: TelegramLoginPayload } | { ok: false; reason: TelegramVerifyFailure }

export function buildTelegramDataCheckString(fields: Record<string, string>): string {
  const pairs: [string, string][] = []
  for (const key of TELEGRAM_FIELDS) {
    const val = fields[key]
    if (typeof val === 'string' && val.length > 0) pairs.push([key, val])
  }
  pairs.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
  return pairs.map(([k, v]) => `${k}=${v}`).join('\n')
}

export function signTelegramLogin(dcs: string, botToken: string): string {
  const secretKey = createHash('sha256').update(botToken).digest()
  return createHmac('sha256', secretKey).update(dcs).digest('hex')
}

function extractFields(raw: URLSearchParams | Record<string, unknown>): { fields: Record<string, string>; hash: string } | null {
  const fields: Record<string, string> = {}
  let hash: string
  if (raw instanceof URLSearchParams) {
    if (raw.getAll('hash').length !== 1) return null
    hash = raw.get('hash') ?? ''
    for (const key of TELEGRAM_FIELDS) {
      const vals = raw.getAll(key)
      if (vals.length > 1) return null
      if (vals.length === 1 && vals[0].length > 0) fields[key] = vals[0]
    }
  } else if (raw && typeof raw === 'object') {
    const h = raw.hash
    if (typeof h !== 'string') return null
    hash = h
    for (const key of TELEGRAM_FIELDS) {
      const v = raw[key]
      if (v == null || v === '') continue
      if (typeof v === 'string') fields[key] = v
      else if (typeof v === 'number' && Number.isFinite(v)) fields[key] = String(v)
      else return null
    }
  } else {
    return null
  }
  return { fields, hash }
}

export function verifyTelegramLogin(
  raw: URLSearchParams | Record<string, unknown>,
  botToken: string | undefined,
  opts: { nowSec: number; maxAgeSec?: number },
): TelegramVerifyResult {
  if (!isBotToken(botToken)) return { ok: false, reason: 'no-token' }
  const extracted = extractFields(raw)
  if (!extracted) return { ok: false, reason: 'malformed' }
  const { fields, hash } = extracted
  if (!/^[0-9a-f]{64}$/.test(hash)) return { ok: false, reason: 'malformed' }
  const id = Number(fields.id)
  if (!Number.isSafeInteger(id) || id <= 0 || String(id) !== fields.id) return { ok: false, reason: 'malformed' }
  if (!fields.first_name || fields.first_name.length > 128) return { ok: false, reason: 'malformed' }
  const authDate = Number(fields.auth_date)
  if (!Number.isSafeInteger(authDate) || authDate <= 0 || String(authDate) !== fields.auth_date) return { ok: false, reason: 'malformed' }
  if (authDate > opts.nowSec + SKEW_SEC) return { ok: false, reason: 'future' }
  if (opts.nowSec - authDate > (opts.maxAgeSec ?? TELEGRAM_AUTH_MAX_AGE_SEC)) return { ok: false, reason: 'stale' }

  const dcs = buildTelegramDataCheckString(fields)
  const expected = Buffer.from(signTelegramLogin(dcs, botToken.trim()), 'hex')
  if (!timingSafeEqual(expected, Buffer.from(hash, 'hex'))) return { ok: false, reason: 'bad-hash' }

  const photo = fields.photo_url && fields.photo_url.startsWith('https://') ? fields.photo_url.slice(0, 500) : null
  return {
    ok: true,
    data: {
      id,
      firstName: fields.first_name.slice(0, 128),
      lastName: fields.last_name ? fields.last_name.slice(0, 128) : null,
      username: fields.username ? fields.username.slice(0, 64) : null,
      photoUrl: photo,
      authDate,
    },
  }
}
