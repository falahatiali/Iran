import { LITERATURE_AND_ARTS_LUMINARIES } from './literatureAndArts'
import { SCIENCE_LUMINARIES } from './science'
import { THOUGHT_AND_HISTORY_LUMINARIES } from './thoughtAndHistory'
import {
  CATEGORY_MAP,
  CERTAINTY_META,
  ERA_MAP,
  LUMINARY_CATEGORIES,
  LUMINARY_ERAS,
  computeContemporaries,
  luminaryMetaDescription,
  type CategoryMeta,
  type ContemporaryMatch,
  type DateCertainty,
  type EraMeta,
  type Luminary,
  type LuminaryAchievement,
  type LuminaryCategory,
  type LuminaryEra,
  type LuminaryRelatedRoute,
  type LuminaryWork,
} from './types'

export type {
  CategoryMeta,
  ContemporaryMatch,
  DateCertainty,
  EraMeta,
  Luminary,
  LuminaryAchievement,
  LuminaryCategory,
  LuminaryEra,
  LuminaryRelatedRoute,
  LuminaryWork,
}

export {
  CATEGORY_MAP,
  CERTAINTY_META,
  ERA_MAP,
  LUMINARY_CATEGORIES,
  LUMINARY_ERAS,
  computeContemporaries,
  luminaryMetaDescription,
}

/** All 40 history-making Iranian luminaries sorted chronologically by birthYear. */
export const LUMINARIES: readonly Luminary[] = [
  ...SCIENCE_LUMINARIES,
  ...THOUGHT_AND_HISTORY_LUMINARIES,
  ...LITERATURE_AND_ARTS_LUMINARIES,
].sort((a, b) => a.birthYear - b.birthYear || a.name.localeCompare(b.name, 'fa'))

const BY_SLUG = new Map(LUMINARIES.map((l) => [l.slug, l]))

export function getLuminaryBySlug(slug: string): Luminary | undefined {
  return BY_SLUG.get(slug)
}

export function getContemporaries(slugOrLuminary: string | Luminary): ContemporaryMatch[] {
  const lum = typeof slugOrLuminary === 'string' ? BY_SLUG.get(slugOrLuminary) : slugOrLuminary
  if (!lum) return []
  return computeContemporaries(lum, LUMINARIES)
}

export function getLuminaryNeighbors(slug: string): { prev: Luminary | null; next: Luminary | null } {
  const idx = LUMINARIES.findIndex((l) => l.slug === slug)
  if (idx < 0) return { prev: null, next: null }
  return {
    prev: idx > 0 ? LUMINARIES[idx - 1] : null,
    next: idx < LUMINARIES.length - 1 ? LUMINARIES[idx + 1] : null,
  }
}

export interface CityCount {
  city: string
  count: number
}

/** Unique primary birth cities sorted by count descending, then Persian alphabetical. */
export function getBirthCitiesWithCounts(): CityCount[] {
  const map = new Map<string, number>()
  for (const lum of LUMINARIES) {
    map.set(lum.birthCity, (map.get(lum.birthCity) ?? 0) + 1)
  }
  return [...map.entries()]
    .map(([city, count]) => ({ city, count }))
    .sort((a, b) => b.count - a.count || a.city.localeCompare(b.city, 'fa'))
}

/** All cities (birthCity + citiesLived) sorted by frequency. */
export function getAllCitiesWithCounts(): CityCount[] {
  const map = new Map<string, number>()
  for (const lum of LUMINARIES) {
    const unique = new Set([lum.birthCity, ...lum.citiesLived])
    for (const city of unique) {
      map.set(city, (map.get(city) ?? 0) + 1)
    }
  }
  return [...map.entries()]
    .map(([city, count]) => ({ city, count }))
    .sort((a, b) => b.count - a.count || a.city.localeCompare(b.city, 'fa'))
}
