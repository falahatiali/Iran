/** The slim city index (public/data/cities-index.json), fetched once in the browser the first time something needs it. */
import type { CityIndexRow } from './search'

let indexPromise: Promise<CityIndexRow[]> | null = null

export function loadCityIndex(): Promise<CityIndexRow[]> {
  indexPromise ??= fetch('/data/cities-index.json').then((r) => {
    if (!r.ok) throw new Error(`cities index ${r.status}`)
    return r.json() as Promise<{ cities: CityIndexRow[] }>
  }).then((d) => d.cities, (e) => { indexPromise = null; throw e })
  return indexPromise
}
