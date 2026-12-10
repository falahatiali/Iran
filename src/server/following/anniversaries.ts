/* Every exact day the site's data holds for each followable entry. Nothing is written here: the days come from
 *  - the dossiers' dated entries («امروز در تاریخ ایران», src/server/daily/onThisDay.ts), on the page that tells them;
 *  - the Wikidata notables (src/data/notables): births and deaths of a featured ruler, by the Wikidata item its
 *    dossier's Wikipedia article is linked to (src/data/following), never by name.
 * Both keep exact days only, uncertain or conflicting dates having been left out where they are built. A dynasty
 * brings its rulers' days, a place the days of the rulers its page names, and a province the dated entries that name
 * one of its cities (the same whole-word rule as the province page). Server only; built once, on first use. */
import { dynasties } from '../../data/dynasties'
import { places } from '../../data/places'
import { provinces } from '../../data/provinces'
import { RULER_WIKIDATA } from '../../data/following'
import { articleUrl, notables, wikidataUrl, type Notable } from '../../data/notables'
import { GREGORIAN_MONTHS_FA } from '../../lib/daily/calendar'
import { fa } from '../../lib/format'
import type { DayEntry } from '../../lib/daily/types'
import { followKey, type FollowKey } from '../../lib/following/keys'
import type { Anniversary } from '../../lib/following/types'
import { exactDayEntries } from '../daily/onThisDay'
import { mentions } from '../provinces'
import { featuredKings } from '../../data/featured'
import { figureBySlug } from '../accounts/catalog'

const pagePath = (href: string) => href.split('#')[0]

export function fromDayEntry(e: DayEntry): Anniversary {
  return { id: `d:${e.id}`, y: e.y, m: e.m, d: e.d, when: e.when, title: e.title, href: e.href, page: e.page, sources: e.sources }
}

const gregorianText = (y: number, m: number, d: number) => `${fa(d)} ${GREGORIAN_MONTHS_FA[m - 1]} ${y < 0 ? `${fa(-y)} پ.م` : fa(y)}`

/** a ruler's birth or death from Wikidata, under the ruler's own name and page */
export function fromNotable(n: Notable, ruler: { slug: string; name: string }): Anniversary {
  return {
    id: `wd:${n.q}:${n.kind}`, y: n.y, m: n.m, d: n.d,
    when: gregorianText(n.y, n.m, n.d),
    title: `${n.kind === 'birth' ? 'زادروز' : 'درگذشت'} ${ruler.name}`,
    href: `/king/${ruler.slug}`, page: ruler.name,
    sources: [{ title: 'ویکی‌داده', url: wikidataUrl(n) }, { title: `ویکی‌پدیای فارسی: ${n.article}`, url: articleUrl(n) }],
  }
}

const byDate = (a: Anniversary, b: Anniversary) => a.m - b.m || a.d - b.d || a.y - b.y || a.id.localeCompare(b.id)
const union = (lists: Anniversary[][]): Anniversary[] => [...new Map(lists.flat().map((a) => [a.id, a])).values()].sort(byDate)

export interface AnniversaryIndex {
  /** the days of one entry, in calendar order; [] for an unknown key */
  of(key: FollowKey): Anniversary[]
  /** the event pages that have days, by slug, with their names */
  events: Map<string, string>
  /** every distinct day of every entry, in calendar order */
  all: Anniversary[]
}

export function buildIndex(entries: DayEntry[] = exactDayEntries(), people: Notable[] = notables, wikidata: Readonly<Record<string, string>> = RULER_WIKIDATA): AnniversaryIndex {
  const map = new Map<FollowKey, Anniversary[]>()
  const add = (key: FollowKey, a: Anniversary) => { const l = map.get(key); if (l) l.push(a); else map.set(key, [a]) }
  const events = new Map<string, string>()

  for (const e of entries) {
    const [, kind, slug] = /^\/(king|event)\/([^/]+)$/.exec(pagePath(e.href)) ?? []
    if (!kind) continue
    add(followKey(kind as 'king' | 'event', slug), fromDayEntry(e))
    if (kind === 'event') events.set(slug, e.page)
  }

  const rulerOf = new Map(Object.entries(wikidata).map(([slug, q]) => [q, slug]))
  for (const n of people) {
    const slug = n.kind === 'event' ? undefined : rulerOf.get(n.q)
    const fig = slug ? figureBySlug(slug) : undefined
    if (!slug || !fig) continue
    // the name the dossier's own days carry, so a ruler is named one way on the page and in the calendar
    const name = Object.values(featuredKings).find((k) => k.slug === slug)?.name.fa ?? fig.name
    const key = followKey('king', slug)
    // the dossier already tells that day, with its own sources
    if ((map.get(key) ?? []).some((a) => a.y === n.y && a.m === n.m && a.d === n.d)) continue
    add(key, fromNotable(n, { slug, name }))
  }

  const king = (slug: string) => map.get(followKey('king', slug)) ?? []
  for (const d of dynasties) map.set(followKey('dynasty', d.slug), union(d.rulers.map((r) => king(r.id))))
  for (const p of Object.values(places)) map.set(followKey('place', p.slug), union(p.kings.map(king)))
  for (const p of provinces) {
    map.set(followKey('province', p.slug), union([entries.filter((e) => mentions(`${e.title} ${e.body ?? ''}`, p.places)).map(fromDayEntry)]))
  }
  for (const [k, l] of map) map.set(k, union([l]))

  return { of: (key) => map.get(key) ?? [], events, all: union([...map.values()]) }
}

let shared: AnniversaryIndex | null = null
export const anniversaryIndex = (): AnniversaryIndex => (shared ??= buildIndex())
