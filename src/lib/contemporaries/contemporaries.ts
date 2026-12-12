import { WORLD_EVENTS, type WorldEvent } from '../../data/world/events'

/** How far around the chosen year the world's events are looked for. */
export const WINDOW = 30
export const MIN_YEAR = -800
export const MAX_YEAR = 2000

/** A year as the site writes years: a negative year is before our era; there is no year 0. */
export const validYear = (y: number) => Number.isInteger(y) && y !== 0 && y >= MIN_YEAR && y <= MAX_YEAR

export interface Near extends WorldEvent { delta: number }

/** The world's events within the window of a year, the nearest first. */
export function worldNear(y: number, window = WINDOW): Near[] {
  return WORLD_EVENTS
    .map((e) => ({ ...e, delta: e.year - y }))
    .filter((e) => Math.abs(e.delta) <= window)
    .sort((a, b) => Math.abs(a.delta) - Math.abs(b.delta) || a.year - b.year)
}

/** The years that have an event of their own: these get a page for search engines. */
export const anchorYears = (): number[] => [...new Set(WORLD_EVENTS.map((e) => e.year))].sort((a, b) => a - b)

/** The address of a year: «1492» for our era, «bce-490» before it (a path segment may not start with a dash). */
export const yearParam = (y: number): string => (y < 0 ? `bce-${-y}` : String(y))
/** The year behind an address; NaN when the address is not exactly what `yearParam` writes. */
export function parseYearParam(s: string): number {
  const m = /^(bce-)?([1-9]\d{0,3})$/.exec(s)
  return m ? (m[1] ? -Number(m[2]) : Number(m[2])) : NaN
}
