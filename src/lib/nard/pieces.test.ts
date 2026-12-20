import assert from 'node:assert/strict'
import { test } from 'node:test'
import { act, legalNow, newGame } from './game'
import { boardOf, moveOne, piecesOf, sameBoard } from './pieces'
import { startBoard } from './rules'

test('pieces rebuilt from a board give the same board back', () => {
  const b = startBoard()
  assert.equal(piecesOf(b).length, 30)
  assert.ok(sameBoard(boardOf(piecesOf(b)), b))
})

test('replaying every step of a whole game on the pieces always matches the server board', () => {
  let x = 17
  const die = () => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return (x >>> 8) % 6 + 1 }
  let s = newGame(die)
  let pieces = piecesOf(s.board)
  let guard = 0
  while (s.phase !== 'over' && guard++ < 4000) {
    if (s.phase === 'roll') { s = act(s, s.turn, { type: 'roll' }, die); continue }
    if (legalNow(s).length === 0) { s = act(s, s.turn, { type: 'end' }, die); continue }
    const m = legalNow(s)[guard % legalNow(s).length]
    const seat = s.turn
    s = act(s, seat, { type: 'move', from: m.from, to: m.to, die: m.die }, die)
    const r = moveOne(pieces, seat, m)
    assert.ok(r)
    pieces = r.pieces
    // after a turn ended the board in the state is the same; in the middle of a turn too
    assert.ok(sameBoard(boardOf(pieces), s.board), 'pieces and board agree after each step')
  }
  assert.equal(pieces.filter((p) => p.at === 'off').length, 15 + (s.board.off[0] === 15 ? s.board.off[1] : s.board.off[0]))
})

test('a step from an empty point is refused, not guessed', () => {
  assert.equal(moveOne(piecesOf(startBoard()), 0, { from: 5, to: 4 }), null)
})
