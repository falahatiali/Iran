/* The HTTP answer of /calendar/season.ics. An unknown journey is a 404; a missing or odd `from` means the next Friday. */
import { SITE_URL } from '../../lib/seo'
import { fridayOnOrAfter, parseFrom, toYmd } from '../../lib/season/season'
import { buildJourneys } from '../journeys'
import { seasonFeed } from './feed'

export function seasonResponse(url: URL, now = new Date()): Response {
  const journey = buildJourneys().find((j) => j.slug === url.searchParams.get('s'))
  if (!journey) return new Response('not found', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
  const from = parseFrom(url.searchParams.get('from'), now.getTime()) ?? fridayOnOrAfter(toYmd(now.getTime()))
  return new Response(seasonFeed(journey, from, SITE_URL, now), {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': `inline; filename="iiraan-${journey.slug}.ics"`,
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
