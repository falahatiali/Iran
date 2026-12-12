import assert from 'node:assert/strict'
import { test } from 'node:test'
import { BASEMAP } from '../basemap'
import { dynasties } from '../dynasties'
import { HERITAGE } from '../heritage'
import { ROADS } from './index'

test('every stop is a place on the basemap, and the links exist', () => {
  const dyn = new Set(dynasties.map((d) => d.slug))
  const heritage = new Set(HERITAGE.map((h) => `/heritage/${h.slug}`))
  for (const r of ROADS) {
    assert.ok(r.stops.length >= 2 && r.refs.length >= 1 && r.text.length >= 1, r.slug)
    for (const s of r.stops) {
      assert.ok(s.lon >= 18 && s.lon <= 80 && s.lat >= 12 && s.lat <= 50, `${r.slug}: ${s.name} is off the map`)
    }
    for (const l of r.see) assert.ok(l.href === '/archives' || heritage.has(l.href) || (l.href.startsWith('/dynasty/') && dyn.has(l.href.slice(9))), `${r.slug}: ${l.href}`)
  }
  assert.equal(BASEMAP.width, 800)
})
