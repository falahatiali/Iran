/* The anniversary calendar: the days of the followed entries in a link (`?f=king:reza-shah~event:mashruteh`), or,
 * with no list, every day the site's data holds («سالگردهای تاریخ ایران»). The list is plain: it names public pages
 * only, and nothing about the reader is stored or needed. Unknown or malformed keys are skipped, never an error. */
import { cleanFollowKeys, type FollowKey } from '../../lib/following/keys'
import type { Anniversary } from '../../lib/following/types'
import type { AnniversaryIndex } from './anniversaries'
import type { FollowCatalog } from './catalog'
import { renderCalendar, type IcsEvent } from './ics'

export const FEED_REFRESH_HOURS = 24

export interface FeedRequest { f?: string | null }

/** the keys of a feed link that name something followable; null when the link has no list (the whole calendar) */
export function feedKeys(req: FeedRequest, catalog: FollowCatalog): FollowKey[] | null {
  if (req.f == null) return null
  return cleanFollowKeys(req.f).filter((k) => catalog.has(k))
}

const uidOf = (a: Anniversary, host: string) => `${a.id.replace(/[^A-Za-z0-9:._~-]/g, (c) => encodeURIComponent(c))}@${host}`

export function anniversaryEvent(a: Anniversary, siteUrl: string): IcsEvent {
  const url = `${siteUrl}${a.href}`
  const summary = a.title.includes(a.page) ? a.title : `${a.title} · ${a.page}`
  const description = [
    `تاریخ در منبع: ${a.when}`,
    `در صفحهٔ «${a.page}»: ${url}`,
    ...a.sources.map((s) => `منبع: ${s.title}${s.url ? ` ${s.url}` : ''}`),
  ].join('\n')
  return { uid: uidOf(a, new URL(siteUrl).host), month: a.m, day: a.d, summary, description, url }
}

export function anniversaryFeed(req: FeedRequest, deps: { catalog: FollowCatalog; index: AnniversaryIndex; siteUrl: string; now: Date }): string {
  const keys = feedKeys(req, deps.catalog)
  const days = keys === null ? deps.index.all : [...new Map(keys.flatMap((k) => deps.index.of(k)).map((a) => [a.id, a])).values()]
  return renderCalendar({
    prodId: '-//iiraan.com//Anniversaries//FA',
    name: keys === null ? 'سالگردهای تاریخ ایران' : 'دنبال‌شده‌های من در تاریخ ایران',
    description: 'روزهای دقیق و منبع‌دار از داده‌های سایت تاریخ ایران، هر سال در همان روز؛ هر رویداد با تاریخش همان‌گونه که منبع نوشته و با منبعش.',
    stamp: deps.now,
    refreshHours: FEED_REFRESH_HOURS,
    events: days.map((a) => anniversaryEvent(a, deps.siteUrl)),
  })
}
