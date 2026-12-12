/** «اطلس زمان»: which dynasties stood on the map in a given year, and which of them drew a given place inside their
 * (approximate, simplified) extent. Pure. */
export type LonLat = [number, number]

export interface AtlasDynasty { slug: string; name: string; start: number; end: number | null; accent: string; capital: string; extent: LonLat[] | null }
export interface AtlasRuler { id: string; name: string; start: number; end: number | null }

/** the year an unfinished reign or dynasty is counted up to */
export const NOW = 2026

export const standsIn = (s: { start: number; end: number | null }, year: number): boolean => year >= s.start && year <= (s.end ?? NOW)

export const activeAt = <T extends { start: number; end: number | null }>(items: readonly T[], year: number): T[] => items.filter((i) => standsIn(i, year))

/** ray casting; a point exactly on an edge may fall either way, which is fine for hand-drawn outlines */
export function inPolygon([x, y]: LonLat, poly: readonly LonLat[]): boolean {
  let inside = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]
    const [xj, yj] = poly[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}

/** the dynasties of that year whose drawn extent covers the place */
export const coveringAt = (dynasties: readonly AtlasDynasty[], year: number, at: LonLat): AtlasDynasty[] =>
  activeAt(dynasties, year).filter((d) => d.extent && inPolygon(at, d.extent))

export function yearRange(dynasties: readonly AtlasDynasty[]): [number, number] {
  const mapped = dynasties.filter((d) => d.extent)
  return [Math.min(...mapped.map((d) => d.start)), NOW]
}
