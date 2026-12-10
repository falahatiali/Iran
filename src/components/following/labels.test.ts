import assert from 'node:assert/strict'
import { test } from 'node:test'
import { daysInCalendar, daysLabel, nthLabel } from './labels'

test('days in words', () => {
  assert.equal(daysLabel(0), 'امروز')
  assert.equal(daysLabel(1), 'فردا')
  assert.equal(daysLabel(-1), 'دیروز')
  assert.equal(daysLabel(12), '۱۲ روز دیگر')
  assert.equal(daysLabel(-5), '۵ روز پیش')
})

test('anniversaries and counts in words', () => {
  assert.equal(nthLabel(1), 'نخستین سالگرد')
  assert.equal(nthLabel(148), '۱۴۸مین سالگرد')
  assert.equal(daysInCalendar(3), '۳ روز در تقویم')
  assert.match(daysInCalendar(0), /هنوز/)
})
