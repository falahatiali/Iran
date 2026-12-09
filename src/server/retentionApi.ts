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
