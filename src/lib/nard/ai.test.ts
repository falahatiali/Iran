import assert from 'node:assert/strict'
import { test } from 'node:test'
import { chooseTurn, evaluate, turnOptions } from './ai'
import { act, legalNow, newGame, type NardState } from './game'
import { CHECKERS, diceOf, startBoard, validBoard, type Board } from './rules'

function seeded(seed: number) {
  let x = seed >>> 0
  const next = () => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 2 ** 32 }
  return { next, die: () => Math.floor(next() * 6) + 1 }
}

test('every option from the start is a complete, legal play of the roll', () => {
  const b = startBoard()
  for (let x = 1; x <= 6; x++) for (let y = x; y <= 6; y++) {
    const opts = turnOptions(b, 0, diceOf(x, y))
    assert.ok(opts.length > 0)
    for (const o of opts) {
      assert.equal(o.moves.length, x === y ? 4 : 2, `${x}-${y} uses all its dice from the start`)
      assert.ok(validBoard(o.board))
    }
  }
})

test('the score likes the safer position: a blot within reach scores lower', () => {
  const safe: Board = startBoard()
  const risky = startBoard()
  risky.pts[6] = 4; risky.pts[5] = 1; risky.pts[8] = 3 // one blot on the 5 point, in the enemy's reach
  assert.ok(evaluate(safe, 0) > evaluate(risky, 0))
})

function play(seed: number, levels: [1 | 2 | 3, 1 | 2 | 3]): NardState {
  const r = seeded(seed)
  let s = newGame(r.die)
  let guard = 0
  while (s.phase !== 'over' && guard++ < 3000) {
    if (s.phase === 'roll') { s = act(s, s.turn, { type: 'roll' }, r.die); continue }
    const moves = chooseTurn(s.board, s.turn, s.left, levels[s.turn], r.next)
    assert.ok(moves.length > 0)
    for (const m of moves) {
      assert.ok(legalNow(s).some((x) => x.from === m.from && x.to === m.to && x.die === m.die), 'the computer only plays legal steps')
      s = act(s, s.turn, { type: 'move', from: m.from, to: m.to, die: m.die }, r.die)
      if (s.phase !== 'move') break
    }
    if (s.phase === 'move') s = act(s, s.turn, { type: 'end' }, r.die)
  }
  return s
}

test('computer against computer: games finish, and the stronger level wins more often than the weakest', () => {
  let strong = 0
  const N = 30
  for (let seed = 1; seed <= N; seed++) {
    // alternate who sits where so the first move does not decide it
    const strongSeat = seed % 2 === 0 ? 0 : 1
    const levels: [1 | 2 | 3, 1 | 2 | 3] = strongSeat === 0 ? [2, 1] : [1, 2]
    const s = play(seed, levels)
    assert.equal(s.phase, 'over', `game ${seed} ended`)
    assert.equal(s.board.off[s.result!.winner], CHECKERS)
    if (s.result!.winner === strongSeat) strong++
  }
  assert.ok(strong > N * 0.6, `level 2 won ${strong} of ${N} against level 1`)
})

test('the master level answers within a fair time', () => {
  const r = seeded(99)
  const b = startBoard()
  const t = Date.now()
  chooseTurn(b, 0, [6, 5], 3, r.next)
  chooseTurn(b, 0, [4, 4, 4, 4], 3, r.next)
  assert.ok(Date.now() - t < 3000, `took ${Date.now() - t} ms`)
})
