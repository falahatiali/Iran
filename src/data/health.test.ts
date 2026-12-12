/** A ratchet: the data may get better, never worse. When a number improves, lower (or raise) its line here in the same commit. */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { computeHealth, type Health } from './health'

/** at most */
const CEILING: Partial<Record<keyof Health, number>> = {
  rulersUnder40Words: 278,
  rulersUnder20Words: 165,
  eventsWithoutDescription: 108,
  dynastiesWithoutDossier: 28,
  kingsWithoutPhoto: 8,
  // these three must stay at zero
  mapEventsWithoutSources: 0,
  photosWithoutLicence: 0,
  danglingSourceIds: 0,
}
/** at least */
const FLOOR: Partial<Record<keyof Health, number>> = {
  rulersWithDossier: 101,
  kingsWithStory: 1,
  mapEventsWithCertainty: 1326,
}

test('data health: no number gets worse', () => {
  const h = computeHealth()
  for (const [k, max] of Object.entries(CEILING)) assert.ok(h[k as keyof Health] <= max!, `${k} is ${h[k as keyof Health]}, the ceiling is ${max}`)
  for (const [k, min] of Object.entries(FLOOR)) assert.ok(h[k as keyof Health] >= min!, `${k} is ${h[k as keyof Health]}, the floor is ${min}`)
})
