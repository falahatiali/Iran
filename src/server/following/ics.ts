/* A minimal iCalendar writer (RFC 5545) for yearly, all-day anniversaries. Pure.
 *  - each day is an all-day VEVENT (DTSTART/DTEND as DATE) repeating every year (RRULE:FREQ=YEARLY);
 *  - DTSTART is in a fixed leap year (2000), since many days lie before any year a calendar can show, and so that
 *    29 February is a valid start; such a day then repeats in leap years only, as the RFC says (§3.3.10);
 *  - TEXT values are escaped (§3.3.11) and lines folded at 75 octets without splitting a character (§3.1);
 *  - lines end in CRLF. */

export interface IcsEvent {
  /** stable across feeds and years: calendars update an event by its UID */
  uid: string
  month: number
  day: number
  summary: string
  description: string
  url?: string
}

export interface IcsCalendar {
  prodId: string
  name: string
  description: string
  /** DTSTAMP of every event: when this copy of the feed was made */
  stamp: Date
  /** how often a subscribed calendar should check for changes */
  refreshHours: number
  events: IcsEvent[]
}

const BASE_YEAR = 2000
const FOLD_AT = 75
const encoder = new TextEncoder()

/** TEXT escaping: backslash, semicolon, comma and line breaks */
export const escapeText = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')

/** one content line, folded: no physical line longer than 75 octets, continuation lines starting with a space */
export function foldLine(line: string): string {
  const out: string[] = []
  let cur = ''
  let size = 0
  for (const ch of line) {
    const n = encoder.encode(ch).length
    // the first line holds 75 octets; continuation lines 74 after their leading space
    if (size + n > (out.length ? FOLD_AT - 1 : FOLD_AT)) { out.push(cur); cur = ''; size = 0 }
    cur += ch
    size += n
  }
  out.push(cur)
  return out.join('\r\n ')
}

const pad = (n: number, w = 2) => String(n).padStart(w, '0')
const date = (d: Date) => `${pad(d.getUTCFullYear(), 4)}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}`
export const stampOf = (d: Date) => `${date(d)}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`

function vevent(e: IcsEvent, stamp: string): string[] {
  const start = new Date(Date.UTC(BASE_YEAR, e.month - 1, e.day))
  const end = new Date(start.getTime() + 86_400_000)
  return [
    'BEGIN:VEVENT',
    `UID:${e.uid}`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${date(start)}`,
    `DTEND;VALUE=DATE:${date(end)}`,
    'RRULE:FREQ=YEARLY',
    `SUMMARY:${escapeText(e.summary)}`,
    `DESCRIPTION:${escapeText(e.description)}`,
    ...(e.url ? [`URL:${e.url}`] : []),
    'TRANSP:TRANSPARENT',
    'END:VEVENT',
  ]
}

export function renderCalendar(c: IcsCalendar): string {
  const stamp = stampOf(c.stamp)
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:${c.prodId}`,
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeText(c.name)}`,
    `X-WR-CALDESC:${escapeText(c.description)}`,
    `REFRESH-INTERVAL;VALUE=DURATION:PT${c.refreshHours}H`,
    `X-PUBLISHED-TTL:PT${c.refreshHours}H`,
    ...c.events.flatMap((e) => vevent(e, stamp)),
    'END:VCALENDAR',
  ]
  return `${lines.map(foldLine).join('\r\n')}\r\n`
}
