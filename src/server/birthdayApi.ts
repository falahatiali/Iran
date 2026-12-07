/* HTTP edge of «تولد تو در تاریخ ایران»: the day's sourced content (public, the same for everyone), the lookup log,
 * and the admin report. Rules live in ./birthday/day.ts and ./birthday/lookups.ts. */
import { createServerFn } from '@tanstack/react-start'
import { getRequestHeader } from '@tanstack/react-start/server'
import { birthdayDay } from './birthday/day'
import type { BirthdayRequestFacts } from './birthday/lookups'
import { verifyInitData } from './telegram/initData'
import { checkCsrf, current, facts, guard, obj } from './http'
import { resolveBirthday } from '../lib/birthday/date'
import type { BirthdayDay, BirthdayReport } from '../lib/birthday/types'
import type { BirthdayStoryResult } from '../lib/birthday/story'
import type { BirthdayAiEventsResult } from '../lib/birthday/aiEvents'
import { tehranToday } from '../data/festivals/upcoming'

/** BIRTHDAY_LOG=off turns the log off (a staging copy, a load test); every other run keeps it. */
const logging = () => (process.env.BIRTHDAY_LOG ?? '').trim().toLowerCase() !== 'off'

/** The request facts the log may keep. A Telegram id only from initData whose signature the server checked. */
function lookupFacts(initData: unknown): BirthdayRequestFacts {
  const f = facts()
  let telegramUserId: number | null = null
  if (typeof initData === 'string' && initData) {
    const r = verifyInitData(initData.slice(0, 9000), process.env.TELEGRAM_BOT_TOKEN, { nowSec: Math.floor(Date.now() / 1000) })
    if (r.ok && r.data.user) telegramUserId = r.data.user.id
  }
  return { ...f, acceptLanguage: getRequestHeader('accept-language') ?? undefined, country: getRequestHeader('cf-ipcountry') ?? undefined, telegramUserId }
}

/** Everything the site's data holds for a birthday; null for a day that does not exist. */
export const getBirthdayDay = createServerFn({ method: 'GET' })
  .validator((d: { birthday: unknown }) => ({ birthday: obj<{ birthday?: unknown }>(d).birthday ?? null }))
  .handler(async ({ data }): Promise<BirthdayDay | null> => {
    const today = tehranToday(new Date())
    const b = resolveBirthday(data.birthday, today)
    return b ? birthdayDay(b, today) : null
  })

type LookupIn = { birthday: unknown; client?: unknown; source?: string; initData?: string }
export const recordBirthdayLookup = createServerFn({ method: 'POST' })
  .validator((d: LookupIn) => obj<LookupIn>(d))
  .handler(async ({ data }) => guard(async (s): Promise<{ id: number | null }> => {
    checkCsrf()
    if (!logging()) return { id: null }
    return s.recordBirthdayLookup(await current(s), data, lookupFacts(data.initData))
  }))

type ShareIn = { id: number; method: 'web_share' | 'copy' | 'telegram' }
export const markBirthdayShared = createServerFn({ method: 'POST' })
  .validator((d: ShareIn) => obj<ShareIn>(d))
  .handler(async ({ data }) => guard(async (s): Promise<{ marked: boolean }> => {
    checkCsrf()
    return s.markBirthdayShared(data, facts())
  }))

export const adminBirthdayReport = createServerFn({ method: 'POST' })
  .validator((d: { limit?: number; offset?: number }) => obj<{ limit?: number; offset?: number }>(d))
  .handler(async ({ data }) => guard(async (s): Promise<BirthdayReport> => s.birthdayReport(await current(s), data)))

export const adminBirthdayCsv = createServerFn({ method: 'POST' })
  .handler(async () => guard(async (s): Promise<{ csv: string; rows: number }> => s.birthdayCsv(await current(s))))

/** «روایت هوش مصنوعی»: generated later than the page, grounded on the day's sourced facts; never throws to the page. */
export const getBirthdayStory = createServerFn({ method: 'POST' })
  .validator((d: { birthday: unknown }) => ({ birthday: obj<{ birthday?: unknown }>(d).birthday ?? null }))
  .handler(async ({ data }) => guard(async (s): Promise<BirthdayStoryResult> => {
    checkCsrf()
    try {
      return await s.birthdayStory(data, facts())
    } catch {
      return { ok: false, reason: 'unavailable' }
    }
  }))

/** «بیشتر از این روز»: more events of the day written by the AI from its own knowledge, labelled unverified on the
 * page; never throws to the page. */
export const getBirthdayAiEvents = createServerFn({ method: 'POST' })
  .validator((d: { birthday: unknown }) => ({ birthday: obj<{ birthday?: unknown }>(d).birthday ?? null }))
  .handler(async ({ data }) => guard(async (s): Promise<BirthdayAiEventsResult> => {
    checkCsrf()
    try {
      return await s.birthdayAiEvents(data, facts())
    } catch {
      return { ok: false, reason: 'unavailable' }
    }
  }))
