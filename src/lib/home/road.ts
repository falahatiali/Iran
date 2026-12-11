/* «راه شاهی»: the home page's road through time. Every dynasty of the site is a stop on it, in the order of time;
 * the great ones are full stations and the smaller ones are named between them. Pure functions here: which stops are
 * great, the one line a station says, and how far a reader has come (read from the reading log of this browser,
 * which the account keeps in step when the reader is signed in). */
import type { EraId } from '../../data/types'

/** the great stations of the road, by dynasty slug; every other dynasty is a smaller stop between two of them */
export const GREAT_STATIONS: readonly string[] = [
  'elam', 'medes', 'achaemenids', 'parthians', 'sasanians', 'samanids', 'buyids', 'seljuks', 'ilkhanids', 'timurids',
  'safavids', 'afsharids', 'zands', 'qajars', 'pahlavis',
]

/** where a first-time reader is sent: the station whose pages are the fullest */
export const FIRST_STATION = 'achaemenids'

export interface RoadLink { href: string; title: string }
export interface RoadStop {
  slug: string
  name: string
  start: number
  end: number | null
  era: EraId
  capital: string
  accent: string
  rulers: number
  great: boolean
  /** one sentence: the opening of the dynasty's own summary */
  line: string
  /** dossiers of this dynasty's rulers (a few are shown; all of them count as steps on the road) */
  kings: RoadLink[]
}
export interface RoadLeg { era: EraId; name: string; stops: RoadStop[] }

const ERA_ORDER: readonly EraId[] = ['ancient', 'classical', 'medieval', 'early-modern', 'modern']

/** The first sentence of a summary, kept whole: a station says one thing. A short summary is kept as it is. */
export function firstSentence(summary: string, max = 170): string {
  const s = summary.trim()
  if (s.length <= max) return s
  // a full stop that ends a sentence, not the dot of «پ.م.» or of a number
  const ends = [...s.matchAll(/[.؟!](?=\s|$)/g)].map((m) => m.index).filter((i) => !/(^|[\s(])(پ\.م|ه\.ق|ه\.ش|م|ق|ح)$/.test(s.slice(0, i)))
  const cut = ends.find((i) => i >= 40 && i < max) ?? ends[0]
  return cut === undefined ? s : s.slice(0, cut + 1)
}

/** the stops grouped by era, eras and stops in the order of time */
export function roadLegs(stops: readonly RoadStop[], eraNames: Record<string, string>): RoadLeg[] {
  return ERA_ORDER.map((era) => ({ era, name: eraNames[era] ?? era, stops: stops.filter((s) => s.era === era).sort((a, b) => a.start - b.start) }))
    .filter((l) => l.stops.length > 0)
}

export const stopHref = (slug: string) => `/dynasty/${slug}`

export interface RoadProgress {
  /** slugs of the stops the reader has been to (the dynasty's page or one of its rulers' dossiers) */
  seen: Set<string>
  /** great stations seen, and how many there are */
  done: number
  total: number
  /** the next great station not yet seen, in the order of time; null when all are seen */
  next: RoadStop | null
  /** nothing read yet */
  fresh: boolean
}

/** How far the reader has come: a stop counts once its page, or a dossier of one of its rulers, is in the reading
 * log. The next stop is the first great station after the furthest one seen, so the road never sends a reader back. */
export function roadProgress(stops: readonly RoadStop[], seenPaths: Record<string, unknown>): RoadProgress {
  const ordered = [...stops].sort((a, b) => a.start - b.start)
  const seen = new Set(ordered.filter((s) => stopHref(s.slug) in seenPaths || s.kings.some((k) => k.href in seenPaths)).map((s) => s.slug))
  const great = ordered.filter((s) => s.great)
  const furthest = great.reduce((at, s, i) => (seen.has(s.slug) ? i : at), -1)
  const next = great.slice(furthest + 1).find((s) => !seen.has(s.slug)) ?? great.find((s) => !seen.has(s.slug)) ?? null
  return { seen, done: great.filter((s) => seen.has(s.slug)).length, total: great.length, next, fresh: seen.size === 0 }
}
