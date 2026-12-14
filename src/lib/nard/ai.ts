/* تخته‌نرد: the computer's opponent. It lists every complete way to play the dice (the rules engine already refuses
 * what is not allowed), scores each resulting position, and picks one. Three strengths:
 *   1 «تازه‌کار»: one of the better few at random, now and then a plain mistake
 *   2 «میانه»: the best position by the score below
 *   3 «استاد»: the best of the better few after also looking at the opponent's best answer to each of the 21 rolls
 * No randomness of its own beyond what the caller passes in, so a test can repeat a game. */
import {
  applyStep, diceOf, distance, inHome, legalSteps, other, own, pips,
  type Board, type Move, type Seat,
} from './rules'

export interface TurnOption { moves: Move[]; board: Board }

const boardKey = (b: Board): string => `${b.pts.join(',')}|${b.bar}|${b.off}`

/** Every different position the dice can lead to, each with one way to reach it. Moves are in playing order. */
export function turnOptions(b: Board, seat: Seat, dice: number[]): TurnOption[] {
  const memo = new Map<string, number>()
  const seen = new Set<string>()
  const done = new Map<string, TurnOption>()
  const go = (board: Board, left: number[], moves: Move[]) => {
    const k = `${boardKey(board)}#${left.slice().sort().join('')}`
    if (seen.has(k)) return
    seen.add(k)
    const steps = legalSteps(board, seat, left, memo)
    if (steps.length === 0) {
      const f = boardKey(board)
      if (!done.has(f)) done.set(f, { moves, board })
      return
    }
    for (const m of steps) {
      const i = left.indexOf(m.die)
      go(applyStep(board, seat, m), left.slice(0, i).concat(left.slice(i + 1)), moves.concat(m))
    }
  }
  go(b, dice, [])
  return [...done.values()]
}

/** chance, out of 36, that a single checker at distance d (1 to 12) hits a blot, ignoring blocks */
const SHOT = [0, 11, 12, 14, 15, 15, 17, 6, 6, 5, 3, 2, 3]

function contact(b: Board): boolean {
  if (b.bar[0] > 0 || b.bar[1] > 0) return true
  let high0 = 0, low1 = 25
  for (let p = 1; p <= 24; p++) {
    if (b.pts[p] > 0 && p > high0) high0 = p
    if (b.pts[p] < 0 && p < low1) low1 = p
  }
  // seat 0 moves down and seat 1 moves up: they can still meet while some seat 1 checker sits below a seat 0 checker
  return low1 < high0
}

/** how good this position is for `seat` (bigger is better) */
export function evaluate(b: Board, seat: Seat): number {
  const foe = other(seat)
  const mine = pips(b, seat), theirs = pips(b, foe)
  let v = (theirs - mine) * 1.0 + b.off[seat] * 4 - b.off[foe] * 4
  if (!contact(b)) {
    // a pure race: pips are nearly everything; checkers piled on one point waste pips when bearing off
    for (let p = 1; p <= 24; p++) { const n = own(b, seat, p); if (n > 3) v -= (n - 3) * 0.6 }
    return v
  }
  v -= b.bar[seat] * 14
  v += b.bar[foe] * 12
  // blots: what each could cost, by the chance the other side hits it
  const dirFoe = foe === 0 ? -1 : 1
  for (let p = 1; p <= 24; p++) {
    const n = own(b, seat, p)
    if (n === 1) {
      let best = 0
      // each enemy checker behind this blot (it has to travel toward it), or on the bar
      if (b.bar[foe] > 0) {
        const d = foe === 0 ? 25 - p : p // pips from the bar to this point
        if (d >= 1 && d <= 12) best = Math.max(best, SHOT[d])
      }
      for (let q = 1; q <= 24; q++) {
        if (own(b, foe, q) === 0) continue
        const d = (p - q) * dirFoe
        if (d >= 1 && d <= 12) best = Math.max(best, SHOT[d])
      }
      const lost = distance(seat, p) + 20
      v -= (best / 36) * lost * 1.1
    } else if (n >= 2) {
      // a made point: worth more the nearer home (and the 5 and bar points above all)
      const dist = distance(seat, p)
      v += dist <= 6 ? 3.5 : dist <= 12 ? 2.8 : 1.4
      if (dist === 5 || dist === 7) v += 1.5
      if (n > 3) v -= (n - 3) * 1.2
    }
  }
  // blocks in a row: a prime is hard to get past
  let run = 0, bestRun = 0
  const order = seat === 0 ? Array.from({ length: 24 }, (_, i) => 24 - i) : Array.from({ length: 24 }, (_, i) => i + 1)
  for (const p of order) { if (own(b, seat, p) >= 2) { run++; if (run > bestRun) bestRun = run } else run = 0 }
  v += bestRun >= 2 ? bestRun * bestRun * 0.9 : 0
  // an anchor in the enemy's home board is a safe place to wait
  for (let p = 1; p <= 24; p++) if (own(b, seat, p) >= 2 && inHome(foe, p)) v += 3
  return v
}

/** A 21-roll average of what the opponent's best answer leaves for `seat`, from a position where the opponent is to play. */
function afterReply(b: Board, seat: Seat): number {
  const foe = other(seat)
  let total = 0
  for (let x = 1; x <= 6; x++) {
    for (let y = x; y <= 6; y++) {
      const opts = turnOptions(b, foe, diceOf(x, y))
      let reply = b, bestFoe = -Infinity
      for (const o of opts) {
        const s = evaluate(o.board, foe)
        if (s > bestFoe) { bestFoe = s; reply = o.board }
      }
      total += (x === y ? 1 : 2) * evaluate(reply, seat)
    }
  }
  return total / 36
}

/** The way to play `dice`, as a list of moves in order. `chance` is a number in [0, 1) from the caller. */
export function chooseTurn(b: Board, seat: Seat, dice: number[], level: 1 | 2 | 3, chance: () => number): Move[] {
  const opts = turnOptions(b, seat, dice)
  if (opts.length === 0) return []
  const scored = opts.map((o) => ({ o, s: evaluate(o.board, seat) })).sort((x, y) => y.s - x.s)
  if (level === 1) {
    const pool = scored.slice(0, Math.min(5, scored.length))
    // now and then not even the better few: a plain slip
    const slip = chance() < 0.18
    const from = slip ? scored : pool
    return from[Math.floor(chance() * from.length)].o.moves
  }
  if (level === 2 || scored.length === 1) return scored[0].o.moves
  const pool = scored.slice(0, Math.min(6, scored.length))
  let best = pool[0], bestV = -Infinity
  for (const c of pool) {
    const v = c.o.board.off[seat] === 15 ? Infinity : afterReply(c.o.board, seat) * 0.7 + c.s * 0.3
    if (v > bestV) { bestV = v; best = c }
  }
  return best.o.moves
}
