import assert from 'node:assert/strict'
import { test } from 'node:test'
import { gapWords, hintOf } from './hints'
import type { Feedback } from './game'

const f = (extra: Partial<Feedback>): Feedback => ({ id: 'a', name: 'الف', correct: false, sameDynasty: false, direction: 'later', ...extra })

test('a gap is said the way a reader would say it', () => {
  assert.equal(gapWords(0), 'هم‌زمان')
  assert.equal(gapWords(45), '۴۵ سال')
  assert.equal(gapWords(149), 'حدود یک سده')
  assert.equal(gapWords(260), 'حدود سه سده')
  assert.equal(gapWords(2500), 'حدود ۲۵ سده')
})

test('the hint speaks for the hidden figure: dynasty, before or after, and how far', () => {
  assert.equal(hintOf(f({ correct: true, direction: 'same', gap: 0 })), 'رازم را گشودید!')
  assert.equal(hintOf(f({ gap: 260 })), 'از دودمانی دیگر · من حدود سه سده پس از او به قدرت رسیدم')
  assert.equal(hintOf(f({ sameDynasty: true, direction: 'earlier', gap: 30 })), 'از همان دودمان · من ۳۰ سال پیش از او به قدرت رسیدم')
  assert.equal(hintOf(f({ direction: 'same', gap: 0 })), 'از دودمانی دیگر · هم‌زمان به قدرت رسیدیم')
  assert.equal(hintOf(f({})), 'از دودمانی دیگر · من پس از او به قدرت رسیدم', 'an old saved guess without a gap')
})
