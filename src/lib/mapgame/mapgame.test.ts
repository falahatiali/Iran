import { test } from 'node:test'
import { readFileSync, readdirSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import assert from 'node:assert/strict'
import { MAP_CITIES } from '../../data/mapgame/cities'
import { MAP_COUNTIES } from '../../data/mapgame/counties'
import { MAP_TOWNS } from '../../data/mapgame/towns'
import { MAP_VILLAGES } from '../../data/mapgame/villages'
import { PROVINCE_MAP, PROVINCE_SHAPES } from '../../data/provinces/map'
import { distanceOutside } from './geo'
import { MIN_CHOICES, allPlaces, askable, bigPlaces, countyPlaces, townPlaces, villagePlaces } from './places'
import { provinces } from '../../data/provinces'
import { mulberry32 } from '../play/rng'
import { ROUNDS, makeRound } from './round'
import { MAX_ZOOM, clampView, fitBox, viewBox, wholeMap, zoomAt } from './view'
import { pickSpot, placeLabels } from './labels'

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
  const spots = bigPlaces(MAP_CITIES), names = MAP_CITIES.map((c) => c[1])
  const phone = placeLabels(spots, names, 1, PROVINCE_MAP.width / 360)
  const near = placeLabels(spots, names, 4, PROVINCE_MAP.width / 360 / 4)
  assert.ok(phone.length >= 5 && phone.length < 20 && near.length > 40)
  const two = [{ x: 0, y: 0 }, { x: 10, y: 0 }]
  assert.deepEqual(pickSpot(two, 1, 0, 8, 3), { index: 0, crowded: false })
  assert.deepEqual(pickSpot(two, 5, 0, 8, 3), { index: 0, crowded: true })
  assert.equal(pickSpot(two, 30, 30, 8, 3), null)
})

test('counties and towns: unique, inside their province, each dot tappable, and askable', () => {
  const counties = countyPlaces(MAP_COUNTIES), towns = townPlaces(MAP_TOWNS)
  assert.ok(counties.length >= 470 && towns.length >= 600)
  for (const list of [counties, towns]) {
    assert.equal(new Set(list.map((p) => p.id)).size, list.length)
    for (const p of list) assert.ok(distanceOutside(p.x, p.y, PROVINCE_SHAPES[p.province].d) <= 3, `${p.id} is outside ${p.province}`)
    // two dots at one point could never be told apart
    for (const [i, a] of list.entries()) for (const b of list.slice(i + 1)) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= 0.9, `${a.id} and ${b.id} share a point`)
    const ids = new Set(askable(list))
    for (const p of list) assert.equal(ids.has(p.id), list.filter((o) => o.province === p.province).length >= MIN_CHOICES)
  }
  assert.ok(counties.some((c) => c.county === 'خاتم' && c.centre === 'هرات'))
  assert.ok(counties.some((c) => c.county === 'کازرون'))
  const free = allPlaces(bigPlaces(MAP_CITIES), counties, towns)
  assert.equal(new Set(free.map((p) => p.id)).size, free.length)
  for (const kind of ['county', 'town'] as const) {
    const round = makeRound(kind, [], askable(kind === 'county' ? counties : towns), mulberry32(5))
    assert.equal(new Set(round.map((q) => q.slug)).size, ROUNDS)
  }
  for (const p of provinces) {
    const v = viewBox(fitBox(PROVINCE_SHAPES[p.slug].box, PROVINCE_MAP), PROVINCE_MAP)
    assert.ok(v.w <= PROVINCE_MAP.width && v.x >= -1e-9)
  }
})

test('villages: Persian names, inside their province, apart from each other and from the cities', () => {
  const list = villagePlaces(MAP_VILLAGES), towns = [...countyPlaces(MAP_COUNTIES), ...townPlaces(MAP_TOWNS), ...bigPlaces(MAP_CITIES)]
  assert.ok(list.length >= 500)
  assert.equal(new Set(list.map((p) => p.id)).size, list.length)
  assert.equal(new Set(list.map((p) => `${p.province}:${p.name}:${p.rural}`)).size, list.length)
  for (const p of list) {
    assert.match(p.name, /^[\u0600-\u06ff\u200c ]+$/)
    assert.ok(distanceOutside(p.x, p.y, PROVINCE_SHAPES[p.province].d) <= 3, `${p.name} is outside ${p.province}`)
    assert.ok(towns.every((t) => Math.hypot(t.x - p.x, t.y - p.y) >= 0.7), `${p.name} sits on a city`)
  }
  assert.equal(makeRound('village', [], askable(list), mulberry32(9)).length, ROUNDS)
})

test('county borders: all but a few new counties have one, each holds its centre, and they stay light', () => {
  const dir = new URL('../../data/mapgame/borders/', import.meta.url)
  const borders = Object.fromEntries(readdirSync(dir).map((f) => [f.replace('.json', ''), JSON.parse(readFileSync(new URL(f, dir), 'utf8')) as Record<string, string>]))
  const without: string[] = []
  for (const p of countyPlaces(MAP_COUNTIES)) {
    const d = borders[p.province]?.[p.county!]
    if (!d) without.push(p.county!)
    else assert.ok(distanceOutside(p.x, p.y, d) <= 4, `the centre of ${p.county} is outside its border`)
  }
  // newer than the borders in OpenStreetMap, or split since: dot only (scripts/mapgame-borders.ts)
  assert.equal(without.length, 5, without.join(' '))
  const sizes = readdirSync(dir).map((f) => gzipSync(readFileSync(new URL(f, dir))).length)
  assert.ok(sizes.reduce((a, b) => a + b, 0) < 62_000 && Math.max(...sizes) < 7_000)
})
