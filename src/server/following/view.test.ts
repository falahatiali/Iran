import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { DayEntry } from '../../lib/daily/types'
import { buildIndex } from './anniversaries'
import { createCatalog } from './catalog'
import { followingView, VIEW_LIMITS } from './view'

const entry = (id: string, href: string, y: number, m: number, d: number, title = id): DayEntry => ({ id, y, m, d, when: `${d}/${m}/${y}`, exactDay: true, title, kind: 'event', href, page: 'صفحه', sources: [{ title: 'منبع' }] })
const index = buildIndex([
  entry('a', '/king/reza-shah', 1936, 1, 8, 'کشف حجاب'),
  entry('b', '/king/reza-shah', 1925, 12, 15, 'تاج‌گذاری'),
  entry('c', '/king/mohammad-reza-shah', 1979, 1, 16),
  entry('d', '/king/mohammad-reza-shah', 1941, 12, 1),
  entry('e', '/event/mashruteh', 1906, 8, 5, 'فرمان مشروطه'),
], [], {})
const catalog = createCatalog(index)
const today = { y: 2026, m: 12, d: 10 }

test('upcoming: soonest first, each once, with its Solar Hijri day and which anniversary it is', () => {
  const v = followingView(['king:reza-shah', 'dynasty:pahlavis'], today, catalog, index)
  assert.deepEqual(v.upcoming.map((o) => [o.title, o.days]), [['تاج‌گذاری', 5], ['کشف حجاب', 29], ['c', 37], ['d', 356]])
  const crown = v.upcoming[0]
  assert.equal(crown.on, '2026-12-15')
  assert.equal(crown.label.jalali, '۲۴ آذر ۱۴۰۵')
  assert.equal(crown.nth, 101)
  assert.deepEqual(crown.via, ['king:reza-shah', 'dynasty:pahlavis'], 'brought by both followed entries')
  assert.equal(v.today.jalali, '۱۹ آذر ۱۴۰۵')
})

test('recent: the last few weeks only, latest first', () => {
  const v = followingView(['dynasty:pahlavis'], today, catalog, index)
  assert.deepEqual(v.recent.map((o) => [o.title, o.days]), [['d', -9]])
  assert.ok(v.recent.every((o) => o.days < 0 && o.days >= -VIEW_LIMITS.recentDays))
})

test('unknown keys are skipped; a short list gets suggestions, none already followed', () => {
  const v = followingView(['king:nobody', 'event:mashruteh'], today, catalog, index)
  assert.deepEqual(v.followed.map((f) => f.key), ['event:mashruteh'])
  assert.ok(v.suggestions.every((s) => s.key !== 'event:mashruteh'))
  const empty = followingView([], today, catalog, index)
  assert.deepEqual(empty.followed, [])
  assert.deepEqual(empty.upcoming, [])
  assert.ok(empty.suggestions.length > 0)
})

test('three or more followed: no suggestions', () => {
  const v = followingView(['king:reza-shah', 'king:mohammad-reza-shah', 'event:mashruteh'], today, catalog, index)
  assert.deepEqual(v.suggestions, [])
})

test('an entry with no exact day is still listed, with nothing upcoming', () => {
  const v = followingView(['king:cyrus-ii'], today, catalog, index)
  assert.equal(v.followed[0].anniversaries, 0)
  assert.deepEqual(v.upcoming, [])
})
