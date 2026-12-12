/** Cities for the map on /provinces, read from the city index (Wikidata). Only cities with coordinates and a known province. */
import { provinces, type ProvinceEntry } from '../data/provinces'
import { cityIndex } from './cities/generated'

export interface AtlasCity { slug: string; name: string; lat: number; lon: number; pop: number }

const bare = (s: string) => s.replace(/[‌\s]/g, '').replace(/^بندر/, '')

/** Every mappable city of one province, biggest first (cities without a census figure last, by name). */
export function atlasCities(province: string): AtlasCity[] {
  return cityIndex
    .filter((c) => c.province === province && c.lat !== null && c.lon !== null)
    .map((c) => ({ slug: c.slug, name: c.name, lat: c.lat as number, lon: c.lon as number, pop: c.pop ?? 0 }))
    .sort((a, b) => b.pop - a.pop || a.name.localeCompare(b.name, 'fa'))
}

/** The provincial capital as a city of the index, or null when the index does not have it. */
export function capitalCity(p: ProvinceEntry): AtlasCity | null {
  const want = bare(p.capital)
  return atlasCities(p.slug).find((c) => bare(c.name) === want) ?? null
}

export const atlasCounts = () => Object.fromEntries(provinces.map((p) => [p.slug, atlasCities(p.slug).length]))
