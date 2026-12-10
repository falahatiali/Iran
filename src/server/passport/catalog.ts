/* The passport's catalog, built from the site's content data: every dynasty in time order under its era, and every
 * ruler with a dossier. Server-only, so the dynasty data never reaches the browser through this module. */
import { dynasties } from '../../data/dynasties'
import type { EraId } from '../../data/types'
import { eraNames } from '../../lib/format'
import type { PassportCatalog } from '../../lib/passport/catalog'
import { inCatalog } from '../../lib/passport/catalog'
import type { StampId } from '../../lib/passport/stamps'

const ERA_ORDER = Object.keys(eraNames) as EraId[]

function build(): PassportCatalog {
  const byTime = [...dynasties].sort((a, b) => a.start - b.start)
  return {
    eras: ERA_ORDER.map((id) => ({
      id,
      name: eraNames[id],
      dynasties: byTime.filter((d) => d.era === id).map((d) => ({ slug: d.slug, name: d.name, era: d.era, start: d.start, end: d.end, accent: d.accent })),
    })).filter((e) => e.dynasties.length > 0),
    figures: Object.fromEntries(byTime.flatMap((d) => d.rulers.map((r) => [r.id, r.name] as const))),
  }
}

let cached: PassportCatalog | null = null
export const passportCatalog = (): PassportCatalog => (cached ??= build())

/** whether a stamp names a dynasty, ruler or daily feature the site has */
export const isKnownStamp = (id: StampId) => inCatalog(passportCatalog(), id)
