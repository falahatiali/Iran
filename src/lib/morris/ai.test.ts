import test from 'node:test'
import assert from 'node:assert/strict'
import { chooseMorrisAction, playMorrisBotTurn } from './ai'
import { actMorris, newMorrisGame, type Cell, type MorrisState } from './rules'

test('bot always picks a legal move at all 3 levels and completes mill+capture in one turn', () => {
  const board: Cell[] = Array(24).fill(null)
  board[0] = 1; board[1] = 1 // seat 1 can complete [0,1,2] by placing at 2
  board[12] = 0; board[20] = 0 // seat 0 has stones elsewhere with no fork on 6
  const state: MorrisState = { ...newMorrisGame(1), board, inHand: [10, 10], phase: 'place', turn: 1 }
  for (const level of [1, 2, 3] as const) {
    const next = playMorrisBotTurn(state, 1, level, () => 0.4)
    assert.equal(next.turn, 0)
    assert.notEqual(next.phase, 'remove')
  }
  // Master bot takes the immediate mill at 2 and captures one of seat 0's stones
  const masterNext = playMorrisBotTurn(state, 1, 3, () => 0.1)
  assert.equal(masterNext.board[2], 1)
  assert.equal(masterNext.captured[1], 1)
})

test('bot vs bot plays a full game cleanly and quickly', () => {
  let s = newMorrisGame(0)
  let seed = 42
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32 }
  const t0 = Date.now()
  let turns = 0
  while (s.phase !== 'over' && turns++ < 150) {
    const act = chooseMorrisAction(s, s.turn, s.turn === 0 ? 2 : 1, rnd)
    assert.ok(act !== null)
    s = actMorris(s, s.turn, act)
  }
  assert.equal(s.phase, 'over')
  assert.ok(Date.now() - t0 < 5000, 'bot game should be fast')
})
