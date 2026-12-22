import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { IRAN_CAPITALS } from './capitals'
import { CHAPAR_ROUTES, TRAVEL_MODES, simulateJourney } from './chapar'
import {
  HISTORICAL_DILEMMAS,
  INITIAL_METERS,
  applyDecisionDeltas,
  evaluateGovernanceProfile,
} from './decisions'
import { dynasties } from './dynasties'
import { SCRIPT_EVOLUTION, SCRIPT_PRESETS, transliteratePersian } from './scripts'

describe('Wave 1 interactive data modules', () => {
  it('transliterates Persian presets and arbitrary text into 5 scripts', () => {
    assert.ok(SCRIPT_PRESETS.length >= 6)
    assert.ok(SCRIPT_EVOLUTION.length >= 6)

    const iran = transliteratePersian('ایران')
    assert.equal(iran.cuneiform, '𐎠𐎼𐎹𐎠𐎴𐎠𐎶')
    assert.ok(iran.pahlavi.length > 0)
    assert.ok(iran.avestan.length > 0)
    assert.ok(iran.syllables.length >= 4)

    const custom = transliteratePersian('آزادی و خرد')
    assert.ok(custom.cuneiform.includes('𐏐'))
    assert.ok(custom.syllables.some((s) => s.sign === '𐏐'))
    assert.ok(custom.pahlavi.length > 0)
    assert.ok(custom.avestan.length > 0)
  })

  it('has 6 authentic historical dilemmas with bounded governance meters', () => {
    assert.equal(HISTORICAL_DILEMMAS.length, 6)
    let state = { ...INITIAL_METERS }

    for (const d of HISTORICAL_DILEMMAS) {
      assert.equal(d.choices.length, 3)
      assert.ok(d.source.length > 5)
      state = applyDecisionDeltas(state, d.choices[0].deltas)
      assert.ok(state.treasury >= 0 && state.treasury <= 100)
      assert.ok(state.stability >= 0 && state.stability <= 100)
      assert.ok(state.freedom >= 0 && state.freedom <= 100)
      assert.ok(state.knowledge >= 0 && state.knowledge <= 100)
    }

    const profile = evaluateGovernanceProfile(state)
    assert.ok(profile.title.length > 5)
    assert.ok(profile.description.length > 20)
  })

  it('links every capital to a real dynasty slug and valid SVG map coordinates', () => {
    const validSlugs = new Set(dynasties.map((d) => d.slug))
    assert.ok(IRAN_CAPITALS.length >= 16)

    for (const cap of IRAN_CAPITALS) {
      assert.ok(validSlugs.has(cap.dynastySlug), `unknown dynastySlug ${cap.dynastySlug} for ${cap.id}`)
      assert.ok(cap.x > 0 && cap.x < 720)
      assert.ok(cap.y > 0 && cap.y < 460)
      assert.ok(cap.monuments.length >= 1)
    }
  })

  it('computes realistic chapar journey comparisons across all 6 routes and 5 modes', () => {
    assert.equal(CHAPAR_ROUTES.length, 6)
    assert.equal(TRAVEL_MODES.length, 5)

    const royalRoad = CHAPAR_ROUTES[0]
    const chapar = simulateJourney(royalRoad, TRAVEL_MODES[0])
    const caravan = simulateJourney(royalRoad, TRAVEL_MODES[1])
    const modern = simulateJourney(royalRoad, TRAVEL_MODES[4])

    assert.ok(chapar.daysExact > 6 && chapar.daysExact < 15)
    assert.ok(caravan.daysExact > chapar.daysExact * 5)
    assert.ok(modern.daysExact < chapar.daysExact)
    assert.equal(chapar.stationsCount, royalRoad.stationsHistorical)
    assert.ok(caravan.waterLiters > chapar.waterLiters)
  })
})
