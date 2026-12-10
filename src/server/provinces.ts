/** What this site already says about a province: dynasties that ruled from its cities, timeline events
 * set there, place pages, and the Dey 1404 memorial. Derived from the data modules; nothing is written here. */
import { dynasties } from '../data/dynasties'
import { places } from '../data/places'
import { citiesInProvince, cityPath } from '../data/cities'
import { PROVINCE_COUNTS, PROVINCE_SLUGS } from '../data/dey1404'
import { provinces, type ProvinceEntry } from '../data/provinces'
import { range } from '../lib/format'

export interface ProvinceLinks {
  dynasties: { slug: string; name: string; capital: string; range: string; accent: string }[]
  events: { year: number; title: string; description?: string; dynasty: string; dynastyName: string }[]
  places: { slug: string; name: string; lede: string }[]
  /** «زادگاه من» digs of cities in this province */
  cities: { href: string; name: string; lede: string; finds: number }[]
  dey: { count: number; href: string } | null
}
export interface ProvinceView { province: ProvinceEntry; links: ProvinceLinks; thin: boolean }

const EDGE = '[\\s،,.:؛()«»/\\-–—]'
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Whole-word match of any of `words` in `text` (Persian has no \\b). */
export function mentions(text: string, words: readonly string[]): boolean {
  return words.some((w) => new RegExp(`(^|${EDGE})${esc(w)}($|${EDGE})`).test(text))
}

/** Fewer links than this and the page is a contribution task in docs/ROADMAP.md. */
export const THIN_BELOW = 3

export function provinceLinks(p: ProvinceEntry): ProvinceLinks {
  const words = p.places
  const dyn = dynasties.filter((d) => mentions(d.capital, words))
  const events = dynasties.flatMap((d) => d.events
    .filter((e) => mentions(`${e.title} ${e.description ?? ''}`, words))
    .map((e) => ({ year: e.year, title: e.title, description: e.description, dynasty: d.slug, dynastyName: d.name })))
    .sort((a, b) => a.year - b.year)
  const pl = Object.values(places).filter((x) => mentions(`${x.name.fa} ${x.aliases.join(' ')}`, words) || mentions(x.lede.fa, [p.name]))
  const count = PROVINCE_COUNTS[p.name] ?? 0
  return {
    dynasties: dyn.map((d) => ({ slug: d.slug, name: d.name, capital: d.capital, range: range(d.start, d.end), accent: d.accent })),
    events,
    places: pl.map((x) => ({ slug: x.slug, name: x.name.fa, lede: x.lede.fa })),
    cities: citiesInProvince(p.slug).map((c) => ({ href: cityPath(c.slug), name: c.name, lede: c.lede, finds: c.finds.length })),
    dey: count > 0 ? { count, href: `/event/dey-1404/${PROVINCE_SLUGS[p.name]}` } : null,
  }
}

export function provinceView(p: ProvinceEntry): ProvinceView {
  const links = provinceLinks(p)
  return { province: p, links, thin: links.dynasties.length + links.events.length + links.places.length + links.cities.length < THIN_BELOW }
}

export const allProvinceViews = () => provinces.map(provinceView)
