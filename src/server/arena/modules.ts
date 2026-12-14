/* The games arena is built to hold more than one game. A game plugs in as a `GameModule`: how to start it, how to
 * judge an action (always on the server), whose turn it is, how it ends, and how the computer plays. The table
 * lifecycle (seats, links, presence, idle closing, points) knows only this interface. */
import { chooseTurn } from '../../lib/nard/ai'
import { act as nardAct, legalNow, NardError, newGame, sound, type NardAction, type NardState } from '../../lib/nard/game'
import type { Move, Seat } from '../../lib/nard/rules'
import type { GameId } from '../../lib/arena/types'
import { AppError } from '../comments/errors'

export interface GameResult { winner: Seat; mult: 1 | 2 | 3; how: 'bear' | 'resign' }

export interface GameModule {
  id: GameId
  /** a new table's state */
  create(die: () => number): unknown
  /** is a stored state still a state this code can play on */
  sound(state: unknown): boolean
  /** untrusted action from the page into a checked one, or an AppError('invalid_input') */
  parse(raw: unknown): unknown
  /** apply one action by a seat; throws AppError for anything not allowed */
  act(state: unknown, seat: Seat, action: unknown, die: () => number): unknown
  resign(state: unknown, seat: Seat, die: () => number): unknown
  turnOf(state: unknown): Seat | null
  /** turns played by each seat; a game cut short earns nothing */
  turns(state: unknown): [number, number]
  result(state: unknown): GameResult | null
  /** play the computer's whole turn (rolling included) */
  bot(state: unknown, seat: Seat, level: 1 | 2 | 3, chance: () => number, die: () => number): unknown
  /** what the seat may do now, for the page to highlight */
  legal(state: unknown, seat: Seat): Move[]
}

const isPoint = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= 24

function toApp(e: unknown): never {
  if (e instanceof NardError) throw new AppError(e.code)
  throw e
}

const nard: GameModule = {
  id: 'nard',
  create: (die) => newGame(die),
  sound: (s) => sound(s as NardState),
  parse(raw) {
    const r = raw as Record<string, unknown> | null
    if (!r || typeof r !== 'object') throw new AppError('invalid_input')
    if (r.type === 'roll' || r.type === 'undo' || r.type === 'resign') return { type: r.type }
    if (r.type === 'move') {
      const from = r.from === 'bar' ? 'bar' : r.from
      const to = r.to === 'off' ? 'off' : r.to
      const ok = (from === 'bar' || isPoint(from)) && (to === 'off' || isPoint(to)) && typeof r.die === 'number' && Number.isInteger(r.die) && r.die >= 1 && r.die <= 6
      if (!ok) throw new AppError('invalid_input')
      return { type: 'move', from, to, die: r.die }
    }
    throw new AppError('invalid_input')
  },
  act(state, seat, action, die) {
    try { return nardAct(state as NardState, seat, action as NardAction, die) } catch (e) { return toApp(e) }
  },
  resign(state, seat, die) {
    try { return nardAct(state as NardState, seat, { type: 'resign' }, die) } catch (e) { return toApp(e) }
  },
  turnOf: (s) => ((s as NardState).phase === 'over' ? null : (s as NardState).turn),
  turns: (s) => (s as NardState).turns,
  result: (s) => (s as NardState).result,
  bot(state, seat, level, chance, die) {
    let s = state as NardState
    let guard = 0
    while (s.phase !== 'over' && s.turn === seat && guard++ < 12) {
      if (s.phase === 'roll') { s = nardAct(s, seat, { type: 'roll' }, die); continue }
      const plan = chooseTurn(s.board, seat, s.left, level, chance)
      if (plan.length === 0) break
      for (const m of plan) {
        s = nardAct(s, seat, { type: 'move', from: m.from, to: m.to, die: m.die }, die)
        if (s.phase !== 'move') break
      }
    }
    return s
  },
  legal: (s, seat) => ((s as NardState).turn === seat ? legalNow(s as NardState) : []),
}

export const MODULES: Record<GameId, GameModule> = { nard }
export const moduleOf = (id: string): GameModule => {
  const m = (MODULES as Record<string, GameModule | undefined>)[id]
  if (!m) throw new AppError('not_found')
  return m
}
