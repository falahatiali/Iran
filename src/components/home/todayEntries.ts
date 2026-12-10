/* Today's on-this-day entries, fetched once per page for the leaf and the «تازه» card. Today is Tehran's day, as on
 * /today, so the leaf matches that page. */
import { tehranToday } from '../../lib/daily/calendar'
import type { OnThisDay } from '../../lib/daily/types'
import { getOnThisDay } from '../../server/dailyApi'

let cache: { key: string; p: Promise<OnThisDay | null> } | null = null

export function todayEntries(): Promise<OnThisDay | null> {
  const t = tehranToday()
  const key = `${t.m}-${t.d}`
  if (!cache || cache.key !== key) cache = { key, p: getOnThisDay({ data: { m: t.m, d: t.d } }).catch(() => null) }
  return cache.p
}
