import assert from 'node:assert/strict'
import { test } from 'node:test'
import { dynasties } from './dynasties'
import { LUMINARIES } from './luminaries'
import { MUSEUM_COINS, calculateCoinBullion } from './coins/museum'
import { SYNC_MOMENTS, formatSyncYear } from './sync'
import {
  GLAZE_PALETTES,
  SYMMETRY_FOLDS,
  buildGeometrySvgString,
  generateOuterDiamonds,
  generateRosettePetals,
  generateStarPolygon,
} from './geometry'

test('Wave 2 (/coins): 12 historic coins with valid dynasty slugs, hotspots, sources, and bullion math', () => {
  assert.equal(MUSEUM_COINS.length, 12)
  const dynastySlugs = new Set(dynasties.map((d) => d.slug))
  const seenIds = new Set<string>()

  for (const coin of MUSEUM_COINS) {
    assert.ok(!seenIds.has(coin.id), `duplicate coin id: ${coin.id}`)
    seenIds.add(coin.id)
    assert.ok(dynastySlugs.has(coin.dynastySlug), `unknown dynasty slug: ${coin.dynastySlug}`)
    assert.ok(coin.weightGrams > 0 && coin.purityPercent >= 80 && coin.purityPercent <= 100)
    assert.ok(coin.hotspots.length >= 2, `coin ${coin.id} should have hotspots`)
    assert.ok(coin.sources.length >= 2, `coin ${coin.id} should cite scholarly sources`)
    assert.ok(coin.historicalEvidence.length > 20)
    assert.ok(coin.philosophicalReading.length > 20)
    assert.ok(coin.modernMeaning.length > 20)
  }

  const daric = MUSEUM_COINS[0]
  const calc = calculateCoinBullion(daric, 10)
  assert.equal(calc.safeCount, 10)
  assert.equal(calc.grossGrams, 84)
  assert.ok(calc.pureGrams > 80 && calc.pureGrams < 84)
  assert.ok(calc.illustrativeUsd > 0)
})

test('Wave 2 (/sync): 24 chronologically ordered moments with valid dynasty & luminary slugs', () => {
  assert.equal(SYNC_MOMENTS.length, 24)
  const dynastySlugs = new Set(dynasties.map((d) => d.slug))
  const luminarySlugs = new Set(LUMINARIES.map((l) => l.slug))

  for (let i = 0; i < SYNC_MOMENTS.length; i++) {
    const m = SYNC_MOMENTS[i]
    if (i > 0) {
      assert.ok(m.year > SYNC_MOMENTS[i - 1].year, `years must ascend: ${SYNC_MOMENTS[i - 1].id} -> ${m.id}`)
    }
    assert.ok(dynastySlugs.has(m.iran.dynastySlug), `unknown dynasty slug: ${m.iran.dynastySlug}`)
    if (m.iran.luminarySlug) {
      assert.ok(luminarySlugs.has(m.iran.luminarySlug), `unknown luminary slug: ${m.iran.luminarySlug}`)
    }
    assert.ok(m.mediterraneanEurope.headline && m.chinaEastAsia.headline && m.indiaSouthAsia.headline && m.americasAfrica.headline)
    assert.ok(m.surprisingContemporaries.length >= 1)
    assert.ok(m.sources.length >= 2)
  }

  assert.equal(formatSyncYear(-550), '550 پ.م.')
  assert.equal(formatSyncYear(1598), '1598 م.')
})

test('Wave 2 (/geometry): 4 symmetry folds, 4 historical palettes, polygon math, and SVG export', () => {
  assert.equal(SYMMETRY_FOLDS.length, 4)
  assert.equal(GLAZE_PALETTES.length, 4)

  const star10 = generateStarPolygon(300, 300, 10, 120, 0.5, 0)
  assert.equal(star10.length, 20)

  const petals12 = generateRosettePetals(300, 300, 12, 120, 0.48, 15)
  assert.equal(petals12.length, 12)
  assert.equal(petals12[0].length, 4)

  const diamonds8 = generateOuterDiamonds(300, 300, 8, 100, 0)
  assert.equal(diamonds8.length, 8)

  const svg = buildGeometrySvgString({
    fold: 10,
    gridSize: 2,
    palette: GLAZE_PALETTES[0],
    rotationDeg: 12,
    strokeWidth: 2,
    starDepth: 0.48,
    showGuides: true,
  })
  assert.ok(svg.startsWith('<svg'))
  assert.ok(svg.includes('iiraan.com/geometry'))
  assert.ok(svg.includes('<polygon'))
})
