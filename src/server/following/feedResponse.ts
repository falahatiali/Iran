/* The HTTP answer of /calendar/anniversaries.ics: the feed as text/calendar, cacheable by anyone (it depends only on
 * its URL). Never an error: a link with nothing valid in it is an empty, valid calendar. */
import { SITE_URL } from '../../lib/seo'
import { anniversaryIndex } from './anniversaries'
import { followCatalog } from './catalog'
import { anniversaryFeed } from './feed'

export function feedResponse(url: URL, now = new Date()): Response {
  const body = anniversaryFeed({ f: url.searchParams.get('f') }, { catalog: followCatalog(), index: anniversaryIndex(), siteUrl: SITE_URL, now })
  return new Response(body, {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': 'inline; filename="iiraan-anniversaries.ics"',
      // calendars poll it daily (REFRESH-INTERVAL); the edge may keep a copy for a few hours
      'Cache-Control': 'public, max-age=3600, s-maxage=21600',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
