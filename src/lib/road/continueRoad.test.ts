import assert from 'node:assert/strict'
import { test } from 'node:test'
import { contemporaries, firstSentence, journeyPlace, overlap } from './continueRoad'

test('firstSentence keeps abbreviations whole', () => {
  assert.equal(firstSentence('سپاهش در ۵۳۹ پ.م. بی‌نبرد وارد بابل شد. آرامگاهش در پاسارگاد است.'), 'سپاهش در ۵۳۹ پ.م. بی‌نبرد وارد بابل شد.')
  assert.equal(firstSentence('بی نقطه'), 'بی نقطه')
  assert.ok(firstSentence('واژه '.repeat(80), 40).endsWith('…'))
})

test('overlap and contemporaries', () => {
  const self = { id: 'a', start: -559, end: -530 }
  const others = [
    { id: 'b', start: -600, end: -550 },
    { id: 'c', start: -540, end: -400 },
    { id: 'd', start: -300, end: -200 },
    { id: 'a', start: -559, end: -530 },
  ]
  assert.equal(overlap(self, others[0]), 9)
  assert.deepEqual(contemporaries(self, others).map((o) => o.id), ['c', 'b'])
  assert.equal(overlap({ start: 1900, end: null }, { start: 2000, end: null }), 26)
})

test('journeyPlace finds a step and the one after it', () => {
  const p = journeyPlace('/king/cyrus-ii')
  assert.equal(p?.slug, 'cyrus-to-pahlavi')
  assert.equal(p?.step, 1)
  assert.equal(p?.nextPath, '/cylinder')
  assert.equal(journeyPlace('/king/nowhere'), null)
})
