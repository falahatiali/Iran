/** Every internal path an entry or a tool may link to: the test helper that keeps the doors honest. */
import { dynasties } from '../dynasties'
import { HERITAGE } from '../heritage'
import { WOMEN } from '../women'
import { WORDS } from '../words'
import { INSCRIPTIONS } from '../inscriptions'
import { places } from '../places'
import { kingPaths } from '../../lib/publicPaths'
import { DOORS } from './index'

export function knownPaths(): Set<string> {
  return new Set([
    '/archives', '/cylinder', '/everyday', '/festivals', '/library', '/shahnameh', '/provinces', '/roads', '/coins', '/words', '/women', '/heritage', '/inscriptions', '/atlas', '/timeline', '/explore',
    '/calendar', '/today', '/event/mashruteh', '/event/28-mordad', '/event/jashn-2500', '/event/dey-1404', '/battle/carrhae', '/passport', '/nuqal', '/compass', '/versus', '/contemporaries', '/medals', '/cuneiform', '/civilizations', '/houses',
    ...dynasties.map((x) => `/dynasty/${x.slug}`),
    ...kingPaths(),
    ...Object.keys(places).map((s) => `/place/${s}`),
    ...HERITAGE.map((h) => `/heritage/${h.slug}`),
    ...WOMEN.map((w) => `/women/${w.slug}`),
    ...WORDS.map((w) => `/words/${w.slug}`),
    ...INSCRIPTIONS.map((i) => `/inscriptions/${i.slug}`),
    ...DOORS.flatMap((d) => [d.path, ...d.entries.map((e) => `${d.path}/${e.slug}`)]),
  ])
}
