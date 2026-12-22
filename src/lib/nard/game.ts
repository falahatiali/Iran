/* تخته‌نرد: one game from the first roll to the last checker, as pure functions over a plain object that can be stored
 * as JSON. The server owns the dice (it passes `die`), the page runs the same functions to show what can be played. */
import {
  applyStep, cloneBoard, diceOf, isHit, legalSteps, other, outcome, startBoard, validBoard,
  type Board, type Move, type Outcome, type Seat,
} from './rules'

/** what happened, in order: the page replays the new ones to animate the other player's turn */
export type NardEvent =
  | { n: number; seat: Seat; kind: 'open'; dice: [number, number] }
  | { n: number; seat: Seat; kind: 'roll'; dice: [number, number] }
  | { n: number; seat: Seat; kind: 'move'; from: number | 'bar'; to: number | 'off'; die: number; hit: boolean }
  | { n: number; seat: Seat; kind: 'pass'; why: 'blocked' }
  | { n: number; seat: Seat; kind: 'undo' }
  | { n: number; seat: Seat; kind: 'end' }
  | { n: number; seat: Seat; kind: 'resign' }

export interface NardState {
  board: Board
  /** whose turn it is */
  turn: Seat
  /** `roll`: the player on turn must throw; `move`: dice are on the table, and the turn stays here (steps can still be
   * taken back) until the player says it is done; `over`: finished */
  phase: 'roll' | 'move' | 'over'
  /** the dice thrown this turn, as thrown */
  dice: number[]
  /** the dice not yet used (a double leaves up to four) */
  left: number[]
  /** the board at the start of this turn and the steps taken since, so a step can be taken back */
  start: Board | null
  steps: Move[]
  /** completed turns per seat: a game that ended before each side played twice earns no points */
  turns: [number, number]
  /** event counter and the newest events */
  seq: number
  events: NardEvent[]
  result: (Outcome & { how: 'bear' | 'resign' }) | null
}

export type NardAction =
  | { type: 'roll' }
  | { type: 'move'; from: number | 'bar'; to: number | 'off'; die: number }
  | { type: 'undo' }
  | { type: 'end' }
  | { type: 'resign' }

export class NardError extends Error {
  constructor(public code: 'not_your_turn' | 'bad_phase' | 'illegal_move' | 'nothing_to_undo' | 'must_play' | 'game_over') { super(code) }
}

const KEEP = 80
export const rollOf = (die: () => number): [number, number] => [die(), die()]

type Bare<T> = T extends unknown ? Omit<T, 'n'> : never

function push(s: NardState, e: Bare<NardEvent>): void {
  s.seq++
  s.events.push({ ...e, n: s.seq } as NardEvent)
  if (s.events.length > KEEP) s.events.splice(0, s.events.length - KEEP)
}

/** A new game. Each side throws one die for the first move; the higher one starts, playing both dice. A tie is thrown again. */
export function newGame(die: () => number): NardState {
  const s: NardState = {
    board: startBoard(), turn: 0, phase: 'move', dice: [], left: [], start: null, steps: [], turns: [0, 0], seq: 0, events: [], result: null,
  }
  let a: number, b: number
  do { a = die(); b = die(); push(s, { seat: 0, kind: 'open', dice: [a, b] }) } while (a === b)
  s.turn = a > b ? 0 : 1
  s.dice = [a, b]
  s.left = [a, b]
  s.start = cloneBoard(s.board)
  return s
}

export function legalNow(s: NardState): Move[] {
  return s.phase === 'move' ? legalSteps(s.board, s.turn, s.left) : []
}

function finishTurn(s: NardState): void {
  const o = outcome(s.board)
  if (o) { s.phase = 'over'; s.result = { ...o, how: 'bear' }; s.left = []; s.start = null; s.steps = []; s.turns[s.turn]++; return }
  s.turns[s.turn]++
  s.turn = other(s.turn)
  s.phase = 'roll'
  s.dice = []; s.left = []; s.start = null; s.steps = []
}

/** has the player on turn played every die that can be played, so the turn can be handed over */
export function canEnd(s: NardState): boolean {
  return s.phase === 'move' && legalSteps(s.board, s.turn, s.left).length === 0
}

/** Applies one action by `seat`. Throws NardError for anything not allowed; the state is only changed on success. */
export function act(state: NardState, seat: Seat, a: NardAction, die: () => number): NardState {
  if (state.phase === 'over') throw new NardError('game_over')
  const s: NardState = structuredClone(state)
  if (a.type === 'resign') {
    push(s, { seat, kind: 'resign' })
    s.phase = 'over'; s.left = []; s.start = null; s.steps = []
    s.result = { winner: other(seat), mult: 1, how: 'resign' }
    return s
  }
  if (seat !== s.turn) throw new NardError('not_your_turn')
  if (a.type === 'roll') {
    if (s.phase !== 'roll') throw new NardError('bad_phase')
    const [x, y] = rollOf(die)
    push(s, { seat, kind: 'roll', dice: [x, y] })
    s.dice = [x, y]
    s.left = diceOf(x, y)
    s.start = cloneBoard(s.board)
    s.steps = []
    s.phase = 'move'
    if (legalSteps(s.board, seat, s.left).length === 0) {
      push(s, { seat, kind: 'pass', why: 'blocked' })
      finishTurn(s)
    }
    return s
  }
  if (s.phase !== 'move') throw new NardError('bad_phase')
  if (a.type === 'undo') {
    if (!s.start || s.steps.length === 0) throw new NardError('nothing_to_undo')
    const kept = s.steps.slice(0, -1)
    let b = cloneBoard(s.start)
    for (const m of kept) b = applyStep(b, seat, m)
    s.board = b
    s.left = s.left.concat(s.steps[s.steps.length - 1].die)
    s.steps = kept
    push(s, { seat, kind: 'undo' })
    return s
  }
  if (a.type === 'end') {
    // the dice that can be played must be played; only then may the turn be handed over
    if (legalSteps(s.board, seat, s.left).length > 0) throw new NardError('must_play')
    push(s, { seat, kind: 'end' })
    finishTurn(s)
    return s
  }
  const legal = legalSteps(s.board, seat, s.left)
  const m = legal.find((x) => x.from === a.from && x.to === a.to && x.die === a.die)
  if (!m) throw new NardError('illegal_move')
  const hit = isHit(s.board, seat, m)
  s.board = applyStep(s.board, seat, m)
  s.steps.push(m)
  s.left.splice(s.left.indexOf(m.die), 1)
  push(s, { seat, kind: 'move', from: m.from, to: m.to, die: m.die, hit })
  // the last checker off ends the game at once; any other turn waits for `end`, so its steps can still be taken back
  if (outcome(s.board)) finishTurn(s)
  return s
}

/** a stored state that does not add up is refused before anything is played on it */
export function sound(s: NardState): boolean {
  return !!s && validBoard(s.board) && (s.turn === 0 || s.turn === 1)
}

/** Is this still the first turn or two of a table whose log begins at its very first event (the opening throw)? Then the
 * page can show the whole opening: the throw for the first move and the moves made since, from the standard layout. */
export function openingFresh(s: NardState): boolean {
  return s.turns[0] + s.turns[1] <= 1 && s.events.length > 0 && s.events[0].n === 1 && s.events[0].kind === 'open'
}
