/* «چهار گوشهٔ من» on the server: a code turned into its towns, each read from the city data the site already holds
 * (the city index, and the dig that /city/<slug> shows). Only a few small fields leave this file; see lib/corners. */
import { cityIndex, loadCity } from '../cities/generated'
import { cornersOf, decodeCorners, pickFindings, placeOf, type Corner, type Place, type Town } from '../../lib/corners/model'

const places = new Map<number, Place>()
for (const e of cityIndex) {
  const p = placeOf([e.slug, e.name, e.latin, e.province, e.qid, e.lat, e.lon, e.pop, e.sites])
  if (p) places.set(p.id, p)
}

/** The towns a code holds, in slot order, or null when the code is not one this site made. */
export async function cornersFor(code: unknown): Promise<Corner[] | null> {
  const picks = decodeCorners(code, (id) => places.has(id))
  if (!picks) return null
  const towns = new Map<number, Town>()
  for (const id of new Set(picks)) {
    if (id === null) continue
    const place = places.get(id)!
    const city = await loadCity(place.slug)
    towns.set(id, { ...place, ...pickFindings(city?.finds ?? []) })
  }
  return cornersOf(picks, towns)
}
