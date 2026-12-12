import assert from 'node:assert/strict'
import { test } from 'node:test'
import { WORLD_EVENTS } from '../../data/world/events'
import { anchorYears, validYear, worldNear } from './contemporaries'

test('the world events are in order, with no year 0 and no year twice for the same title', () => {
  assert.ok(WORLD_EVENTS.length >= 55)
  const years = WORLD_EVENTS.map((e) => e.year)
  assert.deepEqual([...years].sort((a, b) => a - b), years)
  assert.ok(!years.includes(0))
  assert.equal(new Set(WORLD_EVENTS.map((e) => e.title)).size, WORLD_EVENTS.length)
})

test('the events near a year are those inside the window, nearest first', () => {
  const near = worldNear(1500)
  assert.ok(near.every((e) => Math.abs(e.year - 1500) <= 30))
  assert.equal(near[0].year, 1498)
  assert.deepEqual(near.map((e) => Math.abs(e.delta)), [...near.map((e) => Math.abs(e.delta))].sort((a, b) => a - b))
  assert.deepEqual(worldNear(1200, 2), [])
})

test('years: no zero, inside the range', () => {
  assert.equal(validYear(0), false)
  assert.equal(validYear(-550), true)
  assert.equal(validYear(2001), false)
  assert.equal(validYear(1.5), false)
  assert.ok(anchorYears().every(validYear))
})

import { parseYearParam, yearParam } from './contemporaries'
test('a year goes into an address and back, in one spelling only', () => {
  for (const y of [-753, -1, 1, 1492, 2000]) assert.equal(parseYearParam(yearParam(y)), y)
  for (const bad of ['0', '-5', 'bce-0', '01492', 'abc', '1e3', 'bce--5', '']) assert.ok(Number.isNaN(parseYearParam(bad)), bad)
  assert.equal(yearParam(-490), 'bce-490')
})
