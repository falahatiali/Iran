import { createServerFn } from '@tanstack/react-start'
import { notFound } from '@tanstack/react-router'
import { getProvince, provinces } from '../data/provinces'
import { allProvinceViews, provinceView, type ProvinceView } from './provinces'

export type { ProvinceView }
export interface ProvinceSummary { slug: string; name: string; capital: string; population: number; links: number; thin: boolean; dey: number }

export const getProvincePage = createServerFn({ method: 'GET' })
  .validator((slug: string) => slug)
  .handler(async ({ data: slug }): Promise<ProvinceView & { others: { slug: string; name: string }[] }> => {
    const p = getProvince(slug)
    if (!p) throw notFound()
    return { ...provinceView(p), others: provinces.filter((x) => x.slug !== slug).map((x) => ({ slug: x.slug, name: x.name })) }
  })

export const listProvinces = createServerFn({ method: 'GET' }).handler(async (): Promise<ProvinceSummary[]> =>
  allProvinceViews().map((v) => ({
    slug: v.province.slug, name: v.province.name, capital: v.province.capital, population: v.province.population,
    links: v.links.dynasties.length + v.links.events.length + v.links.places.length + v.links.cities.length, thin: v.thin, dey: v.links.dey?.count ?? 0,
  })))
