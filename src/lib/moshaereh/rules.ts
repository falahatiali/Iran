/* Live Moshaereh («مشاعرهٔ زنده»): pure functional rules engine.
 * Every state is plain JSON so it lives inside arena_games.state and is judged authoritatively on the server. */

export type Seat = 0 | 1

export interface VerseRef {
  id: string
  a: string
  b: string
  poet: string
  source: string
  href: string
  first: string
  last: string
}

export type MoshaerehEntry =
  | { kind: 'verse'; seat: Seat | 'opening'; verse: VerseRef; at: number }
  | { kind: 'miss'; seat: Seat; reason: 'timeout' | 'pass'; letter: string; at: number }

export interface MoshaerehResult {
  winner: Seat | null
  how: 'win' | 'draw' | 'resign' | 'timeout'
  reason: 'lives' | 'resign' | 'rounds'
}

export interface MoshaerehState {
  lives: [number, number]
  scores: [number, number]
  turn: Seat
  phase: 'play' | 'over'
  turns: [number, number]
  requiredLetter: string
  fallbackLetter: string | null
  turnSeconds: number
  /** server epoch ms when the active player's turn expires; 0 while waiting for opponent to join */
  turnDeadline: number
  usedIds: string[]
  history: MoshaerehEntry[]
  result: MoshaerehResult | null
}

export type MoshaerehAction =
  | { type: 'play'; verseId?: string; text?: string }
  | { type: 'pass' }
  | { type: 'resign' }

export type MoshaerehErrorCode =
  | 'not_your_turn' | 'game_over' | 'verse_not_found' | 'wrong_letter' | 'verse_already_used' | 'invalid_input'

export class MoshaerehError extends Error {
  constructor(public code: MoshaerehErrorCode) { super(code) }
}

export const INITIAL_LIVES = 3
export const DEFAULT_TURN_SECONDS = 30
export const MAX_ROUNDS = 40

export const otherSeat = (seat: Seat): Seat => (seat === 0 ? 1 : 0)

export function newMoshaerehGame(
  opening: VerseRef,
  starter: Seat,
  now: number,
  fallbackLetter: string | null,
  turnSeconds = DEFAULT_TURN_SECONDS,
  startClock = true,
): MoshaerehState {
  return {
    lives: [INITIAL_LIVES, INITIAL_LIVES],
    scores: [0, 0],
    turn: starter,
    phase: 'play',
    turns: [0, 0],
    requiredLetter: opening.last,
    fallbackLetter,
    turnSeconds,
    turnDeadline: startClock ? now + turnSeconds * 1000 : 0,
    usedIds: [opening.id],
    history: [{ kind: 'verse', seat: 'opening', verse: opening, at: now }],
    result: null,
  }
}

export function soundMoshaereh(s: unknown): s is MoshaerehState {
  if (!s || typeof s !== 'object') return false
  const st = s as Partial<MoshaerehState>
  if (!Array.isArray(st.lives) || st.lives.length !== 2) return false
  if (!Array.isArray(st.scores) || st.scores.length !== 2) return false
  if (!Array.isArray(st.turns) || st.turns.length !== 2) return false
  if (st.turn !== 0 && st.turn !== 1) return false
  if (st.phase !== 'play' && st.phase !== 'over') return false
  if (typeof st.requiredLetter !== 'string' || !st.requiredLetter) return false
  if (!Array.isArray(st.usedIds) || !Array.isArray(st.history)) return false
  return true
}

/** Validate and apply a verse played by seat. */
export function playMoshaerehVerse(
  state: MoshaerehState,
  seat: Seat,
  verse: VerseRef,
  now: number,
  nextFallback: string | null,
): MoshaerehState {
  if (state.phase === 'over') throw new MoshaerehError('game_over')
  if (state.turn !== seat) throw new MoshaerehError('not_your_turn')
  if (state.usedIds.includes(verse.id)) throw new MoshaerehError('verse_already_used')
  const allowed = state.fallbackLetter ? [state.requiredLetter, state.fallbackLetter] : [state.requiredLetter]
  if (!allowed.includes(verse.first)) throw new MoshaerehError('wrong_letter')

  const scores: [number, number] = [state.scores[0], state.scores[1]]
  scores[seat]++
  const turns: [number, number] = [state.turns[0], state.turns[1]]
  turns[seat]++
  const usedIds = [...state.usedIds, verse.id]
  const history: MoshaerehEntry[] = [...state.history, { kind: 'verse', seat, verse, at: now }]
  const totalPlayed = scores[0] + scores[1]

  if (totalPlayed >= MAX_ROUNDS) {
    let winner: Seat | null = null
    if (state.lives[0] !== state.lives[1]) winner = state.lives[0] > state.lives[1] ? 0 : 1
    else if (scores[0] !== scores[1]) winner = scores[0] > scores[1] ? 0 : 1
    return {
      ...state,
      scores,
      turns,
      usedIds,
      history,
      phase: 'over',
      turnDeadline: 0,
      requiredLetter: verse.last,
      fallbackLetter: nextFallback,
      result: { winner, how: winner === null ? 'draw' : 'win', reason: 'rounds' },
    }
  }

  return {
    ...state,
    scores,
    turns,
    usedIds,
    history,
    turn: otherSeat(seat),
    requiredLetter: verse.last,
    fallbackLetter: nextFallback,
    turnDeadline: now + state.turnSeconds * 1000,
  }
}

/** Apply a pass or turn timeout: active player loses 1 life; at 0 lives the opponent wins. */
export function missMoshaerehTurn(
  state: MoshaerehState,
  seat: Seat,
  reason: 'timeout' | 'pass',
  now: number,
  freshLetter?: { letter: string; fallback: string | null },
): MoshaerehState {
  if (state.phase === 'over') throw new MoshaerehError('game_over')
  if (state.turn !== seat) throw new MoshaerehError('not_your_turn')

  const lives: [number, number] = [state.lives[0], state.lives[1]]
  lives[seat] = Math.max(0, lives[seat] - 1)
  const turns: [number, number] = [state.turns[0], state.turns[1]]
  turns[seat]++
  const history: MoshaerehEntry[] = [...state.history, { kind: 'miss', seat, reason, letter: state.requiredLetter, at: now }]

  if (lives[seat] <= 0) {
    return {
      ...state,
      lives,
      turns,
      history,
      phase: 'over',
      turnDeadline: 0,
      result: { winner: otherSeat(seat), how: reason === 'timeout' ? 'timeout' : 'win', reason: 'lives' },
    }
  }

  return {
    ...state,
    lives,
    turns,
    history,
    turn: otherSeat(seat),
    requiredLetter: freshLetter ? freshLetter.letter : state.requiredLetter,
    fallbackLetter: freshLetter ? freshLetter.fallback : state.fallbackLetter,
    turnDeadline: now + state.turnSeconds * 1000,
  }
}

export function resignMoshaereh(state: MoshaerehState, seat: Seat): MoshaerehState {
  if (state.phase === 'over') throw new MoshaerehError('game_over')
  return {
    ...state,
    phase: 'over',
    turnDeadline: 0,
    result: { winner: otherSeat(seat), how: 'resign', reason: 'resign' },
  }
}
