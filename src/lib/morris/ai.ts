/* Twelve Men's Morris AI: minimax with alpha-beta pruning, move ordering, and 3 difficulty levels.
 * Pure, deterministic given chance, and fast (< 30 ms per move) so it never stalls the server or mobile browsers. */
import {
  ADJ,
  MILLS,
  POINT_MILLS,
  actMorris,
  countStones,
  isFlying,
  legalMorrisMoves,
  millsAt,
  other,
  type MorrisAction,
  type MorrisLegal,
  type MorrisState,
  type Seat,
} from './rules'

const WIN_SCORE = 100_000

/** Heuristic evaluation from me's perspective. */
export function evaluateMorris(state: MorrisState, me: Seat): number {
  const opp = other(me)
  if (state.result) {
    if (state.result.winner === me) return WIN_SCORE
    if (state.result.winner === opp) return -WIN_SCORE
    return 0
  }

  const board = state.board
  const myTotal = countStones(board, me) + state.inHand[me]
  const oppTotal = countStones(board, opp) + state.inHand[opp]

  let score = (myTotal - oppTotal) * 160

  let myMills = 0
  let oppMills = 0
  let myTwo = 0
  let oppTwo = 0
  for (let i = 0; i < MILLS.length; i++) {
    const [a, b, c] = MILLS[i]
    const ca = board[a]
    const cb = board[b]
    const cc = board[c]
    const m = (ca === me ? 1 : 0) + (cb === me ? 1 : 0) + (cc === me ? 1 : 0)
    const o = (ca === opp ? 1 : 0) + (cb === opp ? 1 : 0) + (cc === opp ? 1 : 0)
    if (m === 3) myMills++
    else if (o === 3) oppMills++
    else if (m === 2 && o === 0) myTwo++
    else if (o === 2 && m === 0) oppTwo++
  }
  score += (myMills - oppMills) * 70
  score += (myTwo - oppTwo) * 28

  let myMob = 0
  let oppMob = 0
  for (let pt = 0; pt < board.length; pt++) {
    const owner = board[pt]
    if (owner === null) continue
    const centrality = ADJ[pt].length === 4 ? 10 : 4
    let open = 0
    for (const nb of ADJ[pt]) if (board[nb] === null) open++
    if (owner === me) {
      score += centrality
      myMob += open
    } else {
      score -= centrality
      oppMob += open
    }
  }
  const mobWeight = state.inHand[0] === 0 && state.inHand[1] === 0 ? 11 : 4
  score += (myMob - oppMob) * mobWeight

  if (state.phase === 'remove') {
    score += state.turn === me ? 110 : -110
  }

  return score
}

function orderMoves(state: MorrisState, moves: MorrisLegal[], seat: Seat): MorrisLegal[] {
  if (moves.length <= 1) return moves
  const opp = other(seat)
  const scored = moves.map((m) => {
    let p = 0
    if (m.type === 'place') {
      const b = state.board.slice()
      b[m.to] = seat
      if (millsAt(b, m.to, seat).length > 0) p += 500
      b[m.to] = opp
      if (millsAt(b, m.to, opp).length > 0) p += 300
      p += ADJ[m.to].length * 5 + POINT_MILLS[m.to].length * 4
    } else if (m.type === 'move') {
      const b = state.board.slice()
      b[m.from] = null
      b[m.to] = seat
      if (millsAt(b, m.to, seat).length > 0) p += 500
      if (!isFlying(state, seat)) {
        b[m.to] = opp
        if (millsAt(b, m.to, opp).length > 0) p += 180
      }
      p += ADJ[m.to].length * 4
    } else if (m.type === 'remove') {
      for (const idx of POINT_MILLS[m.at]) {
        const [a, b, c] = MILLS[idx]
        const o = (state.board[a] === opp ? 1 : 0) + (state.board[b] === opp ? 1 : 0) + (state.board[c] === opp ? 1 : 0)
        const e = (state.board[a] === null ? 1 : 0) + (state.board[b] === null ? 1 : 0) + (state.board[c] === null ? 1 : 0)
        if (o === 2 && e === 1) p += 200
      }
      p += ADJ[m.at].length * 10
    }
    return { m, p }
  })
  scored.sort((a, b) => b.p - a.p)
  return scored.map((x) => x.m)
}

function search(state: MorrisState, depth: number, alpha: number, beta: number, me: Seat, cap: number): number {
  if (depth <= 0 || state.phase === 'over') return evaluateMorris(state, me)

  const raw = orderMoves(state, legalMorrisMoves(state, state.turn), state.turn)
  if (raw.length === 0) return evaluateMorris(state, me)
  const moves = raw.length > cap ? raw.slice(0, cap) : raw

  const maximizing = state.turn === me
  if (maximizing) {
    let best = -Infinity
    for (const m of moves) {
      const next = actMorris(state, state.turn, m)
      const nextDepth = next.phase === 'remove' ? depth : depth - 1
      const val = search(next, nextDepth, alpha, beta, me, cap)
      if (val > best) best = val
      if (val > alpha) alpha = val
      if (beta <= alpha) break
    }
    return best
  } else {
    let best = Infinity
    for (const m of moves) {
      const next = actMorris(state, state.turn, m)
      const nextDepth = next.phase === 'remove' ? depth : depth - 1
      const val = search(next, nextDepth, alpha, beta, me, cap)
      if (val < best) best = val
      if (val < beta) beta = val
      if (beta <= alpha) break
    }
    return best
  }
}

/** Choose one legal action for seat at strength 1 (novice), 2 (intermediate), or 3 (master). */
export function chooseMorrisAction(
  state: MorrisState,
  seat: Seat,
  level: 1 | 2 | 3,
  chance: () => number = Math.random,
): MorrisAction | null {
  const legal = legalMorrisMoves(state, seat)
  if (legal.length === 0) return null
  if (legal.length === 1) return legal[0]

  const ordered = orderMoves(state, legal, seat)

  if (level === 1) {
    if (chance() < 0.35) {
      const pool = ordered.slice(0, Math.min(ordered.length, 6))
      return pool[Math.floor(chance() * pool.length)] ?? ordered[0]
    }
    let bestScore = -Infinity
    let best: MorrisAction = ordered[0]
    for (const m of ordered.slice(0, 10)) {
      const next = actMorris(state, seat, m)
      const val = search(next, 1, -Infinity, Infinity, seat, 8) + (chance() - 0.5) * 35
      if (val > bestScore) { bestScore = val; best = m }
    }
    return best
  }

  const depth = level === 2 ? 2 : 3
  const cap = level === 2 ? 8 : 10
  const rootMoves = ordered.slice(0, Math.min(ordered.length, level === 2 ? 12 : 16))
  let bestScore = -Infinity
  let tied: MorrisAction[] = []

  for (const m of rootMoves) {
    const next = actMorris(state, seat, m)
    const nextDepth = next.phase === 'remove' ? depth : depth - 1
    const val = search(next, nextDepth, bestScore === -Infinity ? -Infinity : bestScore - 1, Infinity, seat, cap)
    if (val > bestScore) {
      bestScore = val
      tied = [m]
    } else if (val === bestScore) {
      tied.push(m)
    }
  }

  return tied[Math.floor(chance() * tied.length)] ?? ordered[0]
}

/** Play the bot's full turn (including any capture right after forming a mill). */
export function playMorrisBotTurn(
  state: MorrisState,
  seat: Seat,
  level: 1 | 2 | 3,
  chance: () => number = Math.random,
): MorrisState {
  let s = state
  let guard = 0
  while (s.phase !== 'over' && s.turn === seat && guard++ < 4) {
    const act = chooseMorrisAction(s, seat, level, chance)
    if (!act) break
    s = actMorris(s, seat, act)
  }
  return s
}
