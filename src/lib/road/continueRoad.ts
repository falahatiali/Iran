/** «ادامهٔ راه»: the three doors at the end of a page, built only from the site's own records.
 * Nothing here is written text: a door shows another page's first sentence, years or position in a journey. */
import { JOURNEYS } from '../../data/journeys'

/** The year an unfinished reign or dynasty is counted up to. */
const NOW = 2026

export interface Span { start: number; end: number | null }
export interface Door { href: string; title: string; years?: string; line?: string }

const ABBREVIATIONS = /(?:پ\.م|ق\.م|ه\.ق|ه\.ش|ح)$/

/** The first sentence of a description, without cutting inside an abbreviation such as «پ.م.». */
export function firstSentence(text: string, max = 150): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  for (const m of clean.matchAll(/[.؟!](?=\s|$)/g)) {
    const at = m.index ?? 0
    if (ABBREVIATIONS.test(clean.slice(0, at)) && at < clean.length - 1) continue
    return clip(clean.slice(0, at + 1), max)
  }
  return clip(clean, max)
}

function clip(s: string, max: number): string {
  if (s.length <= max) return s
  const cut = s.slice(0, max)
  return `${cut.slice(0, cut.lastIndexOf(' '))}…`
}

/** Years two spans share; 0 when they only touch, negative when apart. */
export function overlap(a: Span, b: Span): number {
  return Math.min(a.end ?? NOW, b.end ?? NOW) - Math.max(a.start, b.start)
}

/** Up to `limit` entries of another group whose span overlaps `self`, the longest overlap first. */
export function contemporaries<T extends Span & { id: string }>(self: Span & { id: string }, others: readonly T[], limit = 3): T[] {
  return others
    .filter((o) => o.id !== self.id)
    .map((o) => ({ o, years: overlap(self, o) }))
    .filter(({ years }) => years >= 0)
    .sort((a, b) => b.years - a.years || a.o.start - b.o.start)
    .slice(0, limit)
    .map(({ o }) => o)
}

export interface JourneyPlace { slug: string; title: string; step: number; of: number; nextPath: string | null }

/** Where a page sits inside one of the guided journeys, if it is a step of one. */
export function journeyPlace(path: string): JourneyPlace | null {
  for (const j of JOURNEYS) {
    const i = j.steps.indexOf(path)
    if (i >= 0) return { slug: j.slug, title: j.title, step: i + 1, of: j.steps.length, nextPath: j.steps[i + 1] ?? null }
  }
  return null
}
