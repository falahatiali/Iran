import assert from 'node:assert/strict'
import { test } from 'node:test'
import { dayOfYear, formatGregorian, formatJalali, isLeapJalali, monthLength, nextStart, startIn, toGregorian, toJalali, weekday } from './calendar'

test('Solar Hijri ↔ Gregorian on known dates', () => {
  const known: [[number, number, number], [number, number, number]][] = [
    [[1403, 1, 1], [2024, 3, 20]],
    [[1404, 1, 1], [2025, 3, 21]],
    [[1405, 1, 1], [2026, 3, 21]],
    [[1404, 10, 1], [2025, 12, 22]],
    [[1404, 11, 10], [2026, 1, 30]],
    [[1357, 11, 22], [1979, 2, 11]],
    [[1350, 7, 20], [1971, 10, 12]],
    [[1403, 12, 30], [2025, 3, 20]],
  ]
  for (const [[jy, jm, jd], [gy, gm, gd]] of known) {
    assert.deepEqual(toGregorian({ y: jy, m: jm, d: jd }), { y: gy, m: gm, d: gd }, `${jy}/${jm}/${jd}`)
    assert.deepEqual(toJalali({ y: gy, m: gm, d: gd }), { y: jy, m: jm, d: jd }, `${gy}-${gm}-${gd}`)
  }
})

test('round trip over five years, day by day', () => {
  let g = { y: 2023, m: 1, d: 1 }
  for (let i = 0; i < 365 * 5; i++) {
    const j = toJalali(g)
    assert.deepEqual(toGregorian(j), g)
    const t = new Date(Date.UTC(g.y, g.m - 1, g.d + 1))
    g = { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() }
  }
})

test('leap years and month lengths', () => {
  assert.equal(isLeapJalali(1403), true)
  assert.equal(isLeapJalali(1404), false)
  assert.equal(monthLength(1403, 12), 30)
  assert.equal(monthLength(1404, 12), 29)
  assert.equal(monthLength(1404, 6), 31)
  assert.equal(monthLength(1404, 7), 30)
  assert.equal(dayOfYear(1, 1), 0)
  assert.equal(dayOfYear(7, 1), 186)
  assert.equal(dayOfYear(12, 29), 364)
})

test('weekday: 1 Farvardin 1404 was a Friday, 1 Farvardin 1405 a Saturday', () => {
  assert.equal(weekday({ y: 1404, m: 1, d: 1 }), 6)
  assert.equal(weekday({ y: 1405, m: 1, d: 1 }), 0)
})

test('festival rules', () => {
  // Chaharshanbe Suri 1403: the last Wednesday was 29 Esfand 1403 (19 March 2025), so the eve was 28 Esfand
  assert.deepEqual(startIn({ kind: 'last-wednesday-eve' }, 1403), { y: 1403, m: 12, d: 28 })
  assert.deepEqual(toGregorian(startIn({ kind: 'last-wednesday-eve' }, 1404)!), { y: 2026, m: 3, d: 17 })
  // Yalda 1404: the night before 1 Dey, i.e. 30 Azar
  assert.deepEqual(startIn({ kind: 'night-before', month: 10, day: 1 }, 1404), { y: 1404, m: 9, d: 30 })
  // the ten days before Nowruz 1405 start on 20 Esfand 1404 (Esfand 1404 has 29 days)
  assert.deepEqual(startIn({ kind: 'year-end', days: 10 }, 1404), { y: 1404, m: 12, d: 20 })
  assert.equal(startIn({ kind: 'many' }, 1404), null)
  // today counts; after the day it moves to next year
  const sadeh = { kind: 'day', month: 11, day: 10 } as const
  assert.deepEqual(nextStart(sadeh, { y: 1404, m: 11, d: 10 }), { y: 1404, m: 11, d: 10 })
  assert.deepEqual(nextStart(sadeh, { y: 1404, m: 11, d: 11 }), { y: 1405, m: 11, d: 10 })
})

test('formatting uses Persian digits and month names', () => {
  assert.equal(formatJalali({ y: 1404, m: 11, d: 10 }, true), '۱۰ بهمن ۱۴۰۴')
  assert.equal(formatGregorian({ y: 2026, m: 1, d: 30 }), '۳۰ ژانویه')
})
