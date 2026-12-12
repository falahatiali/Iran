/* «هر جمعه یک قسمت»: a journey as a calendar (RFC 5545), one all-day event each Friday, every one linking to its
 * page. The text of an event is the page's own title and line (src/server/journeys.ts); the dates are the reader's. */
import type { Journey } from '../journeys'
import { fridays, ymdKey, type Ymd } from '../../lib/season/season'
import { escapeText, foldLine } from '../following/ics'

const compact = (d: Ymd) => ymdKey(d).replaceAll('-', '')
const nextDay = (d: Ymd): Ymd => { const t = new Date(Date.UTC(d.y, d.m - 1, d.d + 1)); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() } }

export function seasonFeed(journey: Journey, from: Ymd, siteUrl: string, now: Date): string {
  const stamp = `${now.toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`
  const days = fridays(from, journey.steps.length)
  const events = journey.steps.flatMap((s, i) => [
    'BEGIN:VEVENT',
    `UID:season-${journey.slug}-${i + 1}@iiraan.com`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${compact(days[i])}`,
    `DTEND;VALUE=DATE:${compact(nextDay(days[i]))}`,
    `SUMMARY:${escapeText(`${journey.title}، ${journey.unit} ${i + 1}: ${s.title}`)}`,
    `DESCRIPTION:${escapeText(s.blurb)}`,
    `URL:${siteUrl}${s.path}`,
    'TRANSP:TRANSPARENT',
    'END:VEVENT',
  ])
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//iiraan.com//season//FA', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeText(journey.title)}`,
    `X-WR-CALDESC:${escapeText(`هر جمعه یک ${journey.unit}: ${journey.pitch}`)}`,
    ...events,
    'END:VCALENDAR',
  ]
  return `${lines.map(foldLine).join('\r\n')}\r\n`
}
