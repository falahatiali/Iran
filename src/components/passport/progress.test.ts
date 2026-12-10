import assert from 'node:assert/strict'
import { test } from 'node:test'
import { passportView } from './progress'
import { CATALOG } from '../../lib/passport/testkit'

test('the passport view: counts of the catalog only, badges, the nearest badge and what to read next', () => {
  const v = passportView(CATALOG, new Set(['dynasty:elam', 'figure:king-1', 'dynasty:atlantis', 'quiz'] as const))
  assert.deepEqual(v.dynasties, { have: 1, total: 8 })
  assert.deepEqual(v.figures, { have: 1, total: 12 })
  assert.equal(v.earnedBadges, 1)
  assert.equal(v.nearest!.badge.id, 'ancient')
  assert.equal(v.next[0].dynasty.slug, 'medes')
})
