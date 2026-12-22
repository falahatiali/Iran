/* تخته‌نرد: the checkers as things that can move. The rules only know counts on points; to animate a checker
 * travelling from one point to another the page needs each checker to keep its identity. This file keeps a list of
 * pieces (`id`, `seat`, where), applies the steps the server reports, and can always be rebuilt from a board, so
 * a missed event costs a snap, never a wrong picture. */
import { other, own, type Board, type Move, type Seat } from './rules'

export type Spot = number | 'bar' | 'off'
export interface Piece { id: string; seat: Seat; at: Spot }

export function piecesOf(b: Board): Piece[] {
  const out: Piece[] = []
  for (const seat of [0, 1] as Seat[]) {
    let k = 0
    const add = (at: Spot, n: number) => { for (let i = 0; i < n; i++) out.push({ id: `s${seat}-${k++}`, seat, at }) }
    for (let p = 1; p <= 24; p++) add(p, own(b, seat, p))
    add('bar', b.bar[seat])
    add('off', b.off[seat])
  }
  return out
}

/** how many of each side stand where, as a board would say it (for comparing a piece list with a board) */
export function boardOf(pieces: Piece[]): Board {
  const pts = new Array<number>(25).fill(0)
  const bar: [number, number] = [0, 0], off: [number, number] = [0, 0]
  for (const p of pieces) {
    if (p.at === 'bar') bar[p.seat]++
    else if (p.at === 'off') off[p.seat]++
    else pts[p.at] += p.seat === 0 ? 1 : -1
  }
  return { pts, bar, off }
}

export const sameBoard = (a: Board, b: Board): boolean =>
  a.bar[0] === b.bar[0] && a.bar[1] === b.bar[1] && a.off[0] === b.off[0] && a.off[1] === b.off[1] && a.pts.every((v, i) => v === b.pts[i])

/** Carry out one step. Returns the new list and which pieces moved (the one that travelled, and the one it hit). */
export function moveOne(pieces: Piece[], seat: Seat, m: Pick<Move, 'from' | 'to'>): { pieces: Piece[]; moved: string[] } | null {
  // the checker that travels is the last one that stands at `from` (the top of its stack)
  let mover = -1
  for (let i = pieces.length - 1; i >= 0; i--) if (pieces[i].seat === seat && pieces[i].at === m.from) { mover = i; break }
  if (mover === -1) return null
  const next = pieces.map((p) => ({ ...p }))
  const moved = [next[mover].id]
  if (m.to !== 'off') {
    const foe = other(seat)
    const here = next.filter((p) => p.seat === foe && p.at === m.to)
    if (here.length === 1) { here[0].at = 'bar'; moved.push(here[0].id) }
  }
  next[mover].at = m.to
  return { pieces: next, moved }
}

/** Take one step back: the checker that stands at `to` goes back to `from`, and if that step hit a checker, that one
 * leaves the bar and stands at `to` again. Returns null when the picture does not hold what the step left behind. */
export function undoOne(pieces: Piece[], seat: Seat, m: Pick<Move, 'from' | 'to'> & { hit: boolean }): { pieces: Piece[]; moved: string[] } | null {
  let mover = -1
  for (let i = pieces.length - 1; i >= 0; i--) if (pieces[i].seat === seat && pieces[i].at === m.to) { mover = i; break }
  if (mover === -1) return null
  const next = pieces.map((p) => ({ ...p }))
  const moved = [next[mover].id]
  if (m.hit && m.to !== 'off') {
    const foe = other(seat)
    let h = -1
    for (let i = next.length - 1; i >= 0; i--) if (next[i].seat === foe && next[i].at === 'bar') { h = i; break }
    if (h === -1) return null
    next[h].at = m.to
    moved.push(next[h].id)
  }
  next[mover].at = m.from
  return { pieces: next, moved }
}
