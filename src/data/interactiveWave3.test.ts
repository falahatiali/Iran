import assert from 'node:assert/strict'
import { test } from 'node:test'
import { CUISINE_DISHES, IRAN_INGREDIENTS } from './cuisine'
import {
  FIFTY_EIGHT_GOAL,
  NARD_SYMBOLISM,
  SHATRANJ_PUZZLES,
  buildFiftyEightTrackCoords,
  evaluateNardRound,
  resolveFiftyEightMove,
  rollBinarySticks,
  rollTwoDice,
  validateShatranjMove,
} from './ancientGames'
import { MYTH_RADAR_ITEMS } from './myths'
import { MYTHS } from './doors/myths'

test('Wave 3 (/cuisine): 12 dishes, 8 ingredient origins, valid cross-references and 3-layer separation', () => {
  assert.equal(CUISINE_DISHES.length, 12)
  assert.equal(IRAN_INGREDIENTS.length, 8)
  const dishIds = new Set(CUISINE_DISHES.map((d) => d.id))
  const ingIds = new Set(IRAN_INGREDIENTS.map((i) => i.id))

  for (const ing of IRAN_INGREDIENTS) {
    assert.ok(ing.dishIds.length >= 2, `ingredient ${ing.id} should link to >=2 dishes`)
    for (const id of ing.dishIds) assert.ok(dishIds.has(id), `unknown dishId ${id} on ${ing.id}`)
  }

  for (const d of CUISINE_DISHES) {
    assert.ok(d.recipe.historicIngredients.length >= 3)
    assert.ok(d.recipe.modernSteps.length >= 3)
    assert.ok(d.threeLayers.evidence && d.threeLayers.philosophy && d.threeLayers.today)
    assert.ok(d.sources.length >= 2)
    for (const iid of d.ingredientIds) assert.ok(ingIds.has(iid), `unknown ingredientId ${iid} on ${d.id}`)
  }
})

test('Wave 3 (/ancient-games): 58-holes mechanics, 4 Shatranj puzzles, and Nard round evaluator', () => {
  const coords = buildFiftyEightTrackCoords()
  assert.equal(coords.player.length, FIFTY_EIGHT_GOAL)
  assert.equal(coords.ai.length, FIFTY_EIGHT_GOAL)

  // All dark (0,0,0,0) => 5 steps
  const roll5 = rollBinarySticks(() => 0.1)
  assert.equal(roll5.steps, 5)
  // Shortcut 6 -> 19
  const shortcut = resolveFiftyEightMove(4, 2)
  assert.equal(shortcut.event, 'shortcut')
  assert.equal(shortcut.finalPos, 19)
  // Setback 24 -> 14
  const setback = resolveFiftyEightMove(21, 3)
  assert.equal(setback.event, 'setback')
  assert.equal(setback.finalPos, 14)
  // Exact win at 29
  const win = resolveFiftyEightMove(26, 3)
  assert.equal(win.event, 'win')
  assert.equal(win.finalPos, 29)
  // Overshoot stays put
  const over = resolveFiftyEightMove(27, 4)
  assert.equal(over.event, 'overshoot')
  assert.equal(over.finalPos, 27)

  // 4 Shatranj puzzles
  assert.equal(SHATRANJ_PUZZLES.length, 4)
  for (const p of SHATRANJ_PUZZLES) {
    assert.equal(validateShatranjMove(p, p.solution.from, p.solution.to), true)
    assert.equal(validateShatranjMove(p, [0, 0], [7, 7]), false)
  }

  // Nard symbolism + round evaluator
  assert.equal(NARD_SYMBOLISM.length, 4)
  const dice = rollTwoDice(() => 0.5)
  assert.equal(dice[0], 4)
  assert.equal(dice[1], 4)
  const round = evaluateNardRound('bold', [6, 6], [2, 3])
  assert.ok(round.playerGain > round.aiGain)
})

test('Wave 3 (/myths): 15 myth-radar claims with valid doorSlug references and scholarly sources', () => {
  assert.equal(MYTH_RADAR_ITEMS.length, 15)
  const doorSlugs = new Set(MYTHS.entries.map((e) => e.slug))
  const seen = new Set<string>()
  for (const item of MYTH_RADAR_ITEMS) {
    assert.ok(!seen.has(item.id), `duplicate myth id: ${item.id}`)
    seen.add(item.id)
    assert.ok(item.evidence.length > 40)
    assert.ok(item.misconceptionOrigin.length > 30)
    assert.ok(item.sources.length >= 2)
    if (item.doorSlug) {
      assert.ok(doorSlugs.has(item.doorSlug), `unknown doorSlug: ${item.doorSlug}`)
    }
  }
})
