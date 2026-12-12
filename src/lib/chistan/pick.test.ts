import assert from 'node:assert/strict'
import { test } from 'node:test'
import { findGuessable, nameKey, type Guessable } from './pick'

const g = (id: string, name: string, start: number, aliases?: string[]): Guessable => ({ id, name, dynasty: 'د', start, aliases })

test('punctuation is not part of a name: brackets, quotation marks, commas and slashes read as spaces', () => {
  assert.equal(nameKey('داریوش دوم (اخوس، «نوتوس»)'), 'داریوش دوم اخوس نوتوس')
  assert.equal(nameKey('اردشیر چهارم (ارشک / آرسس)'), 'اردشیر چهارم ارشک ارسس')
})

test('a ruler is found by the full name as the list shows it, with or without its brackets', () => {
  const list = [g('a', 'داریوش دوم (اخوس، «نوتوس»)', 1)]
  assert.deepEqual(findGuessable(list, 'داریوش دوم (اخوس، «نوتوس»)').map((x) => x.id), ['a'])
  assert.deepEqual(findGuessable(list, 'داریوش دوم اخوس نوتوس').map((x) => x.id), ['a'])
  assert.deepEqual(findGuessable(list, 'نوتوس').map((x) => x.id), ['a'])
})

test('the whole name comes before names that begin with it, before names that contain it, whatever the time order', () => {
  const list = [g('x', 'شاه محمد خدابنده', 1), g('y', 'محمد خان', 2), g('z', 'محمد', 9)]
  assert.deepEqual(findGuessable(list, 'محمد').map((x) => x.id), ['z', 'y', 'x'])
})

test('another name of the ruler finds it, after the ones whose own name matches', () => {
  const list = [g('p', 'پاکور دوم', 1, ['پاکر دوم']), g('q', 'پاکر دوم دیگر', 2)]
  assert.deepEqual(findGuessable(list, 'پاکر دوم').map((x) => x.id), ['q', 'p'])
})

test('guessed rulers are left out, the list is capped, and empty text finds nothing', () => {
  const list = Array.from({ length: 20 }, (_, i) => g(`r${i}`, `خسرو ${i}`, i))
  assert.equal(findGuessable(list, 'خسرو').length, 8)
  assert.ok(!findGuessable(list, 'خسرو', new Set(['r0'])).some((x) => x.id === 'r0'))
  assert.deepEqual(findGuessable(list, '  '), [])
  assert.deepEqual(findGuessable(list, '()'), [])
})

test('Arabic letters and ZWNJ are read like the Persian ones', () => {
  const list = [g('a', 'آلپ‌ارسلان', 1)]
  assert.deepEqual(findGuessable(list, 'الپ ارسلان').map((x) => x.id), ['a'])
})

test('a ruler the hints have ruled out is offered after the others, unless its whole name was typed', () => {
  const list = [
    { id: 'a', name: 'شاه عباس یکم', dynasty: 'صفویان', start: 1588 },
    { id: 'b', name: 'شاه عباس دوم', dynasty: 'صفویان', start: 1642 },
    { id: 'c', name: 'عباس میرزا', dynasty: 'قاجار', start: 1800 },
  ]
  const late = (g: { start: number }) => g.start < 1600
  assert.deepEqual(findGuessable(list, 'شاه عباس', new Set(), 8, late).map((g) => g.id), ['b', 'a'])
  assert.deepEqual(findGuessable(list, 'عباس', new Set(), 8, late).map((g) => g.id), ['c', 'b', 'a'])
  assert.deepEqual(findGuessable(list, 'شاه عباس یکم', new Set(), 8, late).map((g) => g.id), ['a'])
  assert.deepEqual(findGuessable(list, 'عباس', new Set(), 1, late).map((g) => g.id), ['c'])
})
