/**
 * Pure layout for the homepage river of dynasties: a piecewise time scale (so five millennia of Elam do not
 * squeeze the last fifteen centuries into a sliver), lane packing for overlapping dynasties, era bands and ticks.
 */
export interface Span { slug: string; era: string; start: number; end: number | null }

/** [year, position 0..1]. Equal screen space goes to roughly equal amounts of history the site covers. */
export const RIVER_ANCHORS: readonly (readonly [number, number])[] = [
  [-3300, 0], [-1000, 0.06], [-550, 0.11], [-330, 0.15], [224, 0.27], [651, 0.35],
  [1000, 0.49], [1250, 0.6], [1501, 0.72], [1800, 0.83], [1925, 0.9], [2026, 1],
]
export const RIVER_NOW = 2026

/** Position (0..1) of a year on the river; years outside the anchors are clamped. */
export function riverPos(year: number): number {
  const a = RIVER_ANCHORS
  if (year <= a[0][0]) return 0
  for (let i = 1; i < a.length; i++) {
    const [y1, p1] = a[i]
    if (year <= y1) {
      const [y0, p0] = a[i - 1]
      return p0 + ((year - y0) / (y1 - y0)) * (p1 - p0)
    }
  }
  return 1
}

export interface Placed<T extends Span> { item: T; lane: number; from: number; width: number }

/** Greedy interval packing: each span (in start order) takes the first lane whose last span ended before it began. */
export function packLanes<T extends Span>(items: readonly T[], minWidth = 0.006, gap = 0.003): { placed: Placed<T>[]; lanes: number } {
  const sorted = [...items].sort((x, y) => x.start - y.start || (y.end ?? RIVER_NOW) - (x.end ?? RIVER_NOW))
  const laneEnds: number[] = []
  const placed = sorted.map((item) => {
    const from = riverPos(item.start)
    const width = Math.max(minWidth, riverPos(item.end ?? RIVER_NOW) - from)
    let lane = laneEnds.findIndex((e) => e + gap <= from)
    if (lane < 0) { lane = laneEnds.length; laneEnds.push(0) }
    laneEnds[lane] = from + width
    return { item, lane, from, width }
  })
  return { placed, lanes: laneEnds.length }
}

export interface EraBand { era: string; from: number; to: number; start: number; end: number }

/** One band per era in the given order: from its first dynasty to the next era's first dynasty (the last runs to now). */
export function eraBands(items: readonly Span[], order: readonly string[]): EraBand[] {
  const firsts = order
    .map((era) => ({ era, start: Math.min(...items.filter((d) => d.era === era).map((d) => d.start)) }))
    .filter((e) => Number.isFinite(e.start))
  return firsts.map((e, i) => {
    const end = firsts[i + 1]?.start ?? RIVER_NOW
    return { era: e.era, start: e.start, end, from: riverPos(e.start), to: riverPos(end) }
  })
}

export const RIVER_TICKS = [-3000, -1000, -500, 1, 500, 1000, 1250, 1500, 1800, 1925] as const
