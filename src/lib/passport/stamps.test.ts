import assert from 'node:assert/strict'
import { test } from 'node:test'
import { LOOK, READ, isEngaged, parseStampId, quizStamps, stampForPath, stampKind, stampSlug } from './stamps'

test('stamp ids: dynasty, ruler and the daily stamps parse; anything else is refused', () => {
  for (const ok of ['dynasty:achaemenids', 'figure:cyrus-ii', 'birthday', 'today', 'quiz', 'quiz-week']) assert.equal(parseStampId(ok), ok)
  for (const bad of ['dynasty:', 'figure:Cyrus', 'dynasty:a b', 'dynasty:<x>', 'place:susa', 'quiz-month', '', 'dynasty:' + 'a'.repeat(80), 42, null, {}, ['quiz']]) {
    assert.equal(parseStampId(bad), null, String(bad))
  }
  assert.equal(stampKind('dynasty:elam'), 'dynasty')
  assert.equal(stampKind('figure:cyrus-ii'), 'figure')
  assert.equal(stampKind('quiz'), 'special')
  assert.equal(stampSlug('figure:cyrus-ii'), 'cyrus-ii')
  assert.equal(stampSlug('today'), null)
})

test('which page earns which stamp, and how much reading it takes', () => {
  assert.deepEqual(stampForPath('/dynasty/achaemenids'), { id: 'dynasty:achaemenids', ...READ })
  assert.deepEqual(stampForPath('/dynasty/achaemenids/'), { id: 'dynasty:achaemenids', ...READ })
  assert.deepEqual(stampForPath('/king/cyrus-ii'), { id: 'figure:cyrus-ii', ...READ })
  assert.deepEqual(stampForPath('/birthday/08-09'), { id: 'birthday', ...LOOK })
  assert.deepEqual(stampForPath('/today'), { id: 'today', ...LOOK })
  assert.deepEqual(stampForPath('/today/09-21'), { id: 'today', ...LOOK })
  assert.equal(stampForPath('/today/daftar'), null)
  for (const none of ['/', '/era/ancient', '/birthday', '/birthday/year', '/birthday/twin/08-09', '/dynasty/Bad_Slug', '/en/king/cyrus-ii', '/passport', '/quiz']) {
    assert.equal(stampForPath(none), null, none)
  }
})

test('a glance is not a read: both the time in front of the reader and the part of the page seen count', () => {
  assert.equal(isEngaged(READ, { activeMs: 5_000, depth: 1 }), false, 'too short')
  assert.equal(isEngaged(READ, { activeMs: 60_000, depth: 0.1 }), false, 'never scrolled')
  assert.equal(isEngaged(READ, { activeMs: 20_000, depth: 0.4 }), true)
  assert.equal(isEngaged(LOOK, { activeMs: 7_999, depth: 1 }), false)
  assert.equal(isEngaged(LOOK, { activeMs: 8_000, depth: 0 }), true)
})

test('quiz stamps: the first answer, then a run of seven', () => {
  assert.deepEqual(quizStamps({ played: 0, best: 0 }), [])
  assert.deepEqual(quizStamps({ played: 1, best: 0 }), ['quiz'])
  assert.deepEqual(quizStamps({ played: 9, best: 6 }), ['quiz'])
  assert.deepEqual(quizStamps({ played: 9, best: 7 }), ['quiz', 'quiz-week'])
})
