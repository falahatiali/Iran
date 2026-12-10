/* The HTTP answer of /calendar/anniversaries.ics: the feed as text/calendar. It depends only on its URL, so anyone may
 * cache it (Cache-Control: nitro.config.ts). Never an error: a link with nothing valid in it is an empty, valid calendar. */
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
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
