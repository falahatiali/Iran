import assert from 'node:assert/strict'
import { test } from 'node:test'
import { calendarLinks, feedUrl } from './calendarLinks'

test('the feed of a list, or of everything', () => {
  assert.equal(feedUrl('https://iiraan.com/'), 'https://iiraan.com/calendar/anniversaries.ics')
  assert.equal(feedUrl('https://iiraan.com', ['king:reza-shah', 'event:28-mordad']), 'https://iiraan.com/calendar/anniversaries.ics?f=king:reza-shah~event:28-mordad')
})

test('subscribe by webcal or Google Calendar, or download the same feed', () => {
  const l = calendarLinks('https://iiraan.com', ['king:reza-shah'])
  assert.equal(l.webcal, 'webcal://iiraan.com/calendar/anniversaries.ics?f=king:reza-shah')
  assert.equal(l.download, 'https://iiraan.com/calendar/anniversaries.ics?f=king:reza-shah')
  const g = new URL(l.google)
  assert.equal(g.origin, 'https://calendar.google.com')
  assert.equal(g.searchParams.get('cid'), l.webcal)
})
