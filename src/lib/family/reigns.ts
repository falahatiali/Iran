/* The reigns of the site's own data as the scroll reads them. Loaded lazily by the page (the data is large). A
 * government without a list of rulers (the Islamic Republic, as in «تولد تو در تاریخ ایران») appears as itself. */
import type { Dynasty } from '../../data/types'
import type { Reign } from './model'

export const NO_RULER_LIST = new Set(['islamic-republic'])
export function reignsOf(dynasties: readonly Pick<Dynasty, 'slug' | 'name' | 'start' | 'end' | 'rulers'>[]): Reign[] {
  return dynasties.flatMap((d): Reign[] => NO_RULER_LIST.has(d.slug)
    ? [{ kind: 'dynasty', id: d.slug, name: d.name, dynastySlug: d.slug, dynastyName: d.name, start: d.start, end: d.end }]
    : d.rulers.map((r) => ({ kind: 'ruler', id: r.id, name: r.name, dynastySlug: d.slug, dynastyName: d.name, start: r.start, end: r.end })))
}
