/** Storage for the houses pages, behind an interface: pages ask the repository, never the files.
 * The light catalog stays in the bundle; each full page is loaded on demand. */
import { CATALOG } from './catalog'
import type { House, HouseSummary } from './types'

export interface HouseRepository {
  list(): readonly HouseSummary[]
  has(slug: string): boolean
  get(slug: string): Promise<House | undefined>
}

type Loader = () => Promise<{ house: House }>

const LOADERS: Record<string, Loader> = {
  suren: () => import('./content/suren'),
  karen: () => import('./content/karen'),
  mihran: () => import('./content/mihran'),
  ispahbudhan: () => import('./content/ispahbudhan'),
  varaz: () => import('./content/varaz'),
  spandiyadh: () => import('./content/spandiyadh'),
  zik: () => import('./content/zik'),
}

export function staticRepository(catalog: readonly HouseSummary[], loaders: Record<string, Loader>): HouseRepository {
  const listed = catalog.filter((h) => h.slug in loaders)
  return {
    list: () => listed,
    has: (slug) => slug in loaders,
    get: async (slug) => (slug in loaders ? (await loaders[slug]()).house : undefined),
  }
}

export const houses: HouseRepository = staticRepository(CATALOG, LOADERS)
