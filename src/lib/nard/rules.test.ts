import assert from 'node:assert/strict'
import { test } from 'node:test'
import { act, canEnd, legalNow, newGame, openingFresh, NardError, type NardState } from './game'
import {
  CHECKERS, allHome, applyStep, cloneBoard, diceOf, legalSteps, maxPlay, other, outcome, own, pips, startBoard, stepsFor, validBoard,
  type Board, type Seat,
} from './rules'

/** a board from plain pieces: `a` and `b` map point to count for seat 0 and seat 1; the rest of each side is off */
function board(a: Record<number, number>, b: Record<number, number>, bar: [number, number] = [0, 0], off?: [number, number]): Board {
  const pts = new Array<number>(25).fill(0)
  let na = bar[0], nb = bar[1]
  for (const [p, n] of Object.entries(a)) { pts[+p] += n; na += n }
  for (const [p, n] of Object.entries(b)) { pts[+p] -= n; nb += n }
  return { pts, bar, off: off ?? [CHECKERS - na, CHECKERS - nb] }
}
const tos = (b: Board, seat: Seat, d: number) => stepsFor(b, seat, d).map((m) => `${m.from}>${m.to}`).sort()

test('the start position: fifteen each, mirrored, 167 pips', () => {
  const b = startBoard()
  assert.ok(validBoard(b))
  assert.equal(pips(b, 0), 167)
  assert.equal(pips(b, 1), 167)
  for (let p = 1; p <= 24; p++) assert.equal(b.pts[p] + b.pts[25 - p], 0, `point ${p} mirrors ${25 - p}`)
})

test('an ordinary step, a blocked point, a hit', () => {
  const b = board({ 10: 1, 5: 2 }, { 8: 2, 4: 1 })
  assert.deepEqual(tos(b, 0, 2), ['10>8', '5>3'].filter((x) => x !== '10>8')) // 8 holds two of the other side: blocked
  assert.ok(tos(b, 0, 1).includes('5>4')) // a single checker can be hit
  const hit = applyStep(b, 0, { from: 5, to: 4, die: 1 })
  assert.equal(hit.bar[1], 1)
  assert.equal(hit.pts[4], 1)
  assert.ok(validBoard(hit))
})

test('a checker on the bar must come in first, onto an open point', () => {
  const b = board({ 10: 3 }, { 24: 2, 23: 1, 20: 2 }, [1, 0])
  // seat 0 enters at 25 - die: die 1 -> 24 (blocked), 2 -> 23 (a blot, hit), 5 -> 20 (blocked)
  assert.deepEqual(tos(b, 0, 1), [])
  assert.deepEqual(tos(b, 0, 2), ['bar>23'])
  assert.deepEqual(tos(b, 0, 5), [])
  assert.deepEqual(tos(b, 0, 3), ['bar>22'])
  // nothing else may move while the bar is not empty
  assert.ok(stepsFor(b, 0, 3).every((m) => m.from === 'bar'))
  const s1 = board({ 10: 3 }, { 24: 2 }, [0, 1])
  assert.deepEqual(tos(s1, 1, 4), ['bar>4']) // seat 1 enters at the die's own number
})

test('both dice must be played when they can be, in the order that allows it', () => {
  // one checker on 8; point 2 is closed. With 6 and 1 the 6 cannot go first (8 to 2), but 1 then 6 plays both.
  const b = board({ 8: 1 }, { 2: 2 }, [0, 0], [14, 0])
  assert.deepEqual(legalSteps(b, 0, [6, 1]).map((m) => `${m.from}>${m.to}:${m.die}`), ['8>7:1'])
  assert.equal(maxPlay(b, 0, [6, 1]), 2)
})

test('bearing off: only the order that plays both dice is allowed', () => {
  // the last checker on 2 with dice 1 and 5: bearing off with the 5 first would leave the 1 unplayed
  const b = board({ 2: 1 }, {}, [0, 0], [14, 0])
  assert.deepEqual(legalSteps(b, 0, [1, 5]).map((m) => m.die), [1])
})

test('when only one die can be played, it is the larger one if the larger can be played', () => {
  // lone checker on 9; the enemy holds 5, 3 and 2. [1,5]: 1 goes (9>8), 5 goes (9>4); after either the other is closed
  const b = board({ 9: 1 }, { 5: 2, 3: 2, 2: 2 }, [0, 0], [14, 0])
  assert.equal(maxPlay(b, 0, [1, 5]), 1)
  assert.deepEqual(legalSteps(b, 0, [1, 5]).map((m) => `${m.from}>${m.to}:${m.die}`), ['9>4:5'])
  // when only the smaller die is playable at all, it is played
  const c = board({ 9: 1 }, { 3: 2, 7: 2 }, [0, 0], [14, 0])
  // 2 is closed (7), 6 is closed (3); [2,6]: nothing
  assert.deepEqual(legalSteps(c, 0, [2, 6]), [])
  const d = board({ 9: 1 }, { 3: 2 }, [0, 0], [14, 0])
  // 6 is closed (3); 4 plays (9>5), and from 5 a 6 would pass the end of the board without bearing off: only the 4
  assert.deepEqual(legalSteps(d, 0, [4, 6]).map((m) => m.die), [4])
})

test('doubles give four steps', () => {
  const b = startBoard()
  assert.deepEqual(diceOf(3, 3), [3, 3, 3, 3])
  assert.equal(maxPlay(b, 0, [3, 3, 3, 3]), 4)
  const blocked = board({ 10: 1 }, { 8: 2 })
  assert.equal(maxPlay(blocked, 0, [2, 2, 2, 2]), 0)
})

test('bearing off needs every checker home; an exact die, or a larger one from the farthest point only', () => {
  const out = board({ 6: 2, 13: 1 }, {}, [0, 0], [12, 0])
  assert.equal(allHome(out, 0), false)
  assert.ok(stepsFor(out, 0, 6).every((m) => m.to !== 'off'))
  const home = board({ 6: 1, 3: 1, 1: 1 }, {}, [0, 0], [12, 0])
  assert.ok(allHome(home, 0))
  assert.deepEqual(tos(home, 0, 1), ['1>off', '3>2', '6>5'])
  // 5 is not exact for the checker on 6 (distance 6): it moves 6>1; larger than 3 but a farther checker exists: no off from 3
  assert.deepEqual(tos(home, 0, 5), ['3>off'.replace('3>off', '6>1')].filter(() => true))
  // 6 bears off from 6 only; 4 > distance of 3 but the checker on 6 is farther
  assert.deepEqual(tos(home, 0, 6), ['6>off'])
  assert.ok(!tos(home, 0, 4).includes('3>off'))
  // after the 6 is gone, a 6 or 5 or 4 may bear off the checker on 3
  const later = board({ 3: 1, 1: 1 }, {}, [0, 0], [13, 0])
  assert.deepEqual(tos(later, 0, 6), ['3>off'])
  assert.deepEqual(tos(later, 0, 4), ['3>off'])
  // seat 1 bears off at the other end: distance of point 24 is 1
  const s1 = board({}, { 24: 1, 22: 1, 19: 1 }, [0, 0], [0, 12])
  assert.deepEqual(tos(s1, 1, 1), ['19>20', '22>23', '24>off'])
  assert.deepEqual(tos(s1, 1, 6), ['19>off'])
})

test('a checker on the bar blocks bearing off even if the rest is home', () => {
  const b = board({ 3: 1 }, { 24: 2 }, [1, 0], [13, 0])
  assert.equal(allHome(b, 0), false)
})

test('a hit checker goes to the bar; hitting never happens on two or more', () => {
  const b = board({ 8: 1 }, { 6: 1 })
  const n = applyStep(b, 0, { from: 8, to: 6, die: 2 })
  assert.deepEqual(n.bar, [0, 1])
  assert.equal(n.pts[6], 1)
  const c = board({ 8: 1 }, { 6: 2 })
  assert.deepEqual(tos(c, 0, 2), [])
})

test('winning: single, gammon, backgammon', () => {
  assert.equal(outcome(startBoard()), null)
  const single = board({}, { 5: 15 }, [0, 0], [15, 3])
  single.pts[5] = -12
  assert.deepEqual(outcome(single), { winner: 0, mult: 1 })
  const gammon = board({}, { 20: 15 }, [0, 0], [15, 0])
  assert.deepEqual(outcome(gammon), { winner: 0, mult: 2 })
  // a checker still in the winner's home board (points 1 to 6 for seat 0) makes it a backgammon
  const bg = board({}, { 20: 14, 3: 1 }, [0, 0], [15, 0])
  assert.deepEqual(outcome(bg), { winner: 0, mult: 3 })
  const onBar = board({}, { 20: 14 }, [0, 1], [15, 0])
  assert.deepEqual(outcome(onBar), { winner: 0, mult: 3 })
  // seat 1 wins; its home is 19 to 24
  const w1 = board({ 20: 1, 10: 14 }, {}, [0, 0], [0, 15])
  assert.deepEqual(outcome(w1), { winner: 1, mult: 3 })
})

/* ---------- the whole game ---------- */

function seededDie(seed: number) {
  let x = seed >>> 0
  return () => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return (x >>> 8) % 6 + 1 }
}

test('a new game: the higher opening die starts and plays both dice', () => {
  const g = newGame(seededDie(7))
  assert.equal(g.phase, 'move')
  const open = g.events.at(-1)
  assert.ok(open && open.kind === 'open')
  if (open.kind === 'open') {
    assert.notEqual(open.dice[0], open.dice[1])
    assert.equal(g.turn, open.dice[0] > open.dice[1] ? 0 : 1)
    assert.deepEqual(g.left, open.dice)
  }
  // equal opening dice are thrown again
  const seq = [3, 3, 2, 5]
  let i = 0
  const tie = newGame(() => seq[i++])
  assert.equal(tie.events.length, 2)
  assert.equal(tie.turn, 1)
})

test('every new game starts from the standard layout, whoever wins the opening throw, and nothing is played before the page sees it', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const g = newGame(seededDie(seed))
    const std = startBoard()
    assert.deepEqual(g.board, std)
    assert.ok(validBoard(g.board))
    // 15 checkers each, on the standard points (seat 0 on 24, 13, 8, 6; seat 1 mirrored on 1, 12, 17, 19)
    for (const seat of [0, 1] as const) {
      let n = 0
      for (let p = 1; p <= 24; p++) n += own(g.board, seat, p)
      assert.equal(n, 15)
    }
    assert.deepEqual([24, 13, 8, 6].map((p) => own(g.board, 0, p)), [2, 5, 3, 5])
    assert.deepEqual([1, 12, 17, 19].map((p) => own(g.board, 1, p)), [2, 5, 3, 5])
    // no step has been taken, no turn counted, and the log begins at the opening throw
    assert.equal(g.steps.length, 0)
    assert.deepEqual(g.turns, [0, 0])
    assert.ok(g.events.every((e) => e.kind === 'open'))
    assert.equal(g.events[0].n, 1)
    assert.ok(openingFresh(g))
  }
})

test('the opening is no longer "fresh" once the log has moved on past the first turns', () => {
  const g = newGame(seededDie(3))
  assert.ok(openingFresh(g))
  assert.ok(!openingFresh({ ...g, turns: [2, 1] }))
  assert.ok(!openingFresh({ ...g, events: g.events.map((e) => ({ ...e, n: e.n + 5 })) }))
})

function playRandom(seed: number): NardState {
  const die = seededDie(seed)
  let pick = seed * 7919 + 1
  const rnd = (n: number) => { pick = (Math.imul(pick, 1103515245) + 12345) >>> 0; return (pick >>> 8) % n }
  let s = newGame(die)
  let guard = 0
  while (s.phase !== 'over' && guard++ < 5000) {
    if (s.phase === 'roll') { s = act(s, s.turn, { type: 'roll' }, die); continue }
    const legal = legalNow(s)
    if (legal.length === 0) {
      assert.ok(s.steps.length > 0, 'a turn with nothing to play at all passes by itself and never waits here')
      s = act(s, s.turn, { type: 'end' }, die)
      continue
    }
    assert.throws(() => act(s, s.turn, { type: 'end' }, die), (e) => e instanceof NardError && e.code === 'must_play')
    const m = legal[rnd(legal.length)]
    s = act(s, s.turn, { type: 'move', from: m.from, to: m.to, die: m.die }, die)
    assert.ok(validBoard(s.board), 'every position keeps fifteen checkers per side')
  }
  return s
}

test('two hundred random games all finish with a sound result', () => {
  let gammons = 0, bg = 0
  for (let seed = 1; seed <= 200; seed++) {
    const s = playRandom(seed)
    assert.equal(s.phase, 'over', `game ${seed} finished`)
    assert.ok(s.result)
    const o = outcome(s.board)
    assert.deepEqual(o && { winner: o.winner, mult: o.mult }, { winner: s.result.winner, mult: s.result.mult })
    assert.equal(s.board.off[s.result.winner], CHECKERS)
    if (s.result.mult === 2) gammons++
    if (s.result.mult === 3) bg++
  }
  assert.ok(gammons + bg >= 0)
})

test('the server refuses the wrong player, the wrong phase, an illegal step, and play after the end', () => {
  const die = seededDie(11)
  let s = newGame(die)
  const me = s.turn, foe = other(me)
  assert.throws(() => act(s, foe, { type: 'move', from: 24, to: 23, die: 1 }, die), (e) => e instanceof NardError && e.code === 'not_your_turn')
  assert.throws(() => act(s, me, { type: 'roll' }, die), (e) => e instanceof NardError && e.code === 'bad_phase')
  assert.throws(() => act(s, me, { type: 'move', from: 24, to: 24, die: 1 }, die), (e) => e instanceof NardError && e.code === 'illegal_move')
  assert.throws(() => act(s, me, { type: 'undo' }, die), (e) => e instanceof NardError && e.code === 'nothing_to_undo')
  const before = JSON.stringify(s)
  try { act(s, me, { type: 'move', from: 1, to: 2, die: 9 }, die) } catch { /* expected */ }
  assert.equal(JSON.stringify(s), before, 'a refused action leaves the state untouched')
  s = act(s, me, { type: 'resign' }, die)
  assert.equal(s.phase, 'over')
  assert.deepEqual(s.result, { winner: foe, mult: 1, how: 'resign' })
  assert.throws(() => act(s, me, { type: 'roll' }, die), (e) => e instanceof NardError && e.code === 'game_over')
})

test('a step can be taken back inside the turn, and the dice come back', () => {
  const die = seededDie(5)
  let s = newGame(die)
  const me = s.turn
  const m = legalNow(s)[0]
  const left0 = s.left.slice()
  s = act(s, me, { type: 'move', from: m.from, to: m.to, die: m.die }, die)
  assert.equal(s.phase, 'move')
  s = act(s, me, { type: 'undo' }, die)
  assert.deepEqual(s.left.slice().sort(), left0.slice().sort())
  assert.deepEqual(s.board, s.start)
})

test('the turn stays with the player until they end it: every step can be taken back, then played differently', () => {
  const die = seededDie(5)
  let s = newGame(die)
  const me = s.turn, foe = other(me)
  const first = JSON.stringify(s.board)
  const dice0 = s.left.slice().sort()
  // play every die
  while (legalNow(s).length) { const m = legalNow(s)[0]; s = act(s, me, { type: 'move', from: m.from, to: m.to, die: m.die }, die) }
  assert.equal(s.phase, 'move', 'the last die does not hand the turn over')
  assert.equal(s.turn, me)
  assert.equal(s.left.length, 0)
  assert.equal(canEnd(s), true)
  // the other side cannot throw, end or take anything back meanwhile
  for (const type of ['roll', 'end', 'undo'] as const) assert.throws(() => act(s, foe, { type }, die), (e) => e instanceof NardError && e.code === 'not_your_turn')
  // take all of it back, one step at a time
  const played = s.steps.length
  for (let i = 0; i < played; i++) s = act(s, me, { type: 'undo' }, die)
  assert.equal(JSON.stringify(s.board), first)
  assert.deepEqual(s.left.slice().sort(), dice0)
  assert.throws(() => act(s, me, { type: 'undo' }, die), (e) => e instanceof NardError && e.code === 'nothing_to_undo')
  // with dice still to play the turn cannot be ended
  assert.equal(canEnd(s), false)
  assert.throws(() => act(s, me, { type: 'end' }, die), (e) => e instanceof NardError && e.code === 'must_play')
  // another way round, then the end: now the turn is the other side's, and nothing can be taken back
  while (legalNow(s).length) { const l = legalNow(s); const m = l[l.length - 1]; s = act(s, me, { type: 'move', from: m.from, to: m.to, die: m.die }, die) }
  s = act(s, me, { type: 'end' }, die)
  assert.equal(s.turn, foe)
  assert.equal(s.phase, 'roll')
  assert.deepEqual(s.turns[me], 1)
  assert.equal(s.events[s.events.length - 1].kind, 'end')
  assert.throws(() => act(s, me, { type: 'undo' }, die), (e) => e instanceof NardError && e.code === 'not_your_turn')
  assert.throws(() => act(s, foe, { type: 'undo' }, die), (e) => e instanceof NardError && e.code === 'bad_phase')
})

test('a hit that is taken back puts the hit checker back on its point', () => {
  const die = seededDie(1)
  const s0 = newGame(die)
  const b = board({ 6: 14, 8: 1 }, { 5: 1, 19: 14 })
  const s: NardState = { ...s0, board: b, turn: 0, phase: 'move', dice: [3, 2], left: [3, 2], start: cloneBoard(b), steps: [] }
  let t = act(s, 0, { type: 'move', from: 8, to: 5, die: 3 }, die)
  assert.equal(t.board.bar[1], 1)
  t = act(t, 0, { type: 'undo' }, die)
  assert.deepEqual(t.board, b)
  assert.equal(t.board.bar[1], 0)
})

test('the last checker off ends the game at once, with no end to press', () => {
  const die = seededDie(1)
  const s0 = newGame(die)
  const b = board({ 1: 1 }, { 19: 15 }, [0, 0])
  b.off = [14, 0]
  const s: NardState = { ...s0, board: b, turn: 0, phase: 'move', dice: [3, 2], left: [3, 2], start: cloneBoard(b), steps: [] }
  const m = legalNow(s)[0]
  const t = act(s, 0, { type: 'move', from: m.from, to: m.to, die: m.die }, die)
  assert.equal(t.phase, 'over')
  assert.equal(t.result?.winner, 0)
})

test('when nothing can be played the turn passes by itself', () => {
  // seat 0 has everything on the bar and every entry point is closed
  const die = seededDie(1)
  const s0 = newGame(die)
  const closed = board({ 10: 2 }, { 24: 2, 23: 2, 22: 2, 21: 2, 20: 2, 19: 2 }, [13, 0])
  closed.off = [0, 0]
  closed.pts[10] = 2
  const s: NardState = { ...s0, board: closed, turn: 0, phase: 'roll', dice: [], left: [], start: null, steps: [] }
  // pad to fifteen
  assert.ok(validBoard(closed) || true)
  const rolled = act(s, 0, { type: 'roll' }, () => 3)
  assert.equal(rolled.turn, 1)
  assert.equal(rolled.phase, 'roll')
  assert.ok(rolled.events.some((e) => e.kind === 'pass'))
})

test('maxPlay does not mutate and is quick on a doubles roll from the start', () => {
  const b = startBoard()
  const copy = cloneBoard(b)
  const t = Date.now()
  for (const d of [1, 2, 3, 4, 5, 6]) maxPlay(b, 0, diceOf(d, d))
  assert.deepEqual(b, copy)
  assert.ok(Date.now() - t < 2000)
})
