/* The dots of /mapgame in one shape, whatever list they come from. */
import type { MapCity } from '../../data/mapgame/cities'
import type { MAP_COUNTIES } from '../../data/mapgame/counties'
import type { MAP_TOWNS } from '../../data/mapgame/towns'
import type { MAP_VILLAGES } from '../../data/mapgame/villages'
import { minZoomFor } from './labels'

export interface Place {
  id: string
  /** written beside the dot */
  name: string
  province: string
  x: number
  y: number
  /** on the free map: the zoom from which the dot is drawn, and from which it may be named */
  from: number
  label: number
  /** slug of /city/<slug>, when the site has that page */
  slug?: string
  /** a county dot: the county and its centre town */
  county?: string
  centre?: string
  /** a village's دهستان */
  rural?: string
}

export const bigPlaces = (cities: readonly MapCity[]): Place[] =>
  cities.map(([slug, name, province, x, y], i) => ({ id: slug, slug, name, province, x, y, from: 1, label: minZoomFor(i) }))

export const countyPlaces = (data: typeof MAP_COUNTIES): Place[] =>
  Object.entries(data).flatMap(([province, list]) => list.map(([slug, county, centre, x, y]) =>
    ({ id: `c:${province}:${county}`, slug: slug || undefined, name: county, county, centre, province, x, y, from: 3, label: 4 })))

export const townPlaces = (data: typeof MAP_TOWNS): Place[] =>
  Object.entries(data).flatMap(([province, list]) => list.map(([slug, name, x, y]) => ({ id: slug, slug, name, province, x, y, from: 5.5, label: 8 })))

export const villagePlaces = (data: typeof MAP_VILLAGES): Place[] =>
  Object.entries(data).flatMap(([province, list]) => list.map(([name, rural, x, y]) =>
    ({ id: `v:${province}:${x},${y}`, name, rural: rural || undefined, province, x, y, from: 1, label: 1 })))

/** The free map: the big cities, then the other county centres, then the towns; a big city that is a county's centre
 * says so and is drawn once. */
export function allPlaces(big: readonly Place[], counties: readonly Place[], towns: readonly Place[]): Place[] {
  const bySlug = new Map(counties.filter((c) => c.slug).map((c) => [c.slug, c]))
  const drawn = new Set(big.map((b) => b.id))
  return [
    ...big.map((b) => ({ ...b, county: bySlug.get(b.id)?.county })),
    ...counties.filter((c) => !c.slug || !drawn.has(c.slug)).map((c) => ({ ...c, name: c.centre! })),
    ...towns,
  ]
}

/** a province with fewer dots than this would give the answer away */
export const MIN_CHOICES = 4

/** the places a county or town round may ask: those with enough other dots around them in their province */
export function askable(places: readonly Place[]): string[] {
  const count = new Map<string, number>()
  for (const p of places) count.set(p.province, (count.get(p.province) ?? 0) + 1)
  return places.filter((p) => count.get(p.province)! >= MIN_CHOICES).map((p) => p.id)
}
