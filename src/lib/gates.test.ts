import { test } from 'node:test'
import assert from 'node:assert/strict'
import { defaultGates, GATE_IDS, GATES, isGateId, isWalled, resolveGates } from './gates'

test('every door has a label, a pitch and at most three perks', () => {
  for (const id of GATE_IDS) {
    const g = GATES[id]
    assert.ok(g.label && g.pitch && g.where, id)
    assert.ok(g.perks.length >= 1 && g.perks.length <= 3, id)
    assert.match(id, /^[a-z][a-z0-9-]{1,30}$/)
  }
})

test('the admin\'s choice wins over the default; unknown doors are ignored', () => {
  const d = defaultGates()
  assert.equal(d['fal-diary'], true)
  assert.equal(d.notebook, false)
  const s = resolveGates([{ id: 'notebook', enabled: true }, { id: 'fal-diary', enabled: false }, { id: 'gone', enabled: true }])
  assert.equal(s.notebook, true)
  assert.equal(s['fal-diary'], false)
  assert.deepEqual(Object.keys(s).sort(), [...GATE_IDS].sort())
})

test('only a known guest is stopped, and only at a closed door', () => {
  const gates = { ...defaultGates(), notebook: true }
  assert.equal(isWalled(gates, 'notebook', false), true)
  assert.equal(isWalled(gates, 'notebook', true), false)
  assert.equal(isWalled(gates, 'notebook', null), false)
  assert.equal(isWalled(gates, 'year-report', false), false)
  assert.equal(isWalled(null, 'fal-diary', false), true)
  assert.equal(isGateId('notebook'), true)
  assert.equal(isGateId('toString'), false)
})
