/* تخته‌نرد: the rules of backgammon («نرد اردشیر»), as pure functions. No clock, no randomness, no I/O: the dice come
 * in from outside, so the server can roll them and the page can run the very same code to show what is allowed.
 *
 * The board. Points 1 to 24, signed: a positive number is that many checkers of seat 0, a negative one of seat 1.
 * Seat 0 travels from 24 down to 1 and bears off from 1 to 6. Seat 1 travels from 1 up to 24 and bears off from 19 to 24.
 * Checkers hit by the other side wait on the bar and must come in first. */

export type Seat = 0 | 1
export const other = (s: Seat): Seat => (s === 0 ? 1 : 0)

export interface Board {
  /** index 1 to 24 (index 0 is unused); signed, see above */
  pts: number[]
  bar: [number, number]
  off: [number, number]
}

/** `from`: a point, or the bar. `to`: a point, or off the board. `die`: the die this step uses. */
export interface Move { from: number | 'bar'; to: number | 'off'; die: number }

export const CHECKERS = 15

export function startBoard(): Board {
  const pts = new Array<number>(25).fill(0)
  pts[24] = 2; pts[13] = 5; pts[8] = 3; pts[6] = 5
  pts[1] = -2; pts[12] = -5; pts[17] = -3; pts[19] = -5
  return { pts, bar: [0, 0], off: [0, 0] }
}

export const cloneBoard = (b: Board): Board => ({ pts: b.pts.slice(), bar: [b.bar[0], b.bar[1]], off: [b.off[0], b.off[1]] })

/** checkers of `seat` on point p */
export const own = (b: Board, seat: Seat, p: number): number => (seat === 0 ? Math.max(b.pts[p], 0) : Math.max(-b.pts[p], 0))

/** how many pips point p is from bearing off, for `seat` */
export const distance = (seat: Seat, p: number): number => (seat === 0 ? p : 25 - p)

/** where a checker entering from the bar lands with die d */
export const entryPoint = (seat: Seat, d: number): number => (seat === 0 ? 25 - d : d)

export const inHome = (seat: Seat, p: number): boolean => (seat === 0 ? p >= 1 && p <= 6 : p >= 19 && p <= 24)

/** every checker of `seat` is in the home board or already off, and none is on the bar */
export function allHome(b: Board, seat: Seat): boolean {
  if (b.bar[seat] > 0) return false
  for (let p = 1; p <= 24; p++) if (own(b, seat, p) > 0 && !inHome(seat, p)) return false
  return true
}

export const pips = (b: Board, seat: Seat): number => {
  let n = b.bar[seat] * 25
  for (let p = 1; p <= 24; p++) n += own(b, seat, p) * distance(seat, p)
  return n
}

/** every single step one die allows, one entry per (from, to) */
export function stepsFor(b: Board, seat: Seat, d: number): Move[] {
  const out: Move[] = []
  const foe = other(seat)
  if (b.bar[seat] > 0) {
    const to = entryPoint(seat, d)
    if (own(b, foe, to) < 2) out.push({ from: 'bar', to, die: d })
    return out
  }
  const dir = seat === 0 ? -1 : 1
  const home = allHome(b, seat)
  for (let p = 1; p <= 24; p++) {
    if (own(b, seat, p) === 0) continue
    const to = p + dir * d
    if (to >= 1 && to <= 24) {
      if (own(b, foe, to) < 2) out.push({ from: p, to, die: d })
    } else if (home) {
      const dist = distance(seat, p)
      if (d === dist) out.push({ from: p, to: 'off', die: d })
      else if (d > dist) {
        // a bigger die may bear off from the farthest occupied point only
        let farther = false
        for (let q = 1; q <= 24; q++) if (own(b, seat, q) > 0 && distance(seat, q) > dist) { farther = true; break }
        if (!farther) out.push({ from: p, to: 'off', die: d })
      }
    }
  }
  return out
}

/** the board after one step (assumes the step is legal) */
export function applyStep(b: Board, seat: Seat, m: Move): Board {
  const n = cloneBoard(b)
  const sign = seat === 0 ? 1 : -1
  if (m.from === 'bar') n.bar[seat]--
  else n.pts[m.from] -= sign
  if (m.to === 'off') n.off[seat]++
  else {
    const foe = other(seat)
    if (own(n, foe, m.to) === 1) { n.pts[m.to] = 0; n.bar[foe]++ }
    n.pts[m.to] += sign
  }
  return n
}

export const isHit = (b: Board, seat: Seat, m: Move): boolean => m.to !== 'off' && own(b, other(seat), m.to) === 1

const key = (b: Board, seat: Seat, rest: number[]): string => `${b.pts.join(',')}|${b.bar}|${b.off}|${seat}|${rest.join('')}`

/** the most dice of `remaining` that can be played from here, in any order */
export function maxPlay(b: Board, seat: Seat, remaining: number[], memo: Map<string, number> = new Map()): number {
  if (remaining.length === 0) return 0
  const sorted = remaining.slice().sort((x, y) => x - y)
  const k = key(b, seat, sorted)
  const hit = memo.get(k)
  if (hit !== undefined) return hit
  let best = 0
  const tried = new Set<number>()
  for (let i = 0; i < sorted.length && best < sorted.length; i++) {
    const d = sorted[i]
    if (tried.has(d)) continue
    tried.add(d)
    const rest = sorted.slice(0, i).concat(sorted.slice(i + 1))
    for (const m of stepsFor(b, seat, d)) {
      const v = 1 + maxPlay(applyStep(b, seat, m), seat, rest, memo)
      if (v > best) best = v
      if (best === sorted.length) break
    }
  }
  memo.set(k, best)
  return best
}

/** The steps the player may take now with the dice still unused. Beyond "is this step possible" it enforces the two
 * rules that make backgammon what it is: play as many dice as you can, and when only one of two different dice can
 * be played, play the larger. */
export function legalSteps(b: Board, seat: Seat, remaining: number[], memo: Map<string, number> = new Map()): Move[] {
  const total = maxPlay(b, seat, remaining, memo)
  if (total === 0) return []
  const out: Move[] = []
  const dice = Array.from(new Set(remaining))
  for (const d of dice) {
    const i = remaining.indexOf(d)
    const rest = remaining.slice(0, i).concat(remaining.slice(i + 1))
    for (const m of stepsFor(b, seat, d)) {
      if (1 + maxPlay(applyStep(b, seat, m), seat, rest, memo) === total) out.push(m)
    }
  }
  if (total === 1 && dice.length === 2) {
    const big = Math.max(dice[0], dice[1])
    const bigger = out.filter((m) => m.die === big)
    if (bigger.length) return bigger
  }
  return out
}

/** the dice a roll gives: two, or four when both are the same */
export const diceOf = (a: number, b: number): number[] => (a === b ? [a, a, a, a] : [a, b])

export interface Outcome { winner: Seat; /** 1 single, 2 gammon, 3 backgammon */ mult: 1 | 2 | 3 }

/** Has someone borne off all fifteen? And how big is the win? */
export function outcome(b: Board): Outcome | null {
  for (const w of [0, 1] as Seat[]) {
    if (b.off[w] !== CHECKERS) continue
    const l = other(w)
    if (b.off[l] > 0) return { winner: w, mult: 1 }
    // gammon: the loser has borne off nothing; backgammon: and still has a checker on the bar or in the winner's home
    let behind = b.bar[l] > 0
    for (let p = 1; p <= 24 && !behind; p++) if (own(b, l, p) > 0 && inHome(w, p)) behind = true
    return { winner: w, mult: behind ? 3 : 2 }
  }
  return null
}

/** Sanity of a position: the fifteen checkers of each side are all somewhere, and no point holds both colours. */
export function validBoard(b: Board): boolean {
  if (b.pts.length !== 25 || b.pts[0] !== 0) return false
  let a = b.bar[0] + b.off[0], c = b.bar[1] + b.off[1]
  for (let p = 1; p <= 24; p++) { if (b.pts[p] > 0) a += b.pts[p]; else c -= b.pts[p] }
  return a === CHECKERS && c === CHECKERS
}
