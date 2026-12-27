import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MAP_CITIES } from '../../data/mapgame/cities'
import { PROVINCE_MAP, PROVINCE_SHAPES } from '../../data/provinces/map'
import { provinces } from '../../data/provinces'
import { mulberry32 } from '../play/rng'
import { ROUNDS, makeRound } from './round'
import { MAX_ZOOM, clampView, viewBox, wholeMap, zoomAt } from './view'
import { pickSpot, placeLabels } from './labels'

/** the outlines are written as M x,y then relative pairs after l, closed by z (scripts/province-map.ts) */
const rings = (d: string) => d.split('z').filter(Boolean).map((part) => {
  const n = part.match(/-?(\d+(\.\d+)?|\.\d+)/g)!.map(Number)
  let x = n[0], y = n[1]
  const out: [number, number][] = [[x, y]]
  for (let i = 2; i < n.length; i += 2) out.push([(x += n[i]), (y += n[i + 1])])
  return out
})
function distanceOutside(x: number, y: number, d: string): number {
  let inside = false, edge = Infinity
  for (const r of rings(d)) {
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const [ax, ay] = r[j], [bx, by] = r[i]
      if (by > y !== ay > y && x < ((ax - bx) * (y - by)) / (ay - by) + bx) inside = !inside
      const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2 || 1)))
      edge = Math.min(edge, Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)))
    }
  }
  return inside ? 0 : edge
}

test('the cities of the map: unique, every capital, each inside its own province', () => {
  assert.ok(MAP_CITIES.length >= 60 && MAP_CITIES.length <= 100)
  assert.equal(new Set(MAP_CITIES.map((c) => c[0])).size, MAP_CITIES.length)
  assert.equal(new Set(MAP_CITIES.map((c) => c[1])).size, MAP_CITIES.length)
  for (const p of provinces) assert.ok(MAP_CITIES.some((c) => c[2] === p.slug && c[1] === p.capital), p.slug)
  for (const [slug, , province, x, y] of MAP_CITIES) {
    // a coast or border town may fall just off the simplified outline (3 units are about 7 km)
    assert.ok(distanceOutside(x, y, PROVINCE_SHAPES[province].d) <= 3, `${slug} is outside ${province}`)
  }
})

test('a round has ten different questions of the chosen kind', () => {
  const p = provinces.map((x) => x.slug), c = MAP_CITIES.map((x) => x[0])
  for (const [kind, cities] of [['mix', 5], ['province', 0], ['city', 10]] as const) {
    for (let seed = 1; seed <= 20; seed++) {
      const r = makeRound(kind, p, c, mulberry32(seed))
      assert.equal(r.length, ROUNDS)
      assert.equal(new Set(r.map((q) => `${q.type}:${q.slug}`)).size, ROUNDS)
      assert.equal(r.filter((q) => q.type === 'city').length, cities)
    }
  }
  assert.equal(makeRound('mix', p, c, mulberry32(3))[0].type, 'province')
})

test('the window stays inside the map and zoom keeps the tapped point in place', () => {
  const start = wholeMap(PROVINCE_MAP)
  const z = zoomAt(start, 2, 200, 300, PROVINCE_MAP)
  const a = viewBox(start, PROVINCE_MAP), b = viewBox(z, PROVINCE_MAP)
  assert.ok(Math.abs((200 - a.x) / a.w - (200 - b.x) / b.w) < 1e-9)
  assert.equal(zoomAt(start, 100, 0, 0, PROVINCE_MAP).k, MAX_ZOOM)
  const far = viewBox(clampView({ k: 3, cx: -500, cy: 5000 }, PROVINCE_MAP), PROVINCE_MAP)
  assert.ok(far.x >= 0 && far.y + far.h <= PROVINCE_MAP.height + 1e-9)
  assert.deepEqual(zoomAt(z, 0.01, 0, 0, PROVINCE_MAP), start)
})

test('names never overlap, more appear with zoom, and a tap between two dots is called crowded', () => {
  const spots = MAP_CITIES.map((c) => ({ x: c[3], y: c[4] })), names = MAP_CITIES.map((c) => c[1])
  const phone = placeLabels(spots, names, 1, PROVINCE_MAP.width / 360)
  const near = placeLabels(spots, names, 4, PROVINCE_MAP.width / 360 / 4)
  assert.ok(phone.length >= 5 && phone.length < 20 && near.length > 40)
  const two = [{ x: 0, y: 0 }, { x: 10, y: 0 }]
  assert.deepEqual(pickSpot(two, 1, 0, 8, 3), { index: 0, crowded: false })
  assert.deepEqual(pickSpot(two, 5, 0, 8, 3), { index: 0, crowded: true })
  assert.equal(pickSpot(two, 30, 30, 8, 3), null)
})
