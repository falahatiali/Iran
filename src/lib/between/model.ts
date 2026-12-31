/* «میان من و تو»: the point halfway between two towns along the shortest line on the globe, and the town nearest to it.
 * Straight-line distances on a sphere (mean Earth radius), not road distances: the page says so. Pure. */
import { distanceKm, type Place } from '../corners/model'

export interface Point { lat: number; lon: number }
const R = Math.PI / 180

/** the great-circle midpoint of two points (undefined for exactly opposite points, which Iran never has) */
export function midpoint(a: Point, b: Point): Point {
  const [la1, lo1, la2, lo2] = [a.lat * R, a.lon * R, b.lat * R, b.lon * R]
  const bx = Math.cos(la2) * Math.cos(lo2 - lo1), by = Math.cos(la2) * Math.sin(lo2 - lo1)
  const lat = Math.atan2(Math.sin(la1) + Math.sin(la2), Math.hypot(Math.cos(la1) + bx, by))
  const lon = lo1 + Math.atan2(by, Math.cos(la1) + bx)
  return { lat: lat / R, lon: ((lon / R + 540) % 360) - 180 }
}

export interface Nearest { place: Place; km: number }
/** the town of `places` nearest to `p`, leaving out the two the reader chose */
export function nearestTown(p: Point, places: readonly Place[], skip: readonly string[]): Nearest | null {
  let best: Nearest | null = null
  for (const place of places) {
    if (skip.includes(place.slug)) continue
    const km = distanceKm(p, place)
    if (!best || km < best.km) best = { place, km }
  }
  return best
}

export interface Between { km: number; mid: Point; near: Nearest | null }
export function between(a: Place, b: Place, places: readonly Place[]): Between {
  const mid = midpoint(a, b)
  return { km: distanceKm(a, b), mid, near: nearestTown(mid, places, [a.slug, b.slug]) }
}

/** whole kilometres, with the word */
export const kmText = (km: number, fa: (n: number) => string) => `${fa(Math.round(km))} کیلومتر`
export const STRAIGHT_NOTE = 'همه‌جا فاصلهٔ مستقیم روی کرهٔ زمین است (کوتاه‌ترین خط)، نه راه جاده. نقطهٔ میانه هم گاهی در کوه یا بیابان می‌افتد؛ «نزدیک‌ترین شهر» از فهرست شهرها و روستاهای همین سایت برگزیده می‌شود.'
/** the link's search: two town slugs (as the city index writes them) or nothing */
const SLUG = /^[a-z0-9-]{1,40}$/
export const parseBetween = (s: Record<string, unknown>): { a?: string; b?: string } => ({
  ...(typeof s.a === 'string' && SLUG.test(s.a) ? { a: s.a } : {}),
  ...(typeof s.b === 'string' && SLUG.test(s.b) ? { b: s.b } : {}),
})
