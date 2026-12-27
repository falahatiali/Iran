/* Which city names are written at a given zoom, so the map never piles names on each other. */

/** how far in the reader must be before a city of this rank (0 = largest) may be named */
export const minZoomFor = (rank: number) => (rank < 14 ? 1 : rank < 40 ? 1.6 : 2.4)

export interface Spot { x: number; y: number; label?: number }

/** Greedy, largest city first: a name is written above its dot when it overlaps no name written before it and no
 * dot of a larger city. `unit` is map units per screen pixel; sizes are in pixels. Returns the indexes named. */
export function placeLabels(spots: readonly Spot[], names: readonly string[], zoom: number, unit: number, fontPx = 12): number[] {
  const boxes: [number, number, number, number][] = []
  const out: number[] = []
  spots.forEach((s, i) => {
    if (zoom < (s.label ?? 1)) return
    const w = (names[i].length * fontPx * 0.55 + 4) * unit, h = fontPx * 1.3 * unit
    const box: [number, number, number, number] = [s.x - w / 2, s.y - 5 * unit - h, s.x + w / 2, s.y - 5 * unit]
    if (boxes.some((b) => box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1])) return
    if (spots.slice(0, i).some((o) => o.x > box[0] && o.x < box[2] && o.y > box[1] && o.y < box[3])) return
    boxes.push(box)
    out.push(i)
  })
  return out
}

/** The dot a tap meant: the nearest within `radius`. `crowded` when another is almost as near, so the tap cannot be
 * told apart and the map should zoom in before it counts. All in map units. */
export function pickSpot(spots: readonly Spot[], x: number, y: number, radius: number, slack: number): { index: number; crowded: boolean } | null {
  let index = -1, best = Infinity, second = Infinity
  spots.forEach((s, i) => {
    const d = Math.hypot(s.x - x, s.y - y)
    if (d < best) { second = best; best = d; index = i } else if (d < second) second = d
  })
  if (best > radius) return null
  return { index, crowded: second <= Math.min(radius, best + slack) }
}
