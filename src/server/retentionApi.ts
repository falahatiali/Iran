/* HTTP edge of the return-visit features around «تولد تو در تاریخ ایران». The discovery features (birth year,
 * birthday twin, countdown, compare, daily quiz) are public reads: no account, no session, the same answer for
 * everyone. Rules live in ./retention/*. */
import { createServerFn } from '@tanstack/react-start'
import { tehranToday } from '../data/festivals/upcoming'
import { obj } from './http'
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
