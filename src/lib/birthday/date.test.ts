import assert from 'node:assert/strict'
import { test } from 'node:test'
import { daysIn, fromKey, keyOf, parseKey, resolveBirthday } from './date'
import { ageOn, birthdayIn, nextBirthday } from './age'

const today = { y: 1405, m: 9, d: 16 } // 7 December 2026

test('known Solar Hijri ⇄ Gregorian birthdays (with a year) convert exactly', () => {
  const vectors: [[number, number, number], [number, number, number]][] = [
    [[1357, 11, 22], [1979, 2, 11]],
    [[1370, 7, 15], [1991, 10, 7]],
    [[1399, 12, 30], [2021, 3, 20]],
    [[1403, 1, 1], [2024, 3, 20]],
    [[1404, 1, 1], [2025, 3, 21]],
    [[1379, 10, 12], [2001, 1, 1]],
    [[1362, 6, 31], [1983, 9, 22]],
  ]
  for (const [[jy, jm, jd], [gy, gm, gd]] of vectors) {
    const a = resolveBirthday({ calendar: 'jalali', y: jy, m: jm, d: jd }, today)!
    assert.deepEqual(a.gregorian, { y: gy, m: gm, d: gd }, `${jy}/${jm}/${jd}`)
    assert.equal(a.approximate, false)
    const b = resolveBirthday({ calendar: 'gregorian', y: gy, m: gm, d: gd }, today)!
    assert.deepEqual(b.jalali, { y: jy, m: jm, d: jd }, `${gy}-${gm}-${gd}`)
    assert.equal(b.key, keyOf({ m: jm, d: jd }))
  }
})

test('without a year the other calendar is the most recent year the day exists in, marked approximate', () => {
  const a = resolveBirthday({ calendar: 'jalali', m: 7, d: 15 }, today)!
  assert.deepEqual(a.gregorian, { y: null, m: 10, d: 7 })
  assert.equal(a.approximate, true)
  assert.equal(a.key, '07-15')
  // 30 Esfand exists only in a leap year: 1403 was one
  assert.deepEqual(resolveBirthday({ calendar: 'jalali', m: 12, d: 30 }, today)!.gregorian, { y: null, m: 3, d: 20 })
  // 29 February: 2024
  assert.deepEqual(resolveBirthday({ calendar: 'gregorian', m: 2, d: 29 }, today)!.jalali, { y: null, m: 12, d: 10 })
})

test('impossible days, years and shapes are refused', () => {
  for (const bad of [
    { calendar: 'jalali', m: 7, d: 31 }, { calendar: 'jalali', m: 13, d: 1 }, { calendar: 'jalali', m: 0, d: 1 },
    { calendar: 'jalali', m: 12, d: 30, y: 1404 }, { calendar: 'gregorian', m: 2, d: 29, y: 2023 }, { calendar: 'gregorian', m: 4, d: 31 },
    { calendar: 'jalali', m: 1, d: 1, y: 1406 }, { calendar: 'jalali', m: 10, d: 1, y: 1405 }, { calendar: 'gregorian', m: 12, d: 25, y: 2026 },
    { calendar: 'jalali', m: 1, d: 1, y: 1100 }, { calendar: 'julian', m: 1, d: 1 }, { calendar: 'jalali', m: '1e1', d: 1 },
    { calendar: 'jalali', m: 1.5, d: 1 }, null, 'x',
  ]) assert.equal(resolveBirthday(bad, today), null, JSON.stringify(bad))
  assert.ok(resolveBirthday({ calendar: 'jalali', m: 12, d: 30, y: 1403 }, today))
  assert.ok(resolveBirthday({ calendar: 'jalali', m: '7', d: '15', y: '1370' }, today))
  assert.ok(resolveBirthday({ calendar: 'jalali', m: 9, d: 16, y: 1405 }, today), 'born today')
})

test('share keys round-trip and reject non-days', () => {
  assert.deepEqual(parseKey('07-15'), { m: 7, d: 15 })
  assert.deepEqual(parseKey('12-30'), { m: 12, d: 30 })
  for (const k of ['07-31', '13-01', '00-10', '7-15', '07-15x', '']) assert.equal(parseKey(k), null, k)
  assert.equal(fromKey('01-01', today)!.key, '01-01')
  let n = 0
  for (let m = 1; m <= 12; m++) for (let d = 1; d <= daysIn('jalali', m); d++) { assert.equal(fromKey(keyOf({ m, d }), today)!.key, keyOf({ m, d })); n++ }
  assert.equal(n, 366)
})

test('age in Solar Hijri years, months and days; the next birthday', () => {
  assert.deepEqual(ageOn({ y: 1370, m: 7, d: 15 }, today), { years: 35, months: 2, days: 1, daysLived: 12845, weekday: 'دوشنبه' })
  assert.equal(ageOn({ y: 1370, m: 9, d: 20 }, today)!.years, 34)
  assert.equal(ageOn({ y: 1406, m: 1, d: 1 }, today), null)
  assert.deepEqual(nextBirthday({ m: 9, d: 16 }, today), { date: today, days: 0 })
  assert.deepEqual(nextBirthday({ m: 9, d: 15 }, today).date, { y: 1406, m: 9, d: 15 })
  assert.equal(nextBirthday({ m: 9, d: 17 }, today).days, 1)
  assert.deepEqual(birthdayIn({ m: 12, d: 30 }, 1404), { y: 1404, m: 12, d: 29 })
})
