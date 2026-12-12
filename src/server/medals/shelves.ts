/* What a medal counts, built from the site's own dynasty data: each dynasty and the ids of its rulers.
 * Server-only, so the dynasty data stays out of the browser's bundle (the browser gets the small result). */
import { dynasties } from '../../data/dynasties'
import type { Shelf } from '../../lib/medals/rules'

let cached: Shelf[] | null = null

/** every dynasty in time order with its rulers' ids */
export const medalShelves = (): Shelf[] =>
  (cached ??= [...dynasties].sort((a, b) => a.start - b.start).map((d) => ({ dynasty: d.slug, rulers: d.rulers.map((r) => r.id) })))
