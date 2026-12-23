/* The kin graph of «پروندهٔ شاهنامه»: who stands next to whom, the line of forefathers, and the shortest road of
 * blood between two people (the game «راه خون»). Pure; the data is data/shahnameh/dossier/people.ts. */
import type { BaytRef, Kin, KinType } from '../../data/shahnameh/dossier/types'

/** What `to` is to `from`. */
export type Tie = 'father' | 'mother' | 'child' | 'spouse' | 'forefather' | 'offspring'
export interface Step { to: string; tie: Tie; src?: BaytRef }

export const TIE_LABEL: Record<Tie, string> = {
  father: 'پدر', mother: 'مادر', child: 'فرزند', spouse: 'همسر', forefather: 'نیای دور', offspring: 'از تبار او',
}

const UP: Record<KinType, Tie> = { father: 'father', mother: 'mother', descent: 'forefather', spouse: 'spouse' }
const DOWN: Record<KinType, Tie> = { father: 'child', mother: 'child', descent: 'offspring', spouse: 'spouse' }

export type Graph = Map<string, Step[]>

export function graphOf(kin: readonly Kin[]): Graph {
  const g: Graph = new Map()
  const add = (from: string, s: Step) => { const list = g.get(from); if (list) list.push(s); else g.set(from, [s]) }
  for (const k of kin) {
    add(k.a, { to: k.b, tie: UP[k.t], src: k.src })
    add(k.b, { to: k.a, tie: DOWN[k.t], src: k.src })
  }
  return g
}

export const tiesOf = (g: Graph, id: string): Step[] => g.get(id) ?? []

/** The shortest chain of ties from one person to another (breadth first), or null when no road joins them. */
export function shortestPath(g: Graph, from: string, to: string): Step[] | null {
  if (from === to) return []
  if (!g.has(from) || !g.has(to)) return null
  const came = new Map<string, { prev: string; step: Step }>()
  const seen = new Set([from])
  let edge = [from]
  while (edge.length > 0) {
    const next: string[] = []
    for (const at of edge) {
      for (const step of tiesOf(g, at)) {
        if (seen.has(step.to)) continue
        seen.add(step.to)
        came.set(step.to, { prev: at, step })
        if (step.to === to) {
          const path: Step[] = []
          for (let x = to; x !== from; x = came.get(x)!.prev) path.unshift(came.get(x)!.step)
          return path
        }
        next.push(step.to)
      }
    }
    edge = next
  }
  return null
}

export const distance = (g: Graph, from: string, to: string): number | null => shortestPath(g, from, to)?.length ?? null

/** The line upward: first through the given parent, then father by father (a far forefather where the book skips
 * the names between, the mother where no father is known). Ends at the oldest name the book gives. */
export function lineOf(g: Graph, id: string, first: 'father' | 'mother' = 'father'): Step[] {
  const line: Step[] = []
  const seen = new Set([id])
  let at = id
  let want: Tie[] = first === 'mother' ? ['mother'] : ['father', 'forefather']
  for (;;) {
    const ties = tiesOf(g, at)
    const step = want.map((t) => ties.find((s) => s.tie === t)).find(Boolean)
    if (!step || seen.has(step.to)) break
    line.push(step)
    seen.add(step.to)
    at = step.to
    want = ['father', 'forefather', 'mother']
  }
  return line
}

/** Every pair whose shortest road is between `min` and `max` ties long, in a fixed order (for the day's puzzle). */
export function puzzlePairs(g: Graph, ids: readonly string[], min: number, max: number): [string, string][] {
  const out: [string, string][] = []
  for (let i = 0; i < ids.length; i += 1) {
    for (let j = i + 1; j < ids.length; j += 1) {
      const d = distance(g, ids[i], ids[j])
      if (d !== null && d >= min && d <= max) out.push([ids[i], ids[j]])
    }
  }
  return out
}
