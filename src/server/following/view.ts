/* «دنبال‌شده‌ها» for one list of keys on one Tehran day: the anniversaries coming up, those just passed, the followed
 * entries with their related pages, and suggestions. Pure: the catalog, the index and the day come in. */
import { dualLabel, isoDate, type YMD } from '../../lib/daily/calendar'
import type { FollowKey } from '../../lib/following/keys'
import { anniversaryNumber, daysBetween, occurrence } from '../../lib/following/occurrence'
import type { Anniversary, FollowedEntry, FollowingView, Occurrence } from '../../lib/following/types'
import type { AnniversaryIndex } from './anniversaries'
import type { FollowCatalog } from './catalog'

export const VIEW_LIMITS = { upcoming: 40, recent: 8, recentDays: 30, suggestions: 6 } as const

function at(a: Anniversary, day: YMD, today: YMD, via: FollowKey[]): Occurrence {
  return { ...a, on: isoDate(day), label: dualLabel(day), days: daysBetween(today, day), nth: anniversaryNumber(a.y, day.y), via }
}

/** each anniversary once, with every followed entry that brings it */
function gather(keys: readonly FollowKey[], index: AnniversaryIndex): { a: Anniversary; via: FollowKey[] }[] {
  const by = new Map<string, { a: Anniversary; via: FollowKey[] }>()
  for (const key of keys) for (const a of index.of(key)) {
    const g = by.get(a.id)
    if (g) g.via.push(key)
    else by.set(a.id, { a, via: [key] })
  }
  return [...by.values()]
}

export function followingView(raw: readonly FollowKey[], today: YMD, catalog: FollowCatalog, index: AnniversaryIndex): FollowingView {
  const followed = raw.map((k) => catalog.followed(k)).filter((f): f is FollowedEntry => !!f)
  const keys = followed.map((f) => f.key)
  const all = gather(keys, index)
  const upcoming = all.map(({ a, via }) => at(a, occurrence(a.m, a.d, today, 1), today, via))
    .sort((x, y) => x.days - y.days || x.y - y.y).slice(0, VIEW_LIMITS.upcoming)
  const recent = all.map(({ a, via }) => at(a, occurrence(a.m, a.d, today, -1), today, via))
    .filter((o) => o.days < 0 && o.days >= -VIEW_LIMITS.recentDays)
    .sort((x, y) => y.days - x.days || x.y - y.y).slice(0, VIEW_LIMITS.recent)
  return {
    today: dualLabel(today),
    followed,
    upcoming,
    recent,
    suggestions: followed.length < 3 ? catalog.suggestions(new Set(keys), VIEW_LIMITS.suggestions) : [],
  }
}
