import { dynasties } from '../dynasties'
import { mulberry32, shuffle } from '../../lib/play/rng'

export interface OrderCard { id: string; title: string; year: number; dynasty: string }

/** The pool: every major event of the site's own data, with its year. */
export const ORDER_POOL: readonly OrderCard[] = dynasties.flatMap((d) =>
  d.events.filter((e) => e.importance === 'major').map((e) => ({ id: e.id, title: e.title, year: e.year, dynasty: d.name })),
)

/** Five cards from the pool, at least 25 years apart so that the order is not a coin toss; the same seed gives the same five. */
export function pickCards(seed: number, n = 5, gap = 25): OrderCard[] {
  const rnd = mulberry32(seed)
  const out: OrderCard[] = []
  for (const c of shuffle(ORDER_POOL, rnd)) {
    if (out.every((o) => Math.abs(o.year - c.year) >= gap)) out.push(c)
    if (out.length === n) break
  }
  return out
}
