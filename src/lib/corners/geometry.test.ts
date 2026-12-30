import assert from 'node:assert/strict'
import { test } from 'node:test'
import { centroid, project, sceneOf, spread, starPoints, threadPath } from './geometry'
import type { Corner, Town } from './model'

const town = (slug: string, lat: number, lon: number): Town => ({ id: 1, slug, name: slug, province: null, lat, lon, pop: null, sites: 0, oldest: null, notable: null })
const corner = (t: Town, roles: number[]): Corner => ({ town: t, roles })

test('project follows the province map: east is right, north is up', () => {
  const [x1, y1] = project(32, 50), [x2, y2] = project(33, 52)
  assert.ok(x2 > x1)
  assert.ok(y2 < y1)
})

test('centroid is the mean of the points', () => {
  assert.deepEqual(centroid([[0, 0], [10, 0], [10, 10], [0, 10]]), [5, 5])
})

test('spread leaves far pins alone and parts near ones by at least the gap', () => {
  assert.deepEqual(spread([[0, 0], [100, 0]], 30), [[0, 0], [100, 0]])
  const [a, b] = spread([[0, 0], [5, 0]], 30)
  assert.ok(Math.hypot(b[0] - a[0], b[1] - a[1]) >= 29.99)
  const [c, d] = spread([[7, 7], [7, 7]], 30)
  assert.ok(c[0] < d[0], 'pins on one spot part sideways')
})

test('a thread starts at the pin, ends at the knot, and bends', () => {
  const d = threadPath([0, 0], [100, 0])
  assert.match(d, /^M0\.0 0\.0Q50\.0 22\.0 100\.0 0\.0$/)
})

test('the star has sixteen points', () => {
  assert.equal(starPoints(0, 0, 10).split(' ').length, 16)
})

test('the scene has one pin and one thread per town, and numbers the slots', () => {
  const scene = sceneOf([corner(town('a', 35, 51), [0, 3]), corner(town('b', 30, 56), [1])])
  assert.equal(scene.pins.length, 2)
  assert.equal(scene.threads.length, 2)
  assert.equal(scene.pins[0].label, '۱·۴')
  assert.equal(scene.pins[1].label, '۲')
})
