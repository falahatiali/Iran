/* The games arena is built to hold more than one game. A game plugs in as a GameModule: how to start it, how to
 * judge an action (always on the server), whose turn it is, how it ends, and how the computer plays. The table
 * lifecycle (seats, links, presence, idle closing, points) knows only this interface. */
import { chooseTurn } from '../../lib/nard/ai'
import { act as nardAct, legalNow, NardError, newGame, sound, type NardAction, type NardState } from '../../lib/nard/game'
import type { Seat } from '../../lib/nard/rules'
import { playMorrisBotTurn } from '../../lib/morris/ai'
import { actMorris, isPoint as isMorrisPoint, legalMorrisMoves, MorrisError, newMorrisGame, soundMorris, type MorrisAction, type MorrisState } from '../../lib/morris/rules'
import {
  DEFAULT_TURN_SECONDS, MoshaerehError, missMoshaerehTurn, newMoshaerehGame, playMoshaerehVerse, resignMoshaereh, soundMoshaereh,
  type MoshaerehAction, type MoshaerehState,
} from '../../lib/moshaereh/rules'
import { getMoshaerehCorpus } from '../moshaereh/corpus'
import type { GameId } from '../../lib/arena/types'
import { AppError } from '../comments/errors'

export interface GameResult {
  winner: Seat | null
  mult: 1 | 2 | 3
  how: 'bear' | 'resign' | 'win' | 'draw' | 'timeout'
}

export interface GameModule {
  id: GameId
  /** a new table's state */
  create(die: () => number, now: number, chance: () => number, startClock: boolean): unknown
  /** is a stored state still a state this code can play on */
  sound(state: unknown): boolean
  /** untrusted action from the page into a checked one, or an AppError('invalid_input') */
  parse(raw: unknown): unknown
  /** apply one action by a seat; throws AppError for anything not allowed */
  act(state: unknown, seat: Seat, action: unknown, die: () => number, now: number): unknown
  resign(state: unknown, seat: Seat, die: () => number): unknown
  turnOf(state: unknown): Seat | null
  /** turns played by each seat; a game cut short earns nothing */
  turns(state: unknown): [number, number]
  result(state: unknown): GameResult | null
  /** play the computer's whole turn */
  bot(state: unknown, seat: Seat, level: 1 | 2 | 3, chance: () => number, die: () => number, now: number): unknown
  /** what the seat may do now, for the page to highlight */
  legal(state: unknown, seat: Seat): unknown[]
  /** optional server-authoritative clock tick (used by timed turn games like Moshaereh) */
  tick?(state: unknown, now: number, chance: () => number): { state: unknown; changed: boolean }
  /** optional next deadline timestamp so long-polling wakes right on time */
  nextTickAt?(state: unknown): number | null
}

const isNardPoint = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= 24

function toApp(e: unknown): never {
  if (e instanceof NardError || e instanceof MorrisError || e instanceof MoshaerehError) throw new AppError(e.code)
  throw e
}

const nard: GameModule = {
  id: 'nard',
  create: (die) => newGame(die),
  sound: (s) => sound(s as NardState),
  parse(raw) {
    const r = raw as Record<string, unknown> | null
    if (!r || typeof r !== 'object') throw new AppError('invalid_input')
    if (r.type === 'roll' || r.type === 'undo' || r.type === 'end' || r.type === 'resign') return { type: r.type }
    if (r.type === 'move') {
      const from = r.from === 'bar' ? 'bar' : r.from
      const to = r.to === 'off' ? 'off' : r.to
      const ok = (from === 'bar' || isNardPoint(from)) && (to === 'off' || isNardPoint(to)) && typeof r.die === 'number' && Number.isInteger(r.die) && r.die >= 1 && r.die <= 6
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
      for (const m of plan) {
        s = nardAct(s, seat, { type: 'move', from: m.from, to: m.to, die: m.die }, die)
        if (s.phase !== 'move') break
      }
      if (s.phase === 'move' && s.turn === seat) s = nardAct(s, seat, { type: 'end' }, die)
    }
    return s
  },
  legal: (s, seat) => ((s as NardState).turn === seat ? legalNow(s as NardState) : []),
}

const morris: GameModule = {
  id: 'morris',
  create: () => newMorrisGame(0),
  sound: (s) => soundMorris(s),
  parse(raw) {
    const r = raw as Record<string, unknown> | null
    if (!r || typeof r !== 'object') throw new AppError('invalid_input')
    if (r.type === 'resign') return { type: 'resign' }
    if (r.type === 'place' && isMorrisPoint(r.to)) return { type: 'place', to: r.to }
    if (r.type === 'move' && isMorrisPoint(r.from) && isMorrisPoint(r.to)) return { type: 'move', from: r.from, to: r.to }
    if (r.type === 'remove' && isMorrisPoint(r.at)) return { type: 'remove', at: r.at }
    throw new AppError('invalid_input')
  },
  act(state, seat, action) {
    try { return actMorris(state as MorrisState, seat, action as MorrisAction) } catch (e) { return toApp(e) }
  },
  resign(state, seat) {
    try { return actMorris(state as MorrisState, seat, { type: 'resign' }) } catch (e) { return toApp(e) }
  },
  turnOf: (s) => ((s as MorrisState).phase === 'over' ? null : (s as MorrisState).turn),
  turns: (s) => (s as MorrisState).turns,
  result(s) {
    const r = (s as MorrisState).result
    return r ? { winner: r.winner, mult: 1, how: r.how } : null
  },
  bot: (state, seat, level, chance) => playMorrisBotTurn(state as MorrisState, seat, level, chance),
  legal: (s, seat) => legalMorrisMoves(s as MorrisState, seat),
}

const moshaereh: GameModule = {
  id: 'moshaereh',
  create(_die, now, chance, startClock) {
    const corpus = getMoshaerehCorpus()
    const opening = corpus.pickOpening(chance)
    const used = new Set([opening.id])
    const { fallback } = corpus.fallbackFor(opening.last, used)
    return newMoshaerehGame(opening, 0, now, fallback, DEFAULT_TURN_SECONDS, startClock)
  },
  sound: (s) => soundMoshaereh(s),
  parse(raw) {
    const r = raw as Record<string, unknown> | null
    if (!r || typeof r !== 'object') throw new AppError('invalid_input')
    if (r.type === 'resign' || r.type === 'pass') return { type: r.type }
    if (r.type === 'play') {
      const verseId = typeof r.verseId === 'string' && r.verseId.length > 0 && r.verseId.length <= 64 ? r.verseId : undefined
      const text = typeof r.text === 'string' && r.text.trim().length > 0 && r.text.length <= 400 ? r.text.trim() : undefined
      if (!verseId && !text) throw new AppError('invalid_input')
      return { type: 'play', verseId, text }
    }
    throw new AppError('invalid_input')
  },
  act(state, seat, action, _die, now) {
    const st = state as MoshaerehState
    const a = action as MoshaerehAction
    try {
      if (a.type === 'resign') return resignMoshaereh(st, seat)
      if (a.type === 'pass') return missMoshaerehTurn(st, seat, 'pass', now)
      const corpus = getMoshaerehCorpus()
      const used = new Set(st.usedIds)
      const allowed = st.fallbackLetter ? [st.requiredLetter, st.fallbackLetter] : [st.requiredLetter]
      if (a.verseId) {
        const v = corpus.byId(a.verseId)
        if (!v) throw new AppError('verse_not_found')
        const nextUsed = new Set(used); nextUsed.add(v.id)
        const { fallback } = corpus.fallbackFor(v.last, nextUsed)
        return playMoshaerehVerse(st, seat, v, now, fallback)
      }
      const m = corpus.matchInput(a.text ?? '', allowed, used)
      if (!m.ok) throw new AppError(m.error)
      const nextUsed = new Set(used); nextUsed.add(m.verse.id)
      const { fallback } = corpus.fallbackFor(m.verse.last, nextUsed)
      return playMoshaerehVerse(st, seat, m.verse, now, fallback)
    } catch (e) { return toApp(e) }
  },
  resign(state, seat) {
    try { return resignMoshaereh(state as MoshaerehState, seat) } catch (e) { return toApp(e) }
  },
  turnOf: (s) => ((s as MoshaerehState).phase === 'over' ? null : (s as MoshaerehState).turn),
  turns: (s) => (s as MoshaerehState).turns,
  result(s) {
    const r = (s as MoshaerehState).result
    return r ? { winner: r.winner, mult: 1, how: r.how } : null
  },
  bot(state, seat, level, chance, _die, now) {
    const st = state as MoshaerehState
    if (st.phase === 'over' || st.turn !== seat) return st
    const corpus = getMoshaerehCorpus()
    const used = new Set(st.usedIds)
    const allowed = st.fallbackLetter ? [st.requiredLetter, st.fallbackLetter] : [st.requiredLetter]
    // Level 1 occasionally passes (8%) to feel human
    if (level === 1 && chance() < 0.08) return missMoshaerehTurn(st, seat, 'pass', now)
    const pick = corpus.pickBotVerse(allowed, used, level, chance)
    if (!pick) return missMoshaerehTurn(st, seat, 'pass', now)
    const nextUsed = new Set(used); nextUsed.add(pick.id)
    const { fallback } = corpus.fallbackFor(pick.last, nextUsed)
    return playMoshaerehVerse(st, seat, pick, now, fallback)
  },
  legal: () => [],
  tick(state, now) {
    let st = state as MoshaerehState
    if (st.phase === 'over' || st.turnDeadline <= 0 || now < st.turnDeadline) return { state: st, changed: false }
    let changed = false
    let guard = 0
    while (st.phase !== 'over' && st.turnDeadline > 0 && now >= st.turnDeadline && guard++ < 6) {
      st = missMoshaerehTurn(st, st.turn, 'timeout', st.turnDeadline)
      changed = true
    }
    return { state: st, changed }
  },
  nextTickAt(state) {
    const st = state as MoshaerehState
    return st.phase === 'play' && st.turnDeadline > 0 ? st.turnDeadline : null
  },
}

export const MODULES: Record<GameId, GameModule> = { nard, morris, moshaereh }
export const moduleOf = (id: string): GameModule => {
  const m = (MODULES as Record<string, GameModule | undefined>)[id]
  if (!m) throw new AppError('not_found')
  return m
}
