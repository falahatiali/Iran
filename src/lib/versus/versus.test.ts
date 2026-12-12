import assert from 'node:assert/strict'
import { test } from 'node:test'
import { dynasties } from '../../data/dynasties'
import { VERSUS_PAIRS } from '../../data/versus'
import { ordered, reignLength, relation } from './versus'

test('every chosen pair is two different rulers of the data, written once', () => {
  const rulers = new Map(dynasties.flatMap((d) => d.rulers.map((r) => [r.id, r])))
  const seen = new Set<string>()
  for (const p of VERSUS_PAIRS) {
    assert.ok(rulers.has(p.a) && rulers.has(p.b), `${p.a} / ${p.b}`)
    assert.notEqual(p.a, p.b)
    const key = [p.a, p.b].sort().join('|')
    assert.ok(!seen.has(key), `${key} twice`)
    seen.add(key)
    assert.ok(p.why.length > 20 && p.why.length < 130, p.why)
    const [x, y] = ordered(rulers.get(p.a)!, rulers.get(p.b)!)
    assert.equal(x.id, p.a, `${p.a} is the earlier ruler, list him first`)
    assert.ok(y)
  }
})

test('reign length and the relation of two reigns', () => {
  assert.equal(reignLength({ start: -559, end: -530 }), 29)
  assert.equal(reignLength({ start: 1979, end: null }), null)
  assert.deepEqual(relation({ start: -559, end: -530 }, { start: -522, end: -486 }), { kind: 'gap', years: 8 })
  assert.deepEqual(relation({ start: 1000, end: 1030 }, { start: 1020, end: 1050 }), { kind: 'overlap', from: 1020, to: 1030 })
  assert.deepEqual(relation({ start: 1050, end: 1100 }, { start: 1000, end: 1020 }), { kind: 'gap', years: 30 })
  assert.deepEqual(relation({ start: 1925, end: 1941 }, { start: 1941, end: 1979 }), { kind: 'gap', years: 0 })
})
