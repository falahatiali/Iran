import assert from 'node:assert/strict'
import { test } from 'node:test'
import { JOURNEYS } from '../data/journeys'
import { buildJourneys } from './journeys'

test('every journey step resolves to a real page with a title', () => {
  const built = buildJourneys()
  for (const [i, j] of JOURNEYS.entries()) {
    assert.equal(built[i].steps.length, j.steps.length, `${j.slug}: a step did not resolve`)
    for (const s of built[i].steps) assert.ok(s.title && s.blurb, `${j.slug}: ${s.path}`)
    assert.equal(new Set(j.steps).size, j.steps.length, `${j.slug}: repeated step`)
  }
  assert.equal(JOURNEYS.find((j) => j.slug === 'cyrus-to-pahlavi')!.steps.length, 20)
})
