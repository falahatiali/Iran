import assert from 'node:assert/strict'
import { test } from 'node:test'
import { provinces } from '../../data/provinces'
import { PROVINCE_MAP, PROVINCE_SHAPES } from '../../data/provinces/map'
import { atlasCities, capitalCity } from '../../server/provinceAtlas'
import { contains, frame, FULL_VIEW, nameLines, placeCities, project, rings } from './atlas'

const R = Object.fromEntries(Object.entries(PROVINCE_SHAPES).map(([slug, s]) => [slug, rings(s.d)]))

test('the map has exactly the 31 provinces of the site, each with a shape', () => {
  assert.deepEqual(Object.keys(PROVINCE_SHAPES).sort(), provinces.map((p) => p.slug).sort())
  for (const s of Object.values(PROVINCE_SHAPES)) assert.ok(s.d.startsWith('M') && s.d.endsWith('z'))
})

test('every province name is written inside its own shape', () => {
  for (const p of provinces) {
    const [x, y] = PROVINCE_SHAPES[p.slug].at
    assert.ok(contains(R[p.slug], x, y), `${p.slug} label point lies outside it`)
  }
})

test('every provincial capital is found in the city index and stands on its own province', () => {
  for (const p of provinces) {
    const c = capitalCity(p)
    assert.ok(c, `${p.slug}: capital ${p.capital} not in the city index`)
    const [x, y] = project(c.lon, c.lat)
    assert.ok(contains(R[p.slug], x, y), `${p.slug}: ${c.name} is drawn outside its province`)
  }
})

test('nearly every city is drawn inside the province the index gives it', () => {
  let total = 0, off = 0
  for (const p of provinces) for (const c of atlasCities(p.slug)) {
    total++
    const [x, y] = project(c.lon, c.lat)
    if (!contains(R[p.slug], x, y)) off++
  }
  assert.ok(total > 1200)
  // islands and coast towns can fall just outside a simplified coastline; more than 1% would mean a projection fault
  assert.ok(off / total < 0.01, `${off} of ${total} cities are off their province`)
})

test('every shape and box lies on the map sheet', () => {
  for (const [slug, s] of Object.entries(PROVINCE_SHAPES)) {
    const [x, y, w, h] = s.box
    assert.ok(x >= 0 && y >= 0 && x + w <= PROVINCE_MAP.width && y + h <= PROVINCE_MAP.height, `${slug} box leaves the sheet`)
  }
})

test('frame keeps the sheet proportions and stays inside the sheet', () => {
  for (const s of Object.values(PROVINCE_SHAPES)) {
    const [x, y, w, h] = frame(s.box)
    assert.ok(Math.abs(w / h - FULL_VIEW[2] / FULL_VIEW[3]) < 0.001)
    assert.ok(x >= 0 && y >= 0 && x + w <= FULL_VIEW[2] + 0.01 && y + h <= FULL_VIEW[3] + 0.01)
    assert.ok(x <= s.box[0] + 0.01 && x + w >= s.box[0] + s.box[2] - 0.01, 'the province is cut off')
  }
})

test('long names break in two after «و»', () => {
  assert.deepEqual(nameLines('سیستان و بلوچستان'), ['سیستان و', 'بلوچستان'])
  assert.deepEqual(nameLines('فارس'), ['فارس'])
})

test('the biggest city is always named and at most 18 names are drawn', () => {
  const fars = atlasCities('fars')
  const placed = placeCities(fars.map((c) => { const [x, y] = project(c.lon, c.lat); return { slug: c.slug, name: c.name, x, y, pop: c.pop } }), 0.8)
  assert.ok(placed[0].label, 'the biggest city has no name')
  const named = placed.filter((d) => d.label)
  assert.ok(named.length > 5 && named.length <= 18)
})
