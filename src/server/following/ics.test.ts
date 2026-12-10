import assert from 'node:assert/strict'
import { test } from 'node:test'
import { escapeText, foldLine, renderCalendar, stampOf } from './ics'

const octets = (s: string) => new TextEncoder().encode(s).length

test('TEXT escaping (RFC 5545 §3.3.11)', () => {
  assert.equal(escapeText('a,b;c\\d\ne'), 'a\\,b\\;c\\\\d\\ne')
  assert.equal(escapeText('ایران، ۱۹۰۶'), 'ایران، ۱۹۰۶', 'the Persian comma is not escaped')
})

test('folding: no line over 75 octets, never inside a character, and unfolding gives the line back', () => {
  const line = `SUMMARY:${'کشف حجاب · رضاشاه پهلوی '.repeat(12)}`
  const folded = foldLine(line)
  for (const l of folded.split('\r\n')) assert.ok(octets(l) <= 75, `${octets(l)} octets`)
  assert.equal(folded.replace(/\r\n /g, ''), line)
  assert.equal(foldLine('VERSION:2.0'), 'VERSION:2.0')
})

test('a calendar of yearly all-day events', () => {
  const ics = renderCalendar({
    prodId: '-//test//EN', name: 'آزمون', description: 'd', stamp: new Date(Date.UTC(2026, 11, 10, 8, 30, 5)), refreshHours: 24,
    events: [{ uid: 'a@x', month: 12, day: 31, summary: 'S', description: 'D', url: 'https://x/a' }, { uid: 'b@x', month: 2, day: 29, summary: 'T', description: 'E' }],
  })
  assert.ok(ics.endsWith('END:VCALENDAR\r\n'))
  assert.ok(!/[^\r]\n/.test(ics), 'every line ends in CRLF')
  const lines = ics.split('\r\n')
  assert.equal(lines[0], 'BEGIN:VCALENDAR')
  for (const want of ['VERSION:2.0', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:آزمون', 'REFRESH-INTERVAL;VALUE=DURATION:PT24H']) assert.ok(lines.includes(want), want)
  assert.equal(lines.filter((l) => l === 'BEGIN:VEVENT').length, 2)
  assert.equal(lines.filter((l) => l === 'RRULE:FREQ=YEARLY').length, 2)
  assert.ok(lines.includes('DTSTART;VALUE=DATE:20001231') && lines.includes('DTEND;VALUE=DATE:20010101'), 'the day after 31 December is in the next year')
  assert.ok(lines.includes('DTSTART;VALUE=DATE:20000229'), '29 February is a valid start in the base year')
  assert.ok(lines.includes('DTSTAMP:20261210T083005Z'))
  assert.ok(lines.includes('URL:https://x/a'))
  assert.equal(stampOf(new Date(Date.UTC(2026, 0, 2, 3, 4, 5))), '20260102T030405Z')
})
