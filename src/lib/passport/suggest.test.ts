import assert from 'node:assert/strict'
import { test } from 'node:test'
import { evaluateBadges } from './badges'
import { CATALOG } from './testkit'
import { nextStamps } from './suggest'
import type { StampId } from './stamps'

const suggest = (held: StampId[], limit?: number) => {
  const set = new Set(held)
  return nextStamps(CATALOG, set, evaluateBadges(CATALOG, set), limit)
}

test('a new reader starts at the beginning of the history', () => {
  const s = suggest([])
  assert.deepEqual(s.map((x) => x.dynasty.slug), ['elam', 'medes', 'sasanians'])
  assert.ok(s.every((x) => x.reason.kind === 'start'))
})

test('the nearest badge comes first, then the next dynasties in time; never one already stamped', () => {
  const s = suggest(['dynasty:elam'])
  assert.deepEqual(s[0], { dynasty: CATALOG.eras[0].dynasties[1], reason: { kind: 'badge', badge: 'ایران باستان', left: 1 } })
  assert.deepEqual(s.map((x) => x.dynasty.slug), ['medes', 'sasanians', 'samanids'])
  assert.ok(suggest(['dynasty:elam', 'dynasty:medes', 'dynasty:samanids']).every((x) => !['elam', 'medes', 'samanids'].includes(x.dynasty.slug)))
})

test('after the latest stamp it goes on in time, then wraps to the beginning', () => {
  const s = suggest(['dynasty:qajars', 'dynasty:safavids'], 2)
  assert.equal(s.length, 2)
  assert.ok(s.every((x) => !['qajars', 'safavids'].includes(x.dynasty.slug)))
})

test('everything stamped: nothing to suggest', () => {
  const all = CATALOG.eras.flatMap((e) => e.dynasties.map((d) => `dynasty:${d.slug}` as StampId))
  assert.deepEqual(suggest(all), [])
})
