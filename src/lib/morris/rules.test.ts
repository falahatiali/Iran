import test from 'node:test'
import assert from 'node:assert/strict'
import {
  ADJ, EDGES, FIFTY_MOVE_PLIES, MILLS, POINT_COORDS, POINT_MILLS, POINTS_COUNT,
  actMorris, countStones, isFlying, legalMorrisMoves, millsAt, newMorrisGame, removableStones, soundMorris,
  type Cell, type MorrisState,
} from './rules'

test('board geometry: 24 points, 20 mills, 40 symmetric undirected edges', () => {
  assert.equal(POINT_COORDS.length, POINTS_COUNT)
  assert.equal(MILLS.length, 20)
  assert.equal(EDGES.length, 40)
  // Every edge is symmetric and has no self-loops
  for (let a = 0; a < POINTS_COUNT; a++) {
    assert.ok(ADJ[a].length === 3 || ADJ[a].length === 4, 'degree must be 3 or 4')
    for (const b of ADJ[a]) {
      assert.notEqual(a, b)
      assert.ok(ADJ[b].includes(a), 'adjacency must be symmetric')
    }
  }
  // Diagonal corner mills exist (distinguishes 12-men from 9-men morris)
  for (const diag of [[0, 8, 16], [2, 10, 18], [4, 12, 20], [6, 14, 22]]) {
    assert.ok(MILLS.some((m) => m[0] === diag[0] && m[1] === diag[1] && m[2] === diag[2]))
  }
  // Every point belongs to 2 or 3 mills
  for (let pt = 0; pt < POINTS_COUNT; pt++) {
    assert.ok(POINT_MILLS[pt].length >= 2 && POINT_MILLS[pt].length <= 3)
  }
})

test('placing, mill formation, capture protection, and all-in-mill exception', () => {
  let s = newMorrisGame(0)
  assert.equal(soundMorris(s), true)
  // Seat 0 builds diagonal mill [0, 8, 16], seat 1 builds [2, 3, 4] + non-mill at 5
  s = actMorris(s, 0, { type: 'place', to: 0 })
  s = actMorris(s, 1, { type: 'place', to: 2 })
  s = actMorris(s, 0, { type: 'place', to: 8 })
  s = actMorris(s, 1, { type: 'place', to: 3 })
  s = actMorris(s, 0, { type: 'place', to: 1 }) // not a mill yet
  s = actMorris(s, 1, { type: 'place', to: 4 }) // seat 1 completes [2,3,4] mill!
  assert.equal(s.phase, 'remove')
  assert.equal(s.turn, 1)
  s = actMorris(s, 1, { type: 'remove', at: 1 })
  assert.equal(s.phase, 'place')
  assert.equal(s.turn, 0)
  // Now seat 1 has ONLY a mill [2,3,4]. Seat 0 completes diagonal [0,8,16]!
  s = actMorris(s, 0, { type: 'place', to: 16 })
  assert.equal(s.phase, 'remove')
  // Since ALL of seat 1's stones are in a mill, seat 0 may remove any of [2,3,4]
  assert.deepEqual(removableStones(s.board, 1).sort((a, b) => a - b), [2, 3, 4])
  // Put a non-mill stone for seat 1 on a cloned board to verify protection
  const b2 = s.board.slice()
  b2[12] = 1
  assert.deepEqual(removableStones(b2, 1), [12])
})

test('double mill in one turn removes only one opponent stone', () => {
  const board: Cell[] = Array(24).fill(null)
  // Seat 0 has 1, 2 (needs 0 for [0,1,2]) and 8, 16 (needs 0 for [0,8,16])
  board[1] = 0; board[2] = 0; board[8] = 0; board[16] = 0
  board[4] = 1; board[5] = 1; board[12] = 1; board[13] = 1
  const state: MorrisState = {
    ...newMorrisGame(0),
    board,
    inHand: [2, 2],
    phase: 'place',
    turn: 0,
  }
  const afterPlace = actMorris(state, 0, { type: 'place', to: 0 })
  assert.equal(afterPlace.phase, 'remove')
  assert.equal(afterPlace.activeMills.length, 2)
  const afterRemove = actMorris(afterPlace, 0, { type: 'remove', at: 4 })
  // Turn passes to seat 1 after 1 capture
  assert.equal(afterRemove.turn, 1)
  assert.equal(afterRemove.phase, 'place')
})

test('board full after placing with no captures is a standard draw', () => {
  // Fill 23 points with no mills, leave point 23 for seat 1's 12th stone without forming a mill
  // Pattern per ring: 0,1,0,1,0,1,0,1 -> no side mill; shift middle ring by 1 so no radial mill
  const board: Cell[] = Array(24).fill(null)
  const pattern0 = [0, 1, 0, 1, 1, 0, 1, 0] // outer: 4 zeros, 4 ones, no mills
  const pattern1 = [1, 0, 1, 0, 0, 1, 0, 1] // middle: inverted -> no vertical/diag mills with outer
  const pattern2 = [0, 1, 1, 0, 1, 0, 0, 1] // inner: 4 zeros, 4 ones, no side mills
  for (let i = 0; i < 8; i++) { board[i] = pattern0[i] as Cell; board[8 + i] = pattern1[i] as Cell; board[16 + i] = pattern2[i] as Cell }
  // Verify none of the 20 mills are formed on this full board
  for (let pt = 0; pt < 24; pt++) {
    assert.equal(millsAt(board, pt, board[pt] as 0 | 1).length, 0, 'point ' + pt + ' should not be in a mill')
  }
  // Leave point 23 empty (was 1) so seat 1 places the 24th stone
  board[23] = null
  const state: MorrisState = {
    ...newMorrisGame(1),
    board,
    inHand: [0, 1],
    phase: 'place',
    turn: 1,
  }
  const end = actMorris(state, 1, { type: 'place', to: 23 })
  assert.equal(end.phase, 'over')
  assert.deepEqual(end.result, { winner: null, how: 'draw', reason: 'board_full' })
})

test('moving, flying at 3 stones, and winning when opponent drops below 3', () => {
  const board: Cell[] = Array(24).fill(null)
  // Seat 0 has 3 stones (flying!): 0, 1, 20. Can fly 20 -> 2 to complete [0,1,2]
  board[0] = 0; board[1] = 0; board[20] = 0
  // Seat 1 has 3 stones: 4, 5, 13
  board[4] = 1; board[5] = 1; board[13] = 1
  const state: MorrisState = {
    ...newMorrisGame(0),
    board,
    inHand: [0, 0],
    phase: 'move',
    turn: 0,
  }
  assert.equal(isFlying(state, 0), true)
  // Flying 20 -> 2 is non-adjacent but legal at 3 stones
  const s1 = actMorris(state, 0, { type: 'move', from: 20, to: 2 })
  assert.equal(s1.phase, 'remove')
  const s2 = actMorris(s1, 0, { type: 'remove', at: 13 })
  assert.equal(s2.phase, 'over')
  assert.equal(countStones(s2.board, 1), 2)
  assert.deepEqual(s2.result, { winner: 0, how: 'win', reason: 'few_stones' })
})

test('no legal moves results in immediate loss for blocked player', () => {
  const board: Cell[] = Array(24).fill(null)
  // Seat 1 has 4 stones completely boxed in: 0, 1, 8, 9
  // Neighbors of {0,1,8,9} outside the set: 2, 7, 10, 15, 16, 17
  board[0] = 1; board[1] = 1; board[8] = 1; board[9] = 1
  board[2] = 0; board[7] = 0; board[10] = 0; board[15] = 0; board[16] = 0
  // Seat 0 moves 18 -> 17 to seal the last escape
  board[18] = 0
  const state: MorrisState = {
    ...newMorrisGame(0),
    board,
    inHand: [0, 0],
    phase: 'move',
    turn: 0,
  }
  const end = actMorris(state, 0, { type: 'move', from: 18, to: 17 })
  assert.equal(end.phase, 'over')
  assert.deepEqual(end.result, { winner: 0, how: 'win', reason: 'no_moves' })
})

test('threefold repetition and 50-move draw rules', () => {
  const board: Cell[] = Array(24).fill(null)
  board[0] = 0; board[2] = 0; board[4] = 0; board[6] = 0
  board[16] = 1; board[18] = 1; board[20] = 1; board[22] = 1
  let s: MorrisState = { ...newMorrisGame(0), board, inHand: [0, 0], phase: 'move', turn: 0 }
  // Shuffle back and forth without forming mills until threefold draw
  for (let i = 0; i < 10 && s.phase !== 'over'; i++) {
    s = actMorris(s, 0, { type: 'move', from: i % 2 === 0 ? 0 : 1, to: i % 2 === 0 ? 1 : 0 })
    if (s.phase === 'over') break
    s = actMorris(s, 1, { type: 'move', from: i % 2 === 0 ? 16 : 17, to: i % 2 === 0 ? 17 : 16 })
  }
  assert.equal(s.phase, 'over')
  assert.deepEqual(s.result, { winner: null, how: 'draw', reason: 'threefold' })

  // 50-move draw
  const near50: MorrisState = {
    ...newMorrisGame(0),
    board: board.slice(),
    inHand: [0, 0],
    phase: 'move',
    turn: 0,
    noCapturePlies: FIFTY_MOVE_PLIES - 1,
  }
  const end50 = actMorris(near50, 0, { type: 'move', from: 0, to: 1 })
  assert.equal(end50.phase, 'over')
  assert.deepEqual(end50.result, { winner: null, how: 'draw', reason: 'fifty_moves' })
})

test('50 random legal games run to clean completion without errors', () => {
  let seed = 1337
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32 }
  for (let g = 0; g < 50; g++) {
    let s = newMorrisGame((g % 2) as 0 | 1)
    let steps = 0
    while (s.phase !== 'over' && steps++ < 400) {
      const legal = legalMorrisMoves(s, s.turn)
      assert.ok(legal.length > 0, 'non-over state must have legal moves')
      const pick = legal[Math.floor(rnd() * legal.length)]
      s = actMorris(s, s.turn, pick)
    }
    assert.equal(s.phase, 'over')
    assert.ok(s.result !== null)
  }
})
