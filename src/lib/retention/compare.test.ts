import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cleanName, comparePath, parseCompare, serializeCompare } from './compare'

test('a link round-trips: names and Solar Hijri days, nothing else', () => {
  const people = [{ name: 'علی', m: 7, d: 15 }, { name: 'مامان', m: 1, d: 3 }]
  assert.deepEqual(parseCompare(serializeCompare(people)), people)
  assert.equal(comparePath(people), `/birthday/compare?p=${encodeURIComponent('علی~07-15|مامان~01-03')}`)
})

test('two to five people, real days only', () => {
  assert.equal(parseCompare('a~07-15'), null)
  assert.deepEqual(parseCompare('a~07-15', 1), [{ name: 'a', m: 7, d: 15 }], 'one person only starts the form')
  assert.equal(parseCompare(Array.from({ length: 6 }, () => 'a~01-01').join('|')), null)
  assert.equal(parseCompare('a~13-01|b~01-01'), null)
  assert.equal(parseCompare('a~07-31|b~01-01'), null, 'Mehr has 30 days')
  assert.equal(parseCompare(undefined), null)
  assert.equal(parseCompare('x'.repeat(401)), null)
})

test('a missing or hostile name is cleaned, never trusted', () => {
  assert.deepEqual(parseCompare('~07-15|07-16')!.map((p) => p.name), ['نفر 1', 'نفر 2'])
  assert.equal(cleanName('  <b>\u202Eعلی\u0000  رضا</b>  '), '<b>علی رضا</b>')
  assert.equal(cleanName('a|b~c'), 'abc')
  assert.equal(cleanName('علی\u200Cرضا'), 'علی\u200Cرضا', 'the zero-width non-joiner of Persian spelling stays')
  assert.equal(cleanName('x'.repeat(50)).length, 20)
})
