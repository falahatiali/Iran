import { createServerFn } from '@tanstack/react-start'
import { notFound } from '@tanstack/react-router'
import { getProvince, provinces } from '../data/provinces'
import { allProvinceViews, provinceView, type ProvinceView } from './provinces'

export type { ProvinceView }
export type { AtlasCity } from './provinceAtlas'
export interface ProvinceSummary {
  slug: string; name: string; capital: string; population: number; area: number; links: number; thin: boolean; dey: number
  /** the capital on the map: its city page and coordinates, when the city index has it */
  seat: { slug: string; lat: number; lon: number } | null
  /** cities of the province that have a page and a place on the map */
  cities: number
}

export const getProvincePage = createServerFn({ method: 'GET' })
  .validator((slug: string) => slug)
  .handler(async ({ data: slug }): Promise<ProvinceView & { others: { slug: string; name: string }[] }> => {
    const p = getProvince(slug)
    if (!p) throw notFound()
    return { ...provinceView(p), others: provinces.filter((x) => x.slug !== slug).map((x) => ({ slug: x.slug, name: x.name })) }
  })

export const listProvinces = createServerFn({ method: 'GET' }).handler(async (): Promise<ProvinceSummary[]> => {
  const { atlasCities, capitalCity } = await import('./provinceAtlas')
  return allProvinceViews().map((v) => {
    const seat = capitalCity(v.province)
    return {
      slug: v.province.slug, name: v.province.name, capital: v.province.capital, population: v.province.population, area: v.province.area,
      links: v.links.dynasties.length + v.links.events.length + v.links.places.length + v.links.cities.length, thin: v.thin, dey: v.links.dey?.count ?? 0,
      seat: seat && { slug: seat.slug, lat: seat.lat, lon: seat.lon }, cities: atlasCities(v.province.slug).length,
    }
  })
})

/** The cities of one province for the map, fetched when the reader opens that province. */
export const listProvinceCities = createServerFn({ method: 'GET' })
  .validator((slug: string) => slug)
  .handler(async ({ data: slug }) => {
    if (!getProvince(slug)) throw notFound()
    const { atlasCities } = await import('./provinceAtlas')
    return atlasCities(slug)
  })
