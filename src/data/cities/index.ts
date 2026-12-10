/** «زادگاه من»: the city registry. One data file per city; add it here and it gets a page, a poster and a link from its province. */
import { borazjan } from './borazjan'
import type { City } from './types'

export type { City, CityFind, CityPeriodId, CitySource, FindType, OpenQuestion } from './types'

export const cities: readonly City[] = [borazjan]

export const getCity = (slug: string): City | undefined => cities.find((c) => c.slug === slug)
export const citiesInProvince = (province: string): City[] => cities.filter((c) => c.province === province)

export const CITIES_PATH = '/city'
export const cityPath = (slug: string) => `/city/${slug}`
