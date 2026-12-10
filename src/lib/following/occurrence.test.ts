import assert from 'node:assert/strict'
import { test } from 'node:test'
import { anniversaryNumber, daysBetween, occurrence } from './occurrence'

const today = { y: 2026, m: 12, d: 10 }

test('the next time a day comes round: today counts, an earlier day is next year', () => {
  assert.deepEqual(occurrence(12, 10, today), { y: 2026, m: 12, d: 10 })
  assert.deepEqual(occurrence(12, 31, today), { y: 2026, m: 12, d: 31 })
  assert.deepEqual(occurrence(1, 8, today), { y: 2027, m: 1, d: 8 })
  assert.equal(daysBetween(today, occurrence(1, 8, today)), 29)
})

test('the last time: today counts, a later day was last year', () => {
  assert.deepEqual(occurrence(12, 1, today, -1), { y: 2026, m: 12, d: 1 })
  assert.deepEqual(occurrence(12, 25, today, -1), { y: 2025, m: 12, d: 25 })
  assert.equal(daysBetween(today, occurrence(12, 1, today, -1)), -9)
})

test('29 February comes round in leap years only', () => {
  assert.deepEqual(occurrence(2, 29, today), { y: 2028, m: 2, d: 29 })
  assert.deepEqual(occurrence(2, 29, today, -1), { y: 2024, m: 2, d: 29 })
  assert.deepEqual(occurrence(2, 29, { y: 2099, m: 3, d: 1 }), { y: 2104, m: 2, d: 29 }, '2100 is not a leap year')
})

test('which anniversary: there is no year 0, and nothing under a year is counted', () => {
  assert.equal(anniversaryNumber(1906, 2026), 120)
  assert.equal(anniversaryNumber(-522, 2026), 2547)
  assert.equal(anniversaryNumber(-1, 1), 1)
  assert.equal(anniversaryNumber(2026, 2026), null)
})
