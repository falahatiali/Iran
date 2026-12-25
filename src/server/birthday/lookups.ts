/* «تولد تو در تاریخ ایران» statistics: one row per lookup, and the admin report over them. Pure of HTTP: the edge
 * (src/server/birthdayApi.ts) hands in the request facts and, only when Telegram's signature checked out, the
 * Telegram user id. No raw IP and no raw device cookie are stored, only keyed hashes. */
import { IRAN_TZ, formatTime, parseBirthTime, validTz } from '../../lib/birthday/moment'
import { AppError } from '../comments/errors'
import type { SessionUser } from '../comments/service'
import type { BirthdayLookup, NewBirthdayLookup } from '../comments/storage/types'
import type { AccountContext } from '../accounts/context'
import { ADMIN_TIMEZONE, startOfDayInZone } from '../accounts/adminUsers'
import { resolveBirthday } from '../../lib/birthday/date'
import { isShareMethod } from '../../lib/birthday/share'
import { parseUserAgent } from '../../lib/userAgent'
import type { AdminBirthdayRow, BirthdayClientFacts, BirthdayReport } from '../../lib/birthday/types'
import { toJalali } from '../../data/festivals/calendar'
import { needPermission } from '../accounts/staff'

const DAY = 86_400_000
const HOUR = 3_600_000
export const BIRTHDAY_LIMITS = { perIpHour: 40, perVisitorHour: 25, page: 25, pageMax: 100, top: 20, csvMax: 20_000 } as const

export interface BirthdayRequestFacts {
  ip: string
  userAgent?: string
  deviceId?: string
  acceptLanguage?: string
  country?: string
  /** set by the edge only after verifying Telegram's signed initData */
  telegramUserId?: number | null
  now?: number
}

const str = (v: unknown, max: number, re?: RegExp) => {
  if (typeof v !== 'string') return null
  const t = v.trim().slice(0, max)
  return t && (!re || re.test(t)) ? t : null
}
const num = (v: unknown, lo: number, hi: number) => (typeof v === 'number' && Number.isInteger(v) && v >= lo && v <= hi ? v : null)
const host = (v: unknown) => {
  const s = str(v, 500)
  if (!s) return null
  try { const u = new URL(s); return /^https?:$/.test(u.protocol) ? u.hostname.toLowerCase().slice(0, 120) : null } catch { return null }
}
const TOKEN = /^[\p{L}\p{N} ._\-+/:]+$/u

/** The client's extra facts, checked and trimmed; anything malformed becomes null rather than failing the lookup. */
export function cleanClientFacts(raw: unknown) {
  const o = (raw && typeof raw === 'object' ? raw : {}) as BirthdayClientFacts & Record<string, unknown>
  return {
    tzOffset: num(o.tzOffset, -840, 840),
    timeZone: str(o.timeZone, 64, /^[A-Za-z_]+(?:\/[A-Za-z0-9_+-]+){0,2}$/),
    screenW: num(o.screenW, 1, 20_000),
    screenH: num(o.screenH, 1, 20_000),
    touch: o.touch === true,
    clientLanguage: str(o.lang, 35, /^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{1,8})*$/),
    referrerHost: host(o.referrer),
    utmSource: str(o.utmSource, 80, TOKEN),
    utmMedium: str(o.utmMedium, 80, TOKEN),
    utmCampaign: str(o.utmCampaign, 120, TOKEN),
    path: str(o.path, 120, /^\/[A-Za-z0-9/_-]*$/),
  }
}

const country = (v: string | undefined) => {
  const c = (v ?? '').trim().toUpperCase()
  return /^[A-Z]{2}$/.test(c) && c !== 'XX' && c !== 'T1' ? c : null
}

const pad = (n: number) => String(n).padStart(2, '0')

/** the optional birth time as HH:MM and its zone (Iran when a time comes without a valid zone) */
export function birthTimeOf(raw: unknown): { birthTime: string | null; birthTz: string | null } {
  const o = raw && typeof raw === 'object' ? raw as { time?: unknown; tz?: unknown } : {}
  const t = parseBirthTime(o.time)
  return t ? { birthTime: formatTime(t), birthTz: validTz(o.tz) ?? IRAN_TZ } : { birthTime: null, birthTz: null }
}
function toAdminRow(r: BirthdayLookup): AdminBirthdayRow {
  return {
    id: r.id, createdAt: r.createdAt, calendar: r.calendar, month: r.month, day: r.day, year: r.year,
    birthTime: r.birthTime, birthTz: r.birthTz,
    jalali: `${r.jalaliYear != null ? `${r.jalaliYear}/` : ''}${pad(r.jalaliMonth)}/${pad(r.jalaliDay)}`,
    gregorian: `${r.gregorianYear != null ? `${r.gregorianYear}-` : ''}${pad(r.gregorianMonth)}-${pad(r.gregorianDay)}`,
    userId: r.userId, source: r.source, telegramUserId: r.telegramUserId, device: r.device, os: r.os, osVersion: r.osVersion,
    browser: r.browser, browserVersion: r.browserVersion, language: r.language, clientLanguage: r.clientLanguage,
    tzOffset: r.tzOffset, timeZone: r.timeZone, screen: r.screenW && r.screenH ? `${r.screenW}×${r.screenH}` : null,
    referrerHost: r.referrerHost, utm: [r.utmSource, r.utmMedium, r.utmCampaign].some(Boolean) ? [r.utmSource, r.utmMedium, r.utmCampaign].map((x) => x ?? '').join(' / ') : null,
    country: r.country, visitor: r.visitorHash ? r.visitorHash.slice(0, 8) : null, path: r.path, sharedAt: r.sharedAt, shareMethod: r.shareMethod,
  }
}

const CSV_COLUMNS: (keyof AdminBirthdayRow)[] = ['id', 'createdAt', 'calendar', 'month', 'day', 'year', 'jalali', 'gregorian', 'birthTime', 'birthTz', 'userId', 'source', 'telegramUserId', 'device', 'os', 'osVersion', 'browser', 'browserVersion', 'language', 'clientLanguage', 'tzOffset', 'timeZone', 'screen', 'referrerHost', 'utm', 'country', 'visitor', 'path', 'sharedAt', 'shareMethod']
const csvCell = (v: unknown) => {
  if (v == null) return ''
  let s = String(v)
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}` // never a formula in a spreadsheet
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}
export function toCsv(rows: AdminBirthdayRow[]): string {
  const lines = [CSV_COLUMNS.join(',')]
  for (const r of rows) lines.push(CSV_COLUMNS.map((c) => (c === 'createdAt' || c === 'sharedAt') && r[c] != null ? new Date(r[c] as number).toISOString() : csvCell(r[c])).join(','))
  return `${lines.join('\r\n')}\r\n`
}

export function birthdayLookups(ctx: AccountContext) {
  const { db, rl, ipKey, now } = ctx
  /** the device cookie, keyed like an IP but in its own namespace (an IP never starts with "device:") */
  const visitorKey = (deviceId: string) => ipKey(`device:${deviceId}`)
  const admin = (user: SessionUser | null) => { needPermission(user, 'analytics.view') }

  return {
    /** Stores one lookup. Bots, an invalid date and a visitor over the hourly limit store nothing (and say so with id null). */
    async recordBirthdayLookup(user: SessionUser | null, raw: { birthday?: unknown; client?: unknown; source?: unknown }, req: BirthdayRequestFacts): Promise<{ id: number | null }> {
      const t = req.now ?? now()
      const d = new Date(t + 12_600_000)
      const today = toJalali({ y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() })
      const b = resolveBirthday(raw?.birthday, today)
      if (!b) throw new AppError('invalid_input')
      const client = cleanClientFacts(raw?.client)
      const ua = parseUserAgent(req.userAgent, client.touch)
      if (ua.bot) return { id: null }
      const ip = ipKey(req.ip)
      const visitor = req.deviceId ? visitorKey(req.deviceId) : null
      const buckets = [`bday:ip:${ip}`, ...(visitor ? [`bday:v:${visitor}`] : [])]
      if (await rl.exceeded(buckets[0], BIRTHDAY_LIMITS.perIpHour, HOUR)) return { id: null }
      if (visitor && await rl.exceeded(buckets[1], BIRTHDAY_LIMITS.perVisitorHour, HOUR)) return { id: null }
      await rl.hit(...buckets)
      const typed = b.calendar === 'jalali' ? b.jalali : b.gregorian
      const row: NewBirthdayLookup = {
        createdAt: t, calendar: b.calendar, month: typed.m, day: typed.d, year: typed.y,
        jalaliMonth: b.jalali.m, jalaliDay: b.jalali.d, jalaliYear: b.jalali.y,
        gregorianMonth: b.gregorian.m, gregorianDay: b.gregorian.d, gregorianYear: b.gregorian.y,
        ...birthTimeOf(raw?.birthday),
        userId: user?.id ?? null,
        source: raw?.source === 'telegram_miniapp' ? 'telegram_miniapp' : 'web',
        telegramUserId: typeof req.telegramUserId === 'number' && Number.isSafeInteger(req.telegramUserId) ? req.telegramUserId : null,
        device: ua.device, os: ua.os, osVersion: ua.osVersion, browser: ua.browser, browserVersion: ua.browserVersion,
        // the raw line is not kept: the five parsed fields above are all any report reads, and it was a third of the row
        userAgent: null,
        language: str(req.acceptLanguage, 100), clientLanguage: client.clientLanguage,
        tzOffset: client.tzOffset, timeZone: client.timeZone, screenW: client.screenW, screenH: client.screenH,
        referrerHost: client.referrerHost, utmSource: client.utmSource, utmMedium: client.utmMedium, utmCampaign: client.utmCampaign,
        country: country(req.country), ipHash: ip, visitorHash: visitor, path: client.path,
      }
      return { id: await db.birthdays.create(row) }
    },

    /** The share button was used: only the visitor who made the lookup can mark it. */
    async markBirthdayShared(raw: { id?: unknown; method?: unknown }, req: BirthdayRequestFacts): Promise<{ marked: boolean }> {
      const id = num(raw?.id, 1, Number.MAX_SAFE_INTEGER)
      const method = isShareMethod(raw?.method) ? raw.method : null
      if (!id || !method || !req.deviceId) return { marked: false }
      return { marked: await db.birthdays.markShared(id, visitorKey(req.deviceId), req.now ?? now(), method) }
    },

    async birthdayReport(user: SessionUser | null, q: { limit?: unknown; offset?: unknown } = {}): Promise<BirthdayReport> {
      admin(user)
      const limit = Math.min(BIRTHDAY_LIMITS.pageMax, Math.max(1, Number(q.limit) || BIRTHDAY_LIMITS.page))
      const offset = Math.max(0, Math.floor(Number(q.offset) || 0))
      const t = now()
      const B = db.birthdays
      const since30 = t - 30 * DAY
      const [all, visitors, today, last7d, last30d, shared, withYear, signedIn, top, months, days, items] = await Promise.all([
        B.count(), B.countVisitors(), B.count({ since: startOfDayInZone(t, ADMIN_TIMEZONE) }), B.count({ since: t - 7 * DAY }),
        B.count({ since: since30 }), B.count({ shared: true }), B.count({ withYear: true }), B.count({ signedIn: true }),
        B.breakdown('birthday', { limit: BIRTHDAY_LIMITS.top }), B.breakdown('jalaliMonth', { limit: 12 }),
        B.breakdown('createdDay', { since: since30, limit: 31 }), B.list({ limit, offset }),
      ])
      const fields = ['device', 'os', 'browser', 'source', 'country', 'calendar', 'referrerHost', 'utmSource', 'language'] as const
      const parts = await Promise.all(fields.map((f) => B.breakdown(f, { limit: 12 })))
      const byMonth = Array.from({ length: 12 }, (_, i) => months.find((x) => x.value === String(i + 1))?.count ?? 0)
      return {
        totals: { all, visitors, today, last7d, last30d, shared, withYear, signedIn },
        topBirthdays: top, byMonth,
        byDay: [...days].sort((a, b) => String(a.value).localeCompare(String(b.value))),
        breakdowns: Object.fromEntries(fields.map((f, i) => [f, parts[i]])) as BirthdayReport['breakdowns'],
        recent: { items: items.map(toAdminRow), total: all, limit, offset },
      }
    },

    /** Every lookup as CSV (newest first, capped), for the admin's own analysis. */
    async birthdayCsv(user: SessionUser | null): Promise<{ csv: string; rows: number }> {
      admin(user)
      const rows = (await db.birthdays.list({ limit: BIRTHDAY_LIMITS.csvMax, offset: 0 })).map(toAdminRow)
      return { csv: toCsv(rows), rows: rows.length }
    },
  }
}

