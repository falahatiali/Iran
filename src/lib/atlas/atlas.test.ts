import assert from 'node:assert/strict'
import { test } from 'node:test'
import { activeAt, coveringAt, inPolygon, standsIn, yearRange, type AtlasDynasty } from './atlas'

const square: [number, number][] = [[0, 0], [10, 0], [10, 10], [0, 10]]
const d = (slug: string, start: number, end: number | null, extent: [number, number][] | null): AtlasDynasty => ({ slug, name: slug, start, end, accent: '#fff', capital: '', extent })

test('inPolygon', () => {
  assert.equal(inPolygon([5, 5], square), true)
  assert.equal(inPolygon([11, 5], square), false)
  assert.equal(inPolygon([5, -1], square), false)
  const L: [number, number][] = [[0, 0], [10, 0], [10, 4], [4, 4], [4, 10], [0, 10]]
  assert.equal(inPolygon([2, 8], L), true)
  assert.equal(inPolygon([8, 8], L), false)
})

test('a dynasty stands in its first and last year, and an open one up to now', () => {
  assert.equal(standsIn({ start: -559, end: -330 }, -559), true)
  assert.equal(standsIn({ start: -559, end: -330 }, -329), false)
  assert.equal(standsIn({ start: 1979, end: null }, 2020), true)
})

test('coveringAt needs the year and the place', () => {
  const ds = [d('a', -500, -300, square), d('b', -200, 0, square), d('c', -500, -300, null)]
  assert.deepEqual(coveringAt(ds, -400, [5, 5]).map((x) => x.slug), ['a'])
  assert.deepEqual(coveringAt(ds, -400, [50, 5]), [])
  assert.deepEqual(activeAt(ds, -400).map((x) => x.slug), ['a', 'c'])
  assert.deepEqual(yearRange(ds), [-500, 2026])
})
