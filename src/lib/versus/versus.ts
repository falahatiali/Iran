/* The facts «رویاروی» derives from two reigns. Nothing here is invented: only years the data holds. */
export interface Reign { start: number; end: number | null }

/** Reign length in years; null while the reign is still counted open-ended. */
export const reignLength = (r: Reign): number | null => (r.end == null ? null : Math.max(0, r.end - r.start))

export type Relation =
  | { kind: 'overlap'; from: number; to: number }
  | { kind: 'gap'; years: number }
  | { kind: 'unknown' }

/** Whether two reigns share years, or how many years lie between them. Years are Gregorian, negative before our era. */
export function relation(a: Reign, b: Reign): Relation {
  if (a.end == null || b.end == null) {
    const [x, y] = a.start <= b.start ? [a, b] : [b, a]
    return x.end != null && x.end < y.start ? { kind: 'gap', years: y.start - x.end } : { kind: 'unknown' }
  }
  const from = Math.max(a.start, b.start)
  const to = Math.min(a.end, b.end)
  if (to > from) return { kind: 'overlap', from, to }
  const [x, y] = a.start <= b.start ? [a, b] : [b, a]
  return { kind: 'gap', years: Math.max(0, y.start - (x.end as number)) }
}

/** «a» is the earlier ruler: pages are written once for a pair, whichever way the reader picked them. */
export const ordered = <T extends Reign>(a: T, b: T): [T, T] => (a.start <= b.start ? [a, b] : [b, a])
