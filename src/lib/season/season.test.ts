import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fridayOnOrAfter, fridays, parseFrom, ymdKey } from './season'

test('fridayOnOrAfter', () => {
  assert.equal(ymdKey(fridayOnOrAfter({ y: 2026, m: 12, d: 12 })), '2026-12-18') // a Saturday
  assert.equal(ymdKey(fridayOnOrAfter({ y: 2026, m: 12, d: 18 })), '2026-12-18') // a Friday stays
  assert.equal(ymdKey(fridayOnOrAfter({ y: 2026, m: 12, d: 29 })), '2027-01-01') // across the year
})

test('fridays are a week apart', () => {
  const f = fridays({ y: 2026, m: 12, d: 12 }, 3).map(ymdKey)
  assert.deepEqual(f, ['2026-12-18', '2026-12-25', '2027-01-01'])
})

test('parseFrom accepts a real day near now and nothing else', () => {
  const now = Date.UTC(2026, 11, 12)
  assert.deepEqual(parseFrom('2026-12-20', now), { y: 2026, m: 12, d: 20 })
  assert.equal(parseFrom('2026-02-30', now), null)
  assert.equal(parseFrom('2030-01-01', now), null)
  assert.equal(parseFrom('x', now), null)
  assert.equal(parseFrom(null, now), null)
})
