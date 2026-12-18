import assert from 'node:assert/strict'
import test from 'node:test'
import { dynasties } from '../dynasties'
import { HERITAGE } from '../heritage'
import { publicPaths } from '../../lib/publicPaths'
import { MONUMENTS, MONUMENT_ERAS, monumentBySlug } from './index'

test('all 8 flagship monuments are defined with complete four-layer dossiers', () => {
  assert.equal(MONUMENTS.length, 8)
  const expectedSlugs = [
    'taq-kasra',
    'persepolis',
    'pasargadae',
    'chogha-zanbil',
    'arg-e-bam',
    'gonbad-e-qabus',
    'naqsh-e-jahan',
    'azadi-tower',
  ]
  assert.deepEqual(
    MONUMENTS.map((m) => m.slug),
    expectedSlugs,
  )

  const dynastySlugs = new Set(dynasties.map((d) => d.slug))
  const heritageSlugs = new Set(HERITAGE.map((h) => h.slug))
  const eraIds = new Set(MONUMENT_ERAS.filter((e) => e.id !== 'all').map((e) => e.id))

  for (const m of MONUMENTS) {
    assert.equal(monumentBySlug(m.slug), m)
    assert.ok(eraIds.has(m.eraId), `unknown eraId ${m.eraId} on ${m.slug}`)
    assert.ok(dynastySlugs.has(m.dynastySlug), `unknown dynastySlug ${m.dynastySlug} on ${m.slug}`)
    if (m.heritageSlug) {
      assert.ok(heritageSlugs.has(m.heritageSlug), `unknown heritageSlug ${m.heritageSlug} on ${m.slug}`)
    }
    assert.ok(m.heightMeters > 0)
    assert.ok(m.historicalEvidence.length > 40)
    assert.ok(m.conjecturalBoundary.length > 40)
    assert.ok(m.philosophicalReading.length > 40)
    assert.ok(m.todayMeaning.length > 40)
    assert.ok(m.comparisons.length >= 3)
    assert.ok(m.hotspots.length >= 3)
    assert.ok(m.sources.length >= 2)
  }
})

test('monuments landing and all 8 detail routes are included in publicPaths sitemap', () => {
  const paths = new Set(publicPaths())
  assert.ok(paths.has('/monuments'))
  for (const m of MONUMENTS) {
    assert.ok(paths.has(`/monuments/${m.slug}`), `missing /monuments/${m.slug} in publicPaths`)
  }
})
