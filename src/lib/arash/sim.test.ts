/* The simulation: the same seed and inputs always give the same run, a replay of the recorded log gives the result
 * the live run had, a malformed log is refused, and the rules a player can feel (true shot, shield, torch, soul
 * arrow, the last arrow's range) hold. */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ARROW, FEATHER, FLIGHT, NO_LEVELS, PLAYABLE, SIEGES, STAGE_BY_KEY, STAGES, bitCount, gateOf, loadoutOf, titleOf, type FlightStage, type SiegeStage } from './content'
import { dcos, dsin } from './math'
import { parseLog, recorder, replay } from './replay'
import { playBot } from './bot'
import { CMD, HELD, createSim, drawOf, resultOf, step, type RunConfig, type Sim } from './sim'

const cfg = (seed: number, over: Partial<RunConfig> = {}): RunConfig => ({ seed, levels: { ...NO_LEVELS }, soul: 0, people: 0, ...over })
const amol = STAGE_BY_KEY.amol as SiegeStage
const marz = STAGE_BY_KEY.marz as FlightStage

test('the deterministic sine stays within a hair of the real one', () => {
  for (let x = -20; x <= 20; x += 0.137) {
    assert.ok(Math.abs(dsin(x) - Math.sin(x)) < 1e-6, `sin ${x}`)
    assert.ok(Math.abs(dcos(x) - Math.cos(x)) < 1e-6, `cos ${x}`)
  }
})

test('the catalog: twelve stages in order, playable ones gated by the one before, titles and costs', () => {
  assert.deepEqual(STAGES.map((s) => s.no), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])
  assert.equal(new Set(STAGES.map((s) => s.key)).size, 12)
  assert.deepEqual(PLAYABLE.map((s) => s.key), ['amol', 'kharman', 'pol', 'dezhkub', 'marz'])
  assert.deepEqual([gateOf('amol'), gateOf('kharman'), gateOf('marz')], [null, 'amol', 'dezhkub'])
  assert.deepEqual([titleOf(0), titleOf(4), titleOf(14), titleOf(99)], ['نوکمان', 'تیرانداز', 'کمان‌دار', 'کمانگیر'])
  assert.deepEqual(loadoutOf({ bow: 5, string: 5, quiver: 9 }), { speed: 1.3, dmg: 2, drawTicks: 15, trueTicks: 29, coolTicks: 9, extra: 5 })
  assert.equal(bitCount(7), 3)
  for (const s of SIEGES) assert.ok(s.waves.length >= 3 && s.people > 0, s.key)
})

test('a run is the same every time, and the replay of its log gives the same result', () => {
  for (const stage of SIEGES) {
    const one = playBot(stage, cfg(4242)), two = playBot(stage, cfg(4242)), other = playBot(stage, cfg(77))
    assert.deepEqual(one.result, two.result, stage.key)
    assert.deepEqual(one.flat, two.flat)
    assert.notDeepEqual(one.flat, other.flat, 'another seed is another battle')
    const log = parseLog(one.flat, stage.maxTicks)
    assert.ok(log)
    assert.deepEqual(replay(stage, cfg(4242), log), one.result, `replay of ${stage.key}`)
    assert.ok(one.result.kills > 0 && one.result.shots > 0)
  }
})

test('the first stage can be won from the wall by a careful archer, with all three feathers', () => {
  const { result } = playBot(amol, cfg(11))
  assert.equal(result.win, true)
  assert.equal(result.waves, 3)
  assert.equal(result.feathers & FEATHER.done, FEATHER.done)
  assert.equal(result.feathers & FEATHER.extra, FEATHER.extra, 'never left the wall')
  assert.ok(result.trues > 5 && result.people > 0 && result.people <= amol.people)
})

test('doing nothing loses what is defended, and earns nothing', () => {
  const { result } = playBot(amol, cfg(5), { idle: true })
  assert.deepEqual([result.win, result.objective, result.feathers, result.people, result.kills], [false, 0, 0, 0, 0])
})

test('a full draw released in the window is a true shot; an early release is weak or nothing', () => {
  const shoot = (wait: number) => {
    const sim = createSim(amol, cfg(1))
    step(sim, [[1, CMD.aim, 0, 0]])
    for (let i = 0; i < wait; i++) step(sim, [])
    const draw = drawOf(sim)
    step(sim, [[sim.tick + 1, CMD.fire, -200, 100]])
    return { draw, arrows: sim.arrows.length, crit: sim.arrows[0]?.crit ?? false, v: sim.arrows[0] ? Math.hypot(sim.arrows[0].vx, sim.arrows[0].vy) : 0 }
  }
  assert.equal(shoot(1).arrows, 0, 'barely drawn: no arrow')
  const half = shoot(14), full = shoot(36), late = shoot(80)
  assert.ok(half.arrows === 1 && !half.crit && half.v < full.v)
  assert.equal(full.crit, true)
  assert.equal(late.crit, false, 'held too long')
  assert.ok(Math.abs(full.v / late.v - 1.25) < 0.01)
})

test('special arrows: the quiver runs out, a soul arrow costs life and is refused when life is low', () => {
  const sim = createSim(STAGE_BY_KEY.kharman as SiegeStage, cfg(3))
  const loose = (type: number) => {
    while (sim.a.cool > 0 || sim.a.aimAt >= 0) step(sim, [])
    step(sim, [[sim.tick + 1, CMD.aim, 0, 0]])
    for (let i = 0; i < 20; i++) step(sim, [])
    step(sim, [[sim.tick + 1, CMD.fire, -1400, 60 + 1000 * type]])
    return sim.arrows[sim.arrows.length - 1]!.type
  }
  assert.deepEqual([loose(ARROW.fire), loose(ARROW.fire), loose(ARROW.fire), loose(ARROW.fire)], [1, 1, 1, 0])
  assert.deepEqual([loose(ARROW.soul), sim.a.hp], [3, 80])
  sim.a.hp = 20
  assert.deepEqual([loose(ARROW.soul), sim.a.hp], [0, 20])
})

test('a malformed log is refused', () => {
  assert.equal(parseLog('x', 100), null)
  assert.equal(parseLog([1, 1, 0], 100), null)
  assert.equal(parseLog([5, 1, 0, 0, 4, 1, 0, 0], 100), null, 'ticks must not go back')
  assert.equal(parseLog([1, 9, 0, 0], 100), null, 'unknown command')
  assert.equal(parseLog([1, 1, 0.5, 0], 100), null)
  assert.equal(parseLog([101, 1, 0, 0], 100), null, 'after the end')
  assert.equal(parseLog([0, 1, 0, 0], 100), null)
  assert.deepEqual(parseLog([1, 1, 0, 0, 1, 2, -300, 100], 100), [[1, 1, 0, 0], [1, 2, -300, 100]])
})

/** the last arrow: full draw, released between two heartbeats, then glide and breathe as soon as it falls */
function fly(c: RunConfig, help = true) {
  const sim: Sim = createSim(marz, c), rec = recorder()
  rec.push(CMD.aim)
  while (!sim.over) {
    if (sim.phase === 'aim' && sim.a.aimAt >= 0 && sim.tick - sim.a.aimAt > sim.L.drawTicks && (sim.tick + 1) % 54 === 40) rec.push(CMD.fire, -700, 100)
    if (help && sim.phase === 'fly' && sim.dart && sim.dart.vy > 0) { if (!(sim.held & HELD.jump)) rec.push(CMD.held, HELD.jump); rec.push(CMD.breath) }
    step(sim, rec.take(sim.tick + 1))
  }
  return { result: resultOf(sim), flat: rec.flat }
}

test('the last arrow flies farther with more life kept, more people saved and a better bow, and replays exactly', () => {
  const bare = fly(cfg(9)), soul = fly(cfg(9, { soul: 100 })), folk = fly(cfg(9, { soul: 100, people: 60 }))
  const best = fly(cfg(9, { soul: 100, people: 60, levels: { bow: 5, string: 0, quiver: 0 } }))
  assert.ok(bare.result.win && bare.result.range > 800, `bare ${bare.result.range}`)
  assert.ok(soul.result.range > bare.result.range * 1.5)
  assert.ok(folk.result.range > soul.result.range)
  assert.ok(best.result.range > FLIGHT.river, `the best archer reaches the river: ${best.result.range}`)
  assert.ok(folk.result.range < FLIGHT.river, 'without the bow the river is out of reach')
  assert.equal(best.result.feathers, 7)
  assert.equal(bare.result.feathers, FEATHER.done)
  assert.equal(best.result.score, best.result.range)
  assert.deepEqual(replay(marz, cfg(9, { soul: 100, people: 60 }), parseLog(folk.flat, marz.maxTicks)!), folk.result)
  assert.ok(fly(cfg(9, { soul: 100 }), false).result.range < soul.result.range, 'gliding and breath help')
})

test('an arrow never released is not a border', () => {
  const sim = createSim(marz, cfg(2))
  while (!sim.over) step(sim, [])
  assert.deepEqual([resultOf(sim).win, resultOf(sim).range, sim.tick > marz.maxTicks], [false, 0, true])
})
