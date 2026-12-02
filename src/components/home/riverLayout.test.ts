import assert from 'node:assert/strict'
import { test } from 'node:test'
import { RIVER_ANCHORS, eraBands, packLanes, riverPos } from './riverLayout'

test('the river scale runs 0 → 1, monotonically, through every anchor', () => {
  assert.equal(riverPos(-9999), 0)
  assert.equal(riverPos(9999), 1)
  for (const [y, p] of RIVER_ANCHORS) assert.ok(Math.abs(riverPos(y) - p) < 1e-9, String(y))
  let last = -1
  for (let y = -3300; y <= 2026; y += 7) { const p = riverPos(y); assert.ok(p >= last, String(y)); last = p }
})

test('overlapping dynasties get separate lanes; successive ones share a lane', () => {
  const { placed, lanes } = packLanes([
    { slug: 'a', era: 'x', start: 224, end: 651 },
    { slug: 'b', era: 'x', start: 300, end: 400 },
    { slug: 'c', era: 'x', start: 700, end: 900 },
  ])
  const lane = (s: string) => placed.find((p) => p.item.slug === s)!.lane
  assert.equal(lanes, 2)
  assert.notEqual(lane('a'), lane('b'))
  assert.equal(lane('c'), 0)
})

test('no two spans in one lane overlap, and a living dynasty runs to now', () => {
  const items = [
    { slug: 'p', era: 'm', start: 1925, end: 1979 }, { slug: 'r', era: 'm', start: 1979, end: null },
    { slug: 'q', era: 'm', start: 1789, end: 1925 }, { slug: 'z', era: 'm', start: 1751, end: 1794 },
  ]
  const { placed } = packLanes(items)
  for (const a of placed) for (const b of placed) {
    if (a === b || a.lane !== b.lane) continue
    assert.ok(a.from + a.width <= b.from || b.from + b.width <= a.from, `${a.item.slug}/${b.item.slug}`)
  }
  const r = placed.find((p) => p.item.slug === 'r')!
  assert.ok(Math.abs(r.from + r.width - 1) < 1e-9)
})

test('era bands tile the river in order', () => {
  const bands = eraBands([
    { slug: 'e', era: 'ancient', start: -3200, end: -539 }, { slug: 's', era: 'classical', start: -312, end: 651 },
    { slug: 'q', era: 'modern', start: 1789, end: null },
  ], ['ancient', 'classical', 'medieval', 'modern'])
  assert.deepEqual(bands.map((b) => b.era), ['ancient', 'classical', 'modern'])
  for (let i = 1; i < bands.length; i++) assert.equal(bands[i].from, bands[i - 1].to)
  assert.equal(bands.at(-1)!.to, 1)
})
