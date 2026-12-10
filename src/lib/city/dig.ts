/** The dig as the page and the poster read it: layers from the surface down, the silent ones, and how many
 * years of record lie under the street. Pure: computed from the city's data, never guessed. */
import { CITY_PERIODS, UNKNOWN_PERIOD, type CityPeriod } from '../../data/cities/periods'
import type { City, CityFind, CityPeriodId } from '../../data/cities/types'
import { fa } from '../format'

export interface DigLayer { period: CityPeriod; finds: CityFind[] }

/** the latest year of each period, for «how old is the oldest layer at the very least» */
const PERIOD_END: Record<CityPeriodId, number | null> = {
  today: null, pahlavi: 1979, qajar: 1925, zand: 1794, safavid: 1736, 'early-islamic': 1000, sasanian: 651, achaemenid: -330, prehistoric: -1000, unknown: null,
}

/** Layers that have finds, plus the core layers shown as honest empty bands; surface first. */
export function digLayers(city: City): DigLayer[] {
  const layers = CITY_PERIODS
    .map((period) => ({ period, finds: city.finds.filter((f) => f.period === period.id) }))
    .filter((l) => l.finds.length > 0 || l.period.core)
  const unknown = city.finds.filter((f) => f.period === 'unknown')
  return unknown.length ? [...layers, { period: UNKNOWN_PERIOD, finds: unknown }] : layers
}

/** core layers with nothing sourced in them yet */
export const silentLayers = (city: City): CityPeriod[] => digLayers(city).filter((l) => l.finds.length === 0).map((l) => l.period)

/** Whole hundreds of years since the end of the oldest layer that has a verified find: a floor, not a guess. */
export function yearsUnderfoot(city: City, nowYear: number): number | null {
  const ends = city.finds.filter((f) => f.verified).map((f) => PERIOD_END[f.period]).filter((y): y is number => y !== null)
  if (!ends.length) return null
  const oldest = Math.min(...ends)
  const years = nowYear - oldest - (oldest < 0 ? 1 : 0)
  return Math.floor(years / 100) * 100
}

export const underfootLine = (years: number | null) => (years && years >= 100 ? `بیش از ${fa(years)} سال تاریخ زیر پای من` : 'تاریخ زیر پای من')

/** every distinct source of the city, in first-cited order */
export function citySources(city: City) {
  const seen = new Map<string, { label: string; url: string }>()
  const add = (s: { label: string; url: string }) => { if (!seen.has(s.url)) seen.set(s.url, s) }
  city.facts.forEach((f) => add(f.source))
  city.finds.forEach((f) => f.sources.forEach(add))
  city.openQuestions.forEach((q) => q.sources.forEach(add))
  return [...seen.values()]
}
