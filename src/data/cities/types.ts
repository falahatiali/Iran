/** «زادگاه من»: one data file per city, read as a dig from today's street down to the oldest layer.
 * Every find carries the sources it was read from; nothing here is written without one. */

/** The layers of the dig, from the surface down. */
/** `unknown`: the source gives no period (generated cities only). */
export type CityPeriodId = 'today' | 'pahlavi' | 'qajar' | 'zand' | 'safavid' | 'early-islamic' | 'sasanian' | 'achaemenid' | 'prehistoric' | 'unknown'

/** building, person, event, excavated object */
export type FindType = 'building' | 'person' | 'event' | 'artefact'

export interface CitySource {
  /** short citation as shown on the page, e.g. «دانشنامهٔ ایرانیکا، «برازجان»» */
  label: string
  url: string
}

export interface CityFind {
  /** stable id, unique within the city; also the card's anchor */
  id: string
  period: CityPeriodId
  type: FindType
  title: string
  /** when, as the sources give it (Persian digits, «م» / «پ.م» / «ق» / «خورشیدی» labels) */
  when: string
  /** a plain retelling of what the sources say; attributed views are named as such */
  summary: string
  sources: readonly [CitySource, ...CitySource[]]
  /** false shows «در حال بررسی»; a city ships verified finds only unless the editor says otherwise */
  verified: boolean
  /** this site's own pages about the same subject */
  links?: readonly { href: string; label: string }[]
}

/** What is not known: unexcavated ground, unsettled readings. Written from the sources, never guessed. */
export interface OpenQuestion {
  id: string
  title: string
  body: string
  sources: readonly [CitySource, ...CitySource[]]
}

export interface City {
  slug: string
  name: string
  /** romanised name, for search and the poster's file name */
  latin: string
  /** slug of the province page this city belongs to (/province/$slug) */
  province: string
  /** one sourced sentence under the title */
  lede: string
  facts: readonly { label: string; value: string; source: CitySource }[]
  coord: { lat: number; lon: number; source: CitySource }
  finds: readonly CityFind[]
  /** one line per layer for the share poster, each restating one find of that layer (its icon comes from the find) */
  posterLines: Partial<Record<CityPeriodId, { line: string; find: string }>>
  openQuestions: readonly OpenQuestion[]
  /** the skyline drawn at the top of the page */
  skyline: 'palms-caravanserai'
  /** `curated`: a hand-written city file (Borazjan); `generated`: built from the Wikidata dataset and this site's pages */
  origin?: 'curated' | 'generated'
  /** Wikidata item of the city, for generated cities */
  wikidata?: string
  /** generated cities: heritage sites beyond the per-layer cap, counted per layer (never dropped silently) */
  moreSites?: Partial<Record<CityPeriodId, number>>
}
