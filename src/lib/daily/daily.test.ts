import assert from 'node:assert/strict'
import { test } from 'node:test'
import { dayNumber, dualLabel, fromDayNumber, tehranToday, toGregorian, toJalali } from './calendar'
import { parseDay } from './parseDate'
import { hash, pickIndex } from './pick'

test('Tehran date rolls over at Tehran midnight, not UTC', () => {
  // 20:31 UTC on 4 Dec 2026 is 00:01 on 5 Dec in Tehran (UTC+3:30)
  assert.deepEqual(tehranToday(new Date('2026-12-04T20:31:00Z')), { y: 2026, m: 12, d: 5 })
  assert.deepEqual(tehranToday(new Date('2026-12-04T20:29:00Z')), { y: 2026, m: 12, d: 4 })
})

test('Solar Hijri conversion matches known dates', () => {
  assert.deepEqual(toJalali({ y: 2026, m: 1, d: 8 }), { y: 1404, m: 10, d: 18 }) // 18 Dey 1404
  assert.deepEqual(toJalali({ y: 1953, m: 8, d: 19 }), { y: 1332, m: 5, d: 28 }) // 28 Mordad 1332
  assert.deepEqual(toGregorian({ y: 1304, m: 8, d: 9 }), { y: 1925, m: 10, d: 31 }) // 9 Aban 1304
  assert.deepEqual(toJalali({ y: 2025, m: 3, d: 21 }), { y: 1404, m: 1, d: 1 })
  assert.equal(dualLabel({ y: 2026, m: 12, d: 4 }).jalali, '۱۳ آذر ۱۴۰۵')
})

test('day numbers round-trip and picks are stable', () => {
  const n = dayNumber({ y: 2026, m: 12, d: 4 })
  assert.deepEqual(fromDayNumber(n), { y: 2026, m: 12, d: 4 })
  assert.equal(pickIndex(495, n, 'fal'), pickIndex(495, n, 'fal'))
  assert.notEqual(hash('a'), hash('b'))
  assert.equal(pickIndex(0, n, 'x'), -1)
})

test('exact days are read from the data, uncertain ones are not', () => {
  assert.deepEqual(parseDay('29 September 522 BCE (10 Bāgayādi)'), { d: 29, m: 9, y: -522 })
  assert.deepEqual(parseDay('5–6 January 1478 CE'), { d: 5, m: 1, y: 1478 })
  assert.deepEqual(parseDay('۱۴ جمادی‌الثانی ۱۳۲۴ / ۵ اوت ۱۹۰۶'), { d: 5, m: 8, y: 1906 })
  assert.deepEqual(parseDay('۲ اسفند ۱۴۰۴ · ۲۱ فوریهٔ ۲۰۲۶'), { d: 21, m: 2, y: 2026 })
  assert.deepEqual(parseDay('۹ آبان ۱۳۰۴'), { y: 1925, m: 10, d: 31 })
  assert.deepEqual(parseDay('12 October'), { d: 12, m: 10, y: null })
  assert.equal(parseDay('17 or 19 June 1295 CE'), null)
  assert.equal(parseDay('c. 4–8 August 465 BCE'), null)
  assert.equal(parseDay('November 333 BCE'), null)
  assert.equal(parseDay('۳۱ فوریه ۲۰۲۰'), null)
})

test('the bayt and the fal of the day are fixed per date and never the same ghazal', async () => {
  const { baytOfDay, chooseBayt, falOfDay } = await import('./verseOfDay')
  const ch = { bustan: [['a', 3, 'A']] as const, golestan: [['g', 2, 'G'], ['h', 4, 'H']] as const }
  for (let n = 20000; n < 20400; n++) {
    const f = falOfDay(n)
    assert.ok(f >= 1 && f <= 495)
    const b = baytOfDay(n, ch)
    assert.deepEqual(b, baytOfDay(n, ch))
    if (b.book === 'hafez') assert.notEqual(b.n, f)
    else assert.ok(b.n >= 1)
  }
  const blocks = [{ p: 'x' }, { l: ['a', 'b'] as const }, { l: ['c', 'd'] as const, m: { text: 'm' } }]
  assert.equal(chooseBayt(blocks, 5), 2)
  assert.equal(chooseBayt([{ p: 'x' }], 5), -1)
})
