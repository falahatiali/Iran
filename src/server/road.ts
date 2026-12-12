/** Builds «ادامهٔ راه» for ruler and dynasty pages from records the site already holds. Server only. */
import { buildJourneys } from './journeys'
import type { DynastyRow, RulerRow } from './db/repositories'
import { range } from '../lib/format'
import { contemporaries, firstSentence, journeyPlace, type Door } from '../lib/road/continueRoad'

export interface JourneyDoor { href: string; title: string; step: number; of: number; next: Door | null }
export interface Road {
  /** what came after */
  next: Door | null
  /** who and what stood beside it in time */
  together: Door[]
  /** the guided journey this page belongs to, if any */
  journey: JourneyDoor | null
}

let stepTitles: Map<string, string> | null = null
function titleOfStep(path: string): string | null {
  stepTitles ??= new Map(buildJourneys().flatMap((j) => j.steps.map((s) => [s.path, s.title] as const)))
  return stepTitles.get(path) ?? null
}

const dynastyDoor = (d: DynastyRow, line?: string): Door => ({ href: `/dynasty/${d.slug}`, title: d.name, years: range(d.start, d.end), line: line ?? firstSentence(d.summary) })
const rulerDoor = (r: RulerRow, line?: string): Door => ({ href: `/king/${r.id}`, title: r.name, years: range(r.start, r.end), line: line ?? firstSentence(r.description) })

export function rulerRoad(ruler: RulerRow, successor: RulerRow | null, nextDynasty: DynastyRow | null, allRulers: RulerRow[], dynastyName: (slug: string) => string): Road {
  const others = allRulers.filter((r) => r.dynastySlug !== ruler.dynastySlug)
  const place = journeyPlace(`/king/${ruler.id}`)
  const nextTitle = place?.nextPath ? titleOfStep(place.nextPath) : null
  return {
    next: successor ? rulerDoor(successor) : nextDynasty ? dynastyDoor(nextDynasty) : null,
    together: contemporaries(ruler, others).map((r) => rulerDoor(r, dynastyName(r.dynastySlug))),
    journey: place && { href: '/journeys', title: place.title, step: place.step, of: place.of, next: place.nextPath && nextTitle ? { href: place.nextPath, title: nextTitle } : null },
  }
}

export function dynastyRoad(dynasty: DynastyRow, next: DynastyRow | null, all: DynastyRow[]): Road {
  const withId = all.map((d) => ({ ...d, id: d.slug }))
  return {
    next: next ? dynastyDoor(next) : null,
    together: contemporaries({ id: dynasty.slug, start: dynasty.start, end: dynasty.end }, withId).map((d) => dynastyDoor(d, d.capital ? `پایتخت: ${d.capital}` : undefined)),
    journey: null,
  }
}
