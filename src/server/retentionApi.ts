/* HTTP edge of the return-visit features around «تولد تو در تاریخ ایران». The discovery features (birth year,
 * birthday twin, countdown, compare, daily quiz) are public reads: no account, no session, the same answer for
 * everyone. The reminders («یادآوری تولد», «امروز در تاریخ ایران») never need a site account either: email by
 * double opt-in, Telegram by the Mini App's signed launch data. Rules live in ./retention/*. */
import { createServerFn } from '@tanstack/react-start'
import { tehranToday } from '../data/festivals/upcoming'
import { getRequestHeader } from '@tanstack/react-start/server'
import { checkCsrf, current, facts, guard, obj, service } from './http'
import { AppError } from './comments/errors'
import { verifyInitData } from './telegram/initData'
import { miniAppBase } from '../lib/telegram/links'
import { NO_REMINDERS, type ReminderKind, type ReminderOptions, type TelegramReminders } from '../lib/retention/remind'
import { yearInHistory } from './retention/birthYear'
import { parseYearQuery, type YearInHistory } from '../lib/retention/year'
import { twinsOn } from './retention/twins'
import type { TwinsResult } from '../lib/retention/twin'
import { fromKey } from '../lib/birthday/date'
import { dailyQuiz, judgeQuiz, playableDay } from './retention/quiz'
import type { DailyQuiz, QuizVerdict } from '../lib/retention/quiz'
import { compareColumns } from './retention/compare'
import { parseCompare, type CompareColumn } from '../lib/retention/compare'

/** Sourced events of one year (Solar Hijri or Gregorian); null for a year outside the accepted range. */
export const getBirthYear = createServerFn({ method: 'GET' })
  .validator((d: { y?: unknown; c?: unknown }) => obj<{ y?: unknown; c?: unknown }>(d))
  .handler(async ({ data }): Promise<YearInHistory | null> => {
    const q = parseYearQuery(data, tehranToday(new Date()).y)
    return q ? yearInHistory(q) : null
  })

/** The notable Iranians born on a Solar Hijri day (MM-DD), or the nearest ones; null for a day that does not exist. */
export const getTwins = createServerFn({ method: 'GET' })
  .validator((d: { key?: unknown }) => obj<{ key?: unknown }>(d))
  .handler(async ({ data }): Promise<TwinsResult | null> => {
    const b = fromKey(String(data.key ?? ''), tehranToday(new Date()))
    return b ? twinsOn(b) : null
  })

/** «آزمونک روز»: the question of a Tehran day (never one after today); no answer in it. */
export const getDailyQuiz = createServerFn({ method: 'GET' })
  .validator((d: { date?: unknown }) => ({ date: obj<{ date?: unknown }>(d).date }))
  .handler(async ({ data }): Promise<DailyQuiz | null> => {
    const day = playableDay(data.date)
    return day ? dailyQuiz(day) : null
  })

/** The verdict on one pick, with the right year and its source. */
export const judgeDailyQuiz = createServerFn({ method: 'GET' })
  .validator((d: { date?: unknown; choice?: unknown }) => obj<{ date?: unknown; choice?: unknown }>(d))
  .handler(async ({ data }): Promise<QuizVerdict | null> => {
    const day = playableDay(data.date)
    const choice = Number(data.choice)
    return day && Number.isInteger(choice) ? judgeQuiz(day, choice) : null
  })

/** «تولدهای ما»: a column for each person in the link (2 to 5); null for a malformed link. Nothing is stored. */
export const getCompare = createServerFn({ method: 'GET' })
  .validator((d: { p?: unknown }) => ({ p: obj<{ p?: unknown }>(d).p }))
  .handler(async ({ data }): Promise<CompareColumn[] | null> => {
    const people = parseCompare(data.p)
    return people ? compareColumns(people, tehranToday(new Date())) : null
  })

/* ---------------- reminders ---------------- */

/** Which reminder channels are on; every failure reads as "none", so the forms simply stay hidden. */
export const getReminderOptions = createServerFn({ method: 'GET' }).handler(async (): Promise<ReminderOptions> => {
  try {
    const c = (await service()).reminderChannels()
    return { ...c, miniApp: c.telegram ? miniAppBase(process.env.TELEGRAM_MINIAPP_URL) : null }
  } catch {
    return NO_REMINDERS
  }
})

type ReminderIn = { kind?: ReminderKind; email?: string; m?: number; d?: number }
export const requestReminder = createServerFn({ method: 'POST' })
  .validator((d: ReminderIn) => obj<ReminderIn>(d))
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return s.requestReminder(data, facts()) }))

/** The confirm and unsubscribe links open a page that calls these from its script, so a mail scanner that only
 * fetches the link changes nothing. */
export const confirmReminder = createServerFn({ method: 'POST' })
  .validator((d: { t?: string }) => obj<{ t?: string }>(d))
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return s.confirmReminder(data.t) }))

export const stopReminder = createServerFn({ method: 'POST' })
  .validator((d: { t?: string }) => obj<{ t?: string }>(d))
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return s.stopReminder(data.t) }))

/** The Telegram user id, only from initData whose signature checks out. The Mini App may run in a frame where our
 * cookies are not sent, so the signed initData is the whole proof (as in telegramApi.ts); calls the browser marks
 * as coming from another site are refused. */
function telegramUser(initData: unknown): number | null {
  const site = getRequestHeader('sec-fetch-site')
  if (site && site !== 'same-origin' && site !== 'none') throw new AppError('csrf')
  if (typeof initData !== 'string' || !initData) return null
  const r = verifyInitData(initData.slice(0, 9000), process.env.TELEGRAM_BOT_TOKEN, { nowSec: Math.floor(Date.now() / 1000) })
  return r.ok && r.data.user ? r.data.user.id : null
}

export const getTelegramReminders = createServerFn({ method: 'POST' })
  .validator((d: { initData?: string }) => obj<{ initData?: string }>(d))
  .handler(async ({ data }) => guard(async (s): Promise<TelegramReminders> => s.telegramReminders(telegramUser(data.initData))))

type TelegramIn = { initData?: string; kind?: ReminderKind; on?: boolean; m?: number; d?: number }
export const setTelegramReminder = createServerFn({ method: 'POST' })
  .validator((d: TelegramIn) => obj<TelegramIn>(d))
  .handler(async ({ data }) => guard(async (s): Promise<TelegramReminders> => s.setTelegramReminder(data, telegramUser(data.initData), facts())))

export const adminRetentionStats = createServerFn({ method: 'POST' })
  .handler(async () => guard(async (s) => s.retentionStats(await current(s))))
