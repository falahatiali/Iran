import assert from 'node:assert/strict'
import { test } from 'node:test'
import { act, legalNow, newGame } from './game'
import { boardOf, moveOne, piecesOf, sameBoard, undoOne, type Piece } from './pieces'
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

test('taking steps back on the pieces (as the page does from the event log) always matches the server board, hits included', () => {
  let x = 5
  const die = () => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return (x >>> 8) % 6 + 1 }
  let s = newGame(die)
  let pieces = piecesOf(s.board)
  let shown = s.seq
  const steps: { seat: 0 | 1; from: number | 'bar'; to: number | 'off'; hit: boolean }[] = []
  let undos = 0, hitUndos = 0, guard = 0
  const show = () => {
    for (const e of s.events.filter((ev) => ev.n > shown)) {
      if (e.kind === 'roll' || e.kind === 'end' || e.kind === 'pass') steps.length = 0
      else if (e.kind === 'move') {
        steps.push({ seat: e.seat, from: e.from, to: e.to, hit: e.hit })
        const r = moveOne(pieces, e.seat, e); assert.ok(r); pieces = r.pieces
      } else if (e.kind === 'undo') {
        const last = steps.pop(); assert.ok(last)
        if (last.hit) hitUndos++
        const r = undoOne(pieces, last.seat, last); assert.ok(r); pieces = r.pieces
        undos++
      }
    }
    shown = s.seq
    assert.ok(sameBoard(boardOf(pieces), s.board), 'pieces and board agree')
  }
  show()
  const ids = (ps: Piece[]) => ps.map((p) => p.id).sort().join()
  const before = ids(pieces)
  while (s.phase !== 'over' && guard++ < 3000) {
    const seat = s.turn
    if (s.phase === 'roll') { s = act(s, seat, { type: 'roll' }, die); show(); continue }
    const legal = legalNow(s)
    // now and then take the last step back (or two), then play on
    if (s.steps.length > 0 && guard % 3 === 0) { s = act(s, seat, { type: 'undo' }, die); show(); continue }
    if (legal.length === 0) { s = act(s, seat, { type: 'end' }, die); show(); continue }
    const m = legal[guard % legal.length]
    s = act(s, seat, { type: 'move', from: m.from, to: m.to, die: m.die }, die)
    show()
  }
  assert.ok(undos > 20, `undos exercised (${undos})`)
  assert.ok(hitUndos > 0, 'undoing a hit was exercised')
  assert.equal(ids(pieces), before, 'no checker was lost or made up')
})
