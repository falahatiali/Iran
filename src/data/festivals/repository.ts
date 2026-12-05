/** Storage for the festival pages, behind an interface: pages ask the repository, never the files.
 * The light catalog ships in the bundle; each full page loads on demand. */
import { CATALOG } from './catalog'
import type { Festival, FestivalSummary } from './types'

export interface FestivalRepository {
  /** every festival with a page, in the order of the Iranian year */
  list(): readonly FestivalSummary[]
  has(slug: string): boolean
  get(slug: string): Promise<Festival | undefined>
}

type Loader = () => Promise<{ festival: Festival }>

/** One loader per page; a catalog entry without a loader is not listed. */
const LOADERS: Record<string, Loader> = {
  nowruz: () => import('./content/nowruz'),
  'sizdah-bedar': () => import('./content/sizdah-bedar'),
  farvardgan: () => import('./content/farvardgan'),
  ordibeheshtgan: () => import('./content/ordibeheshtgan'),
  khordadgan: () => import('./content/khordadgan'),
  tirgan: () => import('./content/tirgan'),
  amordadgan: () => import('./content/amordadgan'),
  shahrivargan: () => import('./content/shahrivargan'),
  mehregan: () => import('./content/mehregan'),
  abangan: () => import('./content/abangan'),
  kusa: () => import('./content/kusa'),
  azargan: () => import('./content/azargan'),
  yalda: () => import('./content/yalda'),
  deygan: () => import('./content/deygan'),
  bahmangan: () => import('./content/bahmangan'),
  sadeh: () => import('./content/sadeh'),
  abrizgan: () => import('./content/abrizgan'),
  sepandarmazgan: () => import('./content/sepandarmazgan'),
  'chaharshanbe-suri': () => import('./content/chaharshanbe-suri'),
  gahanbar: () => import('./content/gahanbar'),
}

export function staticRepository(catalog: readonly FestivalSummary[], loaders: Record<string, Loader>): FestivalRepository {
  const listed = catalog.filter((f) => f.slug in loaders)
  return {
    list: () => listed,
    has: (slug) => slug in loaders,
    get: async (slug) => (slug in loaders ? (await loaders[slug]()).festival : undefined),
  }
}

export const festivals: FestivalRepository = staticRepository(CATALOG, LOADERS)
