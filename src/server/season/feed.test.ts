import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildJourneys } from '../journeys'
import { seasonFeed } from './feed'
import { seasonResponse } from './response'

const now = new Date(Date.UTC(2026, 11, 12, 8))

test('one all-day event a Friday, each linking to its page', () => {
  const j = buildJourneys().find((x) => x.slug === 'cyrus-to-pahlavi')!
  const ics = seasonFeed(j, { y: 2026, m: 12, d: 18 }, 'https://iiraan.com', now)
  assert.equal(ics.split('BEGIN:VEVENT').length - 1, j.steps.length)
  assert.match(ics, /DTSTART;VALUE=DATE:20261218/)
  assert.match(ics, /DTSTART;VALUE=DATE:20261225/)
  assert.match(ics, /DTEND;VALUE=DATE:20261219/)
  assert.match(ics, /URL:https:\/\/iiraan\.com\/king\/cyrus-ii/)
  assert.ok(ics.endsWith('END:VCALENDAR\r\n'))
  for (const line of ics.split('\r\n')) assert.ok(new TextEncoder().encode(line).length <= 75, `line too long: ${line.slice(0, 30)}`)
})

test('the response: 404 for an unknown journey, the next Friday when from is missing', async () => {
  assert.equal(seasonResponse(new URL('https://iiraan.com/calendar/season.ics?s=nope'), now).status, 404)
  const ok = seasonResponse(new URL('https://iiraan.com/calendar/season.ics?s=shahnameh-19'), now)
  assert.equal(ok.status, 200)
  assert.match(ok.headers.get('Content-Type')!, /text\/calendar/)
  assert.match(await ok.text(), /DTSTART;VALUE=DATE:20261218/)
})
