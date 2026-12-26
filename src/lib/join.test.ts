import { test } from 'node:test'
import assert from 'node:assert/strict'
import { EMPTY_JOIN, isFounder, JOIN_RULES, joinText, mayOffer, parseJoinMemory, parseJoinPending } from './join'

const NOW = Date.UTC(2026, 11, 26)

test('only a guest whose session is known is offered an account', () => {
  assert.equal(mayOffer(EMPTY_JOIN, NOW, '/dynasty/achaemenid', false), true)
  assert.equal(mayOffer(EMPTY_JOIN, NOW, '/dynasty/achaemenid', true), false)
  assert.equal(mayOffer(EMPTY_JOIN, NOW, '/dynasty/achaemenid', null), false)
})

test('the account pages, the panel, the admin and the Mini App are never interrupted', () => {
  for (const p of ['/account/login', '/admin', '/admin/users', '/me', '/tg', '/tg/quiz']) assert.equal(mayOffer(EMPTY_JOIN, NOW, p, false), false, p)
  assert.equal(mayOffer(EMPTY_JOIN, NOW, '/medals', false), true)
})

test('a closed offer rests a week, a passed one a day', () => {
  assert.equal(mayOffer({ shownAt: NOW - 1000, closedAt: 0 }, NOW, '/', false), false)
  assert.equal(mayOffer({ shownAt: NOW - JOIN_RULES.afterShown, closedAt: 0 }, NOW, '/', false), true)
  assert.equal(mayOffer({ shownAt: NOW - 3 * 86_400_000, closedAt: NOW - 3 * 86_400_000 }, NOW, '/', false), false)
  assert.equal(mayOffer({ shownAt: NOW - 8 * 86_400_000, closedAt: NOW - 8 * 86_400_000 }, NOW, '/', false), true)
})

test('a broken memory is an empty one', () => {
  assert.deepEqual(parseJoinMemory('{'), EMPTY_JOIN)
  assert.deepEqual(parseJoinMemory(null), EMPTY_JOIN)
  assert.deepEqual(parseJoinMemory('{"shownAt":"x","closedAt":-4}'), EMPTY_JOIN)
  assert.deepEqual(parseJoinMemory('{"shownAt":5,"closedAt":7}'), { shownAt: 5, closedAt: 7 })
})

test('the offer names what was earned', () => {
  assert.match(joinText('stamp', 'هخامنشیان').head, /«هخامنشیان»/)
  assert.equal(joinText('stamp').head, 'نخستین مُهرت را گرفتی.')
  assert.match(joinText('riddle').head, /چیستان/)
  assert.match(joinText('streak').head, /سه روز/)
})

test('a sign-in counts for the offer only within the hour', () => {
  const p = (at: number, extra = {}) => JSON.stringify({ why: 'stamp', how: 'google', at, ...extra })
  assert.deepEqual(parseJoinPending(p(NOW - 60_000), NOW), { why: 'stamp', how: 'google', at: NOW - 60_000 })
  assert.equal(parseJoinPending(p(NOW - 2 * 3600_000), NOW), null)
  assert.equal(parseJoinPending(p(NOW + 5000), NOW), null)
  assert.equal(parseJoinPending(p(NOW, { why: 'Not Ok' }), NOW), null)
  assert.equal(parseJoinPending(p(NOW, { why: 'wall-notebook' }), NOW)?.why, 'wall-notebook')
  assert.equal(parseJoinPending('nope', NOW), null)
})

test('the first thousand members are founders', () => {
  assert.equal(isFounder(1), true)
  assert.equal(isFounder(1000), true)
  assert.equal(isFounder(1001), false)
  assert.equal(isFounder(0), false)
  assert.equal(isFounder(null), false)
})
