import assert from 'node:assert/strict'
import { test } from 'node:test'
import { distanceKm, type Place } from '../corners/model'
import { between, midpoint, nearestTown, parseBetween } from './model'

const P = (slug: string, lat: number, lon: number): Place => ({ id: 1, slug, name: slug, province: null, lat, lon, pop: null, sites: 0 })

test('the midpoint of two points on one meridian is halfway in latitude; of one point with itself is that point', () => {
  const m = midpoint({ lat: 30, lon: 50 }, { lat: 40, lon: 50 })
  assert.ok(Math.abs(m.lat - 35) < 0.05 && Math.abs(m.lon - 50) < 1e-9)
  const s = midpoint({ lat: 35.7, lon: 51.4 }, { lat: 35.7, lon: 51.4 })
  assert.ok(Math.abs(s.lat - 35.7) < 1e-9 && Math.abs(s.lon - 51.4) < 1e-9)
})
test('the midpoint is equally far from both ends, and each half is half the whole (Tehran and Shiraz)', () => {
  const teh = { lat: 35.6892, lon: 51.389 }, shz = { lat: 29.5918, lon: 52.5837 }
  const m = midpoint(teh, shz)
  assert.ok(Math.abs(distanceKm(teh, m) - distanceKm(m, shz)) < 0.01)
  assert.ok(Math.abs(distanceKm(teh, m) * 2 - distanceKm(teh, shz)) < 0.01)
  assert.ok(Math.abs(distanceKm(teh, shz) - 687) < 3, 'about 687 km in a straight line')
})
test('the nearest town leaves out the two chosen and is null when nothing is left', () => {
  const a = P('a', 30, 50), b = P('b', 30, 54), c = P('c', 30.1, 52), d = P('d', 33, 52)
  assert.equal(nearestTown({ lat: 30, lon: 52 }, [a, b, c, d], ['a', 'b'])!.place.slug, 'c')
  assert.equal(nearestTown({ lat: 30, lon: 52 }, [a, b], ['a', 'b']), null)
  assert.equal(between(a, b, [a, b, c, d]).near!.place.slug, 'c')
  assert.ok(Math.abs(between(a, b, [a, b, c, d]).km - distanceKm(a, b)) < 1e-9)
})
test('the link keeps only plain town slugs', () => {
  assert.deepEqual(parseBetween({ a: 'tabriz', b: 'ab-bar' }), { a: 'tabriz', b: 'ab-bar' })
  assert.deepEqual(parseBetween({ a: '<script>', b: 'x'.repeat(41), c: 'z' }), {})
})
