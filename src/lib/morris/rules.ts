/* Twelve Men's Morris («دوز دوازده‌سنگه»): pure functional rules engine.
 * No clock, no randomness, no I/O. Every state is plain JSON so it lives cleanly inside arena_games.state
 * and runs identically on the server (authoritative) and in the browser (guest solo vs bot & legal-move highlights).
 *
 * Board geometry (24 intersections on 3 concentric squares):
 *   Outer  square: 0(TL) 1(TM) 2(TR) 3(RM) 4(BR) 5(BM) 6(BL) 7(LM)
 *   Middle square: 8(TL) 9(TM) 10(TR) 11(RM) 12(BR) 13(BM) 14(BL) 15(LM)
 *   Inner  square: 16(TL) 17(TM) 18(TR) 19(RM) 20(BR) 21(BM) 22(BL) 23(LM)
 *
 * Standard rule choices (documented for players):
 *   - 20 mill lines: 12 square sides + 4 orthogonal cross lines + 4 diagonal corner lines.
 *   - Forming two mills in a single turn removes one opponent stone (standard rule).
 *   - A stone inside a mill cannot be removed unless every opponent stone is in a mill.
 *   - Flying activates when a player has 0 stones left in hand and exactly 3 stones on the board.
 *   - Draws: board full after placing with no legal moves, threefold repetition, or 50 plies without a capture. */

export type Seat = 0 | 1
export type Cell = Seat | null
export type MorrisPhase = 'place' | 'move' | 'remove' | 'over'
export type EndReason = 'few_stones' | 'no_moves' | 'resign' | 'board_full' | 'threefold' | 'fifty_moves'

export interface MorrisResult {
  winner: Seat | null
  how: 'win' | 'draw' | 'resign'
  reason: EndReason
}

export interface MorrisLastMove {
  seat: Seat
  type: 'place' | 'move' | 'remove'
  from?: number
  to?: number
  at?: number
  formedMill?: boolean
}

export interface MorrisState {
  board: Cell[]
  inHand: [number, number]
  captured: [number, number]
  turn: Seat
  phase: MorrisPhase
  turns: [number, number]
  noCapturePlies: number
  positions: Record<string, number>
  activeMills: number[]
  lastMove: MorrisLastMove | null
  result: MorrisResult | null
}

export type MorrisAction =
  | { type: 'place'; to: number }
  | { type: 'move'; from: number; to: number }
  | { type: 'remove'; at: number }
  | { type: 'resign' }

export type MorrisLegal =
  | { type: 'place'; to: number }
  | { type: 'move'; from: number; to: number }
  | { type: 'remove'; at: number }

export type MorrisErrorCode = 'not_your_turn' | 'bad_phase' | 'illegal_move' | 'game_over'

export class MorrisError extends Error {
  constructor(public code: MorrisErrorCode) { super(code) }
}

export const STONES_PER_PLAYER = 12
export const POINTS_COUNT = 24
export const FIFTY_MOVE_PLIES = 50

/** Normalized 0..6 grid coordinates for each of the 24 intersections (used by SVG board & tests). */
export const POINT_COORDS: readonly [number, number][] = [
  // Outer square (0..7)
  [0, 0], [3, 0], [6, 0], [6, 3], [6, 6], [3, 6], [0, 6], [0, 3],
  // Middle square (8..15)
  [1, 1], [3, 1], [5, 1], [5, 3], [5, 5], [3, 5], [1, 5], [1, 3],
  // Inner square (16..23)
  [2, 2], [3, 2], [4, 2], [4, 3], [4, 4], [3, 4], [2, 4], [2, 3],
]

/** All 20 valid mill lines in Twelve Men's Morris. */
export const MILLS: readonly (readonly [number, number, number])[] = [
  // 12 square sides
  [0, 1, 2], [2, 3, 4], [4, 5, 6], [6, 7, 0],
  [8, 9, 10], [10, 11, 12], [12, 13, 14], [14, 15, 8],
  [16, 17, 18], [18, 19, 20], [20, 21, 22], [22, 23, 16],
  // 4 orthogonal cross lines (midpoints)
  [1, 9, 17], [3, 11, 19], [5, 13, 21], [7, 15, 23],
  // 4 diagonal corner lines (corners)
  [0, 8, 16], [2, 10, 18], [4, 12, 20], [6, 14, 22],
]

/** Precomputed mill indices that include each point (0..23). */
export const POINT_MILLS: readonly (readonly number[])[] = Array.from({ length: POINTS_COUNT }, (_, pt) =>
  MILLS.map((line, idx) => (line.includes(pt) ? idx : -1)).filter((idx) => idx >= 0),
)

/** Adjacency list for all 24 intersections (40 undirected edges: 24 square edges + 8 orthogonal + 8 diagonal). */
export const ADJ: readonly (readonly number[])[] = Array.from({ length: POINTS_COUNT }, (_, pt) => {
  const ring = Math.floor(pt / 8)
  const pos = pt % 8
  const base = ring * 8
  const nbs: number[] = [base + ((pos + 1) % 8), base + ((pos + 7) % 8)]
  if (ring > 0) nbs.push(pt - 8)
  if (ring < 2) nbs.push(pt + 8)
  return nbs.sort((a, b) => a - b)
})

/** All 40 undirected board edges as [a, b] pairs with a < b (useful for drawing the SVG board). */
export const EDGES: readonly [number, number][] = (() => {
  const out: [number, number][] = []
  for (let a = 0; a < POINTS_COUNT; a++) {
    for (const b of ADJ[a]) if (a < b) out.push([a, b])
  }
  return out
})()

export const other = (seat: Seat): Seat => (seat === 0 ? 1 : 0)

export const isPoint = (v: unknown): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < POINTS_COUNT

export function countStones(board: readonly Cell[], seat: Seat): number {
  let c = 0
  for (let i = 0; i < board.length; i++) if (board[i] === seat) c++
  return c
}

export function isFlying(state: Pick<MorrisState, 'board' | 'inHand'>, seat: Seat): boolean {
  return state.inHand[seat] === 0 && countStones(state.board, seat) === 3
}

/** Which movement mode a player is currently in (for UI badges). */
export function playerMode(state: Pick<MorrisState, 'board' | 'inHand'>, seat: Seat): 'place' | 'move' | 'fly' {
  if (state.inHand[seat] > 0) return 'place'
  return countStones(state.board, seat) === 3 ? 'fly' : 'move'
}

/** Returns indices of all mills currently completed by seat that include pt. */
export function millsAt(board: readonly Cell[], pt: number, seat: Seat): number[] {
  const out: number[] = []
  for (const idx of POINT_MILLS[pt]) {
    const [a, b, c] = MILLS[idx]
    if (board[a] === seat && board[b] === seat && board[c] === seat) out.push(idx)
  }
  return out
}

export function isInMill(board: readonly Cell[], pt: number, seat: Seat): boolean {
  return millsAt(board, pt, seat).length > 0
}

/** All opponent stones that may legally be removed during capture. */
export function removableStones(board: readonly Cell[], opp: Seat): number[] {
  const nonMill: number[] = []
  const allOpp: number[] = []
  for (let i = 0; i < POINTS_COUNT; i++) {
    if (board[i] !== opp) continue
    allOpp.push(i)
    if (!isInMill(board, i, opp)) nonMill.push(i)
  }
  return nonMill.length > 0 ? nonMill : allOpp
}

export function positionKey(board: readonly Cell[], turn: Seat, phase: MorrisPhase): string {
  let s = ''
  for (let i = 0; i < POINTS_COUNT; i++) s += board[i] === null ? '.' : board[i] === 0 ? '0' : '1'
  return s + '|' + turn + '|' + phase
}

export function newMorrisGame(starter: Seat = 0): MorrisState {
  return {
    board: Array<Cell>(POINTS_COUNT).fill(null),
    inHand: [STONES_PER_PLAYER, STONES_PER_PLAYER],
    captured: [0, 0],
    turn: starter,
    phase: 'place',
    turns: [0, 0],
    noCapturePlies: 0,
    positions: {},
    activeMills: [],
    lastMove: null,
    result: null,
  }
}

/** Validate that an untrusted JSON blob is a playable MorrisState. */
export function soundMorris(s: unknown): s is MorrisState {
  if (!s || typeof s !== 'object') return false
  const st = s as Partial<MorrisState>
  if (!Array.isArray(st.board) || st.board.length !== POINTS_COUNT) return false
  for (const c of st.board) if (c !== null && c !== 0 && c !== 1) return false
  if (!Array.isArray(st.inHand) || st.inHand.length !== 2) return false
  if (!Array.isArray(st.captured) || st.captured.length !== 2) return false
  if (!Array.isArray(st.turns) || st.turns.length !== 2) return false
  if (st.turn !== 0 && st.turn !== 1) return false
  if (st.phase !== 'place' && st.phase !== 'move' && st.phase !== 'remove' && st.phase !== 'over') return false
  if (typeof st.noCapturePlies !== 'number' || !Number.isFinite(st.noCapturePlies)) return false
  if (!st.positions || typeof st.positions !== 'object') return false
  return true
}

/** All legal actions for seat in state (empty when it is not their turn or the game is over). */
export function legalMorrisMoves(state: MorrisState, seat: Seat = state.turn): MorrisLegal[] {
  if (state.phase === 'over' || state.turn !== seat) return []
  if (state.phase === 'remove') {
    return removableStones(state.board, other(seat)).map((at) => ({ type: 'remove', at }))
  }
  if (state.phase === 'place') {
    const out: MorrisLegal[] = []
    for (let to = 0; to < POINTS_COUNT; to++) if (state.board[to] === null) out.push({ type: 'place', to })
    return out
  }
  const fly = isFlying(state, seat)
  const out: MorrisLegal[] = []
  const empties: number[] = []
  if (fly) {
    for (let i = 0; i < POINTS_COUNT; i++) if (state.board[i] === null) empties.push(i)
  }
  for (let from = 0; from < POINTS_COUNT; from++) {
    if (state.board[from] !== seat) continue
    const targets = fly ? empties : ADJ[from]
    for (const to of targets) {
      if (state.board[to] === null) out.push({ type: 'move', from, to })
    }
  }
  return out
}

function hasAnyMove(board: readonly Cell[], inHand: readonly [number, number], seat: Seat): boolean {
  if (inHand[seat] > 0) return board.some((c) => c === null)
  const stones = countStones(board, seat)
  if (stones < 3) return false
  if (stones === 3) return board.some((c) => c === null)
  for (let from = 0; from < POINTS_COUNT; from++) {
    if (board[from] !== seat) continue
    for (const to of ADJ[from]) if (board[to] === null) return true
  }
  return false
}

function finishTurn(
  board: Cell[],
  inHand: [number, number],
  captured: [number, number],
  mover: Seat,
  turns: [number, number],
  noCapturePlies: number,
  positions: Record<string, number>,
  activeMills: number[],
  lastMove: MorrisLastMove,
  justFinishedPlacing: boolean,
): MorrisState {
  const next = other(mover)
  const nextPhase: MorrisPhase = inHand[next] > 0 ? 'place' : 'move'

  if (justFinishedPlacing && inHand[0] === 0 && inHand[1] === 0 && board.every((c) => c !== null)) {
    return {
      board, inHand, captured, turn: next, phase: 'over', turns, noCapturePlies, positions, activeMills, lastMove,
      result: { winner: null, how: 'draw', reason: 'board_full' },
    }
  }

  if (inHand[next] === 0) {
    if (countStones(board, next) < 3) {
      return {
        board, inHand, captured, turn: next, phase: 'over', turns, noCapturePlies, positions, activeMills, lastMove,
        result: { winner: mover, how: 'win', reason: 'few_stones' },
      }
    }
    if (!hasAnyMove(board, inHand, next)) {
      return {
        board, inHand, captured, turn: next, phase: 'over', turns, noCapturePlies, positions, activeMills, lastMove,
        result: { winner: mover, how: 'win', reason: 'no_moves' },
      }
    }
  }

  const nextPositions = { ...positions }
  if (inHand[0] === 0 && inHand[1] === 0) {
    const key = positionKey(board, next, nextPhase)
    const count = (nextPositions[key] ?? 0) + 1
    nextPositions[key] = count
    if (count >= 3) {
      return {
        board, inHand, captured, turn: next, phase: 'over', turns, noCapturePlies, positions: nextPositions, activeMills, lastMove,
        result: { winner: null, how: 'draw', reason: 'threefold' },
      }
    }
    if (noCapturePlies >= FIFTY_MOVE_PLIES) {
      return {
        board, inHand, captured, turn: next, phase: 'over', turns, noCapturePlies, positions: nextPositions, activeMills, lastMove,
        result: { winner: null, how: 'draw', reason: 'fifty_moves' },
      }
    }
  }

  return {
    board, inHand, captured, turn: next, phase: nextPhase, turns, noCapturePlies, positions: nextPositions, activeMills, lastMove,
    result: null,
  }
}

export function actMorris(state: MorrisState, seat: Seat, action: MorrisAction): MorrisState {
  if (state.phase === 'over') throw new MorrisError('game_over')

  if (action.type === 'resign') {
    return {
      ...state,
      phase: 'over',
      result: { winner: other(seat), how: 'resign', reason: 'resign' },
    }
  }

  if (state.turn !== seat) throw new MorrisError('not_your_turn')

  if (action.type === 'place') {
    if (state.phase !== 'place') throw new MorrisError('bad_phase')
    if (!isPoint(action.to) || state.board[action.to] !== null || state.inHand[seat] <= 0) {
      throw new MorrisError('illegal_move')
    }
    const board = state.board.slice()
    board[action.to] = seat
    const inHand: [number, number] = [state.inHand[0], state.inHand[1]]
    inHand[seat]--
    const turns: [number, number] = [state.turns[0], state.turns[1]]
    turns[seat]++
    const formed = millsAt(board, action.to, seat)
    const opp = other(seat)
    const lastMove: MorrisLastMove = { seat, type: 'place', to: action.to, formedMill: formed.length > 0 }

    if (formed.length > 0 && removableStones(board, opp).length > 0) {
      return {
        ...state,
        board,
        inHand,
        turns,
        phase: 'remove',
        activeMills: formed,
        lastMove,
      }
    }
    const justFinishedPlacing = inHand[0] === 0 && inHand[1] === 0
    return finishTurn(board, inHand, state.captured, seat, turns, 0, state.positions, formed, lastMove, justFinishedPlacing)
  }

  if (action.type === 'move') {
    if (state.phase !== 'move') throw new MorrisError('bad_phase')
    if (!isPoint(action.from) || !isPoint(action.to)) throw new MorrisError('illegal_move')
    if (state.board[action.from] !== seat || state.board[action.to] !== null) throw new MorrisError('illegal_move')
    const fly = isFlying(state, seat)
    if (!fly && !ADJ[action.from].includes(action.to)) throw new MorrisError('illegal_move')

    const board = state.board.slice()
    board[action.from] = null
    board[action.to] = seat
    const turns: [number, number] = [state.turns[0], state.turns[1]]
    turns[seat]++
    const formed = millsAt(board, action.to, seat)
    const opp = other(seat)
    const lastMove: MorrisLastMove = { seat, type: 'move', from: action.from, to: action.to, formedMill: formed.length > 0 }

    if (formed.length > 0 && removableStones(board, opp).length > 0) {
      return {
        ...state,
        board,
        turns,
        phase: 'remove',
        activeMills: formed,
        lastMove,
      }
    }
    return finishTurn(board, state.inHand, state.captured, seat, turns, state.noCapturePlies + 1, state.positions, formed, lastMove, false)
  }

  if (action.type === 'remove') {
    if (state.phase !== 'remove') throw new MorrisError('bad_phase')
    const opp = other(seat)
    if (!isPoint(action.at) || !removableStones(state.board, opp).includes(action.at)) {
      throw new MorrisError('illegal_move')
    }
    const board = state.board.slice()
    board[action.at] = null
    const captured: [number, number] = [state.captured[0], state.captured[1]]
    captured[seat]++
    const lastMove: MorrisLastMove = { seat, type: 'remove', at: action.at }
    return finishTurn(board, state.inHand, captured, seat, state.turns, 0, {}, state.activeMills, lastMove, false)
  }

  throw new MorrisError('illegal_move')
}
