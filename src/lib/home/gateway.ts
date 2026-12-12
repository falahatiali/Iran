/* The home page's gateway: what the whole site holds, read from the site's own data when the page is built. The
 * types are shared by the server function (server/homeApi.ts) and the home components. */
import type { RoadStop } from './road'

export interface GatewayCounts {
  dynasties: number; rulers: number; events: number; dossiers: number; civilizations: number
  festivals: number; names: number; cities: number; stories: number; books: number; provinces: number
}
export interface GatewayEvent { id: string; title: string; year: number; dynasty: string }
export interface GatewayLink { href: string; title: string }
/** a ready book of the library for the home page's shelf; `cover` names its small cover under media/home/shelf */
export interface GatewayBook { href: string; title: string; author: string; cover: string }
export interface GatewayJourney { slug: string; title: string; pitch: string; steps: number; unit: string; accent: string }

export interface Gateway {
  counts: GatewayCounts
  /** every dynasty, in the order of time: the stops of «راه شاهی» */
  road: RoadStop[]
  civilizations: GatewayLink[]
  festivals: GatewayLink[]
  events: GatewayEvent[]
  stories: GatewayLink[]
  books: GatewayLink[]
  shelf: GatewayBook[]
  names: GatewayLink[]
  cities: GatewayLink[]
  journeys: GatewayJourney[]
}

/** a count in Persian digits with the Persian thousands separator: 1287 → «۱٬۲۸۷» */
export const count = (n: number) => n.toLocaleString('fa-IR')

/** `n` items spread evenly over a list (first and last included), keeping order */
export function spread<T>(items: readonly T[], n: number): T[] {
  if (items.length <= n) return [...items]
  if (n <= 1) return items.slice(0, n)
  return Array.from({ length: n }, (_, i) => items[Math.round((i * (items.length - 1)) / (n - 1))])
}

/** one item for the day: the same all day, a different one tomorrow */
export function pickForDay<T>(items: readonly T[], day: string, salt = 0): T | undefined {
  if (!items.length) return undefined
  let h = salt
  for (const ch of day) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return items[h % items.length]
}
