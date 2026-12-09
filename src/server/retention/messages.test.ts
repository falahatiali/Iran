import assert from 'node:assert/strict'
import { test } from 'node:test'
import { birthdayMessage, confirmMail, dailyMessage } from './messages'
import { dailyPick } from './content'
import type { DayHighlights } from '../../lib/retention/compare'

const day: DayHighlights = {
  key: '05-17', labels: { jalali: '۱۷ مرداد', gregorian: '۸ اوت' }, match: 'near',
  events: [{ id: 'x', y: 1953, title: 'رویداد <b>ساختگی</b> & آزمایشی', page: 'صفحه', href: '/x', sources: [{ title: 'منبع یک' }] }],
  festival: null, twin: { id: 'Q1', name: 'نام', role: 'نقش', match: 'jalali' },
}

test('birthday: every event with its first source, the honest "nearest" note, the twin, Telegram-safe HTML', () => {
  const m = birthdayMessage({ siteUrl: 'https://iiraan.test', day, unsubscribe: 'https://iiraan.test/remind/stop?t=a.b' })
  assert.match(m.text, /منبع: منبع یک/)
  assert.match(m.text, /نزدیک‌ترین‌اند/)
  assert.match(m.text, /هم‌زادروز تو: نام، نقش/)
  assert.ok(m.text.includes('https://iiraan.test/birthday/05-17'))
  assert.ok(m.telegram.includes('رویداد &lt;b&gt;ساختگی&lt;/b&gt; &amp; آزمایشی'), 'data never becomes markup')
  assert.ok(!m.html.includes('<b>ساختگی'))
  assert.ok(m.telegram.includes('href="https://iiraan.test/remind/stop?t=a.b"'))
})

test('daily: one sourced event, the same one for a date every time', () => {
  const pick = dailyPick({ y: 2026, m: 12, d: 9 })
  assert.ok(pick)
  assert.deepEqual(dailyPick({ y: 2026, m: 12, d: 9 }), pick)
  const m = dailyMessage({ siteUrl: 'https://iiraan.test', pick, label: { weekday: 'چهارشنبه', jalali: '۱۸ آذر ۱۴۰۵' }, unsubscribe: 'https://iiraan.test/remind/stop?t=a.b' })
  assert.ok(m.subject.startsWith('امروز در تاریخ ایران: '))
  assert.ok(m.text.includes(pick.entry.title))
  if (pick.entry.sources[0]) assert.ok(m.text.includes(`منبع: ${pick.entry.sources[0].title}`))
  assert.ok(m.telegram.includes('https://iiraan.test/today'))
})

test('dailyPick: nothing to send when the data has nothing near the day', () => {
  assert.equal(dailyPick({ y: 2026, m: 1, d: 1 }, { match: 'none', entries: [] }), null)
})

test('confirm mail names the day and says nothing is kept until the click', () => {
  const m = confirmMail({ siteUrl: 'https://iiraan.test', kind: 'birthday', link: 'https://iiraan.test/remind/confirm?t=a.b', m: 12, d: 30, ttlDays: 7 })
  assert.match(m.text, /۳۰ اسفند/)
  assert.match(m.text, /نگه داشته نمی‌شود/)
  assert.ok(m.text.includes('https://iiraan.test/remind/confirm?t=a.b'))
})
