/* The home page's gateway: what the whole site holds, read from the site's own data when the page is built. The
 * types are shared by the server function (server/homeApi.ts) and the home components. */

export interface GatewayCounts {
  dynasties: number; rulers: number; events: number; dossiers: number; civilizations: number
  festivals: number; names: number; cities: number; stories: number; books: number; provinces: number
}
export interface GatewayDynasty { slug: string; name: string; start: number; end: number | null; accent: string; rulers: number }
export interface GatewayPhoto { src: string; alt: string; credit: string }
export interface GatewayDossier { slug: string; name: string; dynasty: string; reign: string; photo: GatewayPhoto }
export interface GatewayCard { href: string; title: string; sub: string; photo: GatewayPhoto | null }
export interface GatewayEvent { id: string; title: string; year: number; dynasty: string }
export interface GatewayLink { href: string; title: string }
export interface GatewayJourney { slug: string; title: string; pitch: string; steps: number; unit: string; accent: string }

export interface Gateway {
  counts: GatewayCounts
  dynasties: GatewayDynasty[]
  dossiers: GatewayDossier[]
  civilizations: GatewayCard[]
  festivals: GatewayCard[]
  events: GatewayEvent[]
  stories: GatewayLink[]
  books: GatewayLink[]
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

const COMMONS = 'https://upload.wikimedia.org/wikipedia/commons/'

/** a Wikimedia Commons image at a card's width (one of the sizes Commons keeps ready); local files pass through */
export function cardImage(src: string, width = 500): string {
  if (!src.startsWith(COMMONS)) return src
  const rest = src.slice(COMMONS.length)
  const thumb = /^thumb\/([0-9a-f]\/[0-9a-f]{2}\/[^/]+)\/\d+px-[^/]+$/.exec(rest)
  const path = thumb ? thumb[1] : /^[0-9a-f]\/[0-9a-f]{2}\/[^/]+$/.test(rest) ? rest : null
  if (!path) return src
  const file = path.split('/')[2]
  // Commons renders a thumbnail of an SVG or TIFF as PNG/JPEG under a changed name
  const name = /\.svg$/i.test(file) ? `${file}.png` : /\.tiff?$/i.test(file) ? `lossy-page1-${file}.jpg` : file
  return `${COMMONS}thumb/${path}/${width}px-${name}`
}
