/* The caravan beside the reader on every page, not only on the home page: what to say on the page they are on.
 * Pure. A stop of the reader's own path gets the strip under the header («منزل ۳ از ۹») and an arrival at its end;
 * any other reading page points back to the next stop; a page that is a stop of some path invites a reader who has
 * no path yet to set out from there. */
import { arrive, hasJourney, openStop, seal, stopSeen, type CaravanState } from './caravan'
import { PATH_IDS, PATHS, type CaravanPath, type Stop } from './caravanPaths'
import { readableKind } from '../progress/reading'

export type Companion =
  | { kind: 'none' }
  /** no path yet, and this page is a stop of one */
  | { kind: 'invite'; path: CaravanPath; index: number }
  /** a stop of the reader's own path */
  | { kind: 'stop'; path: CaravanPath; index: number; reached: boolean; done: number; /** stop by stop: its seal earned? */ seen: readonly boolean[]; next: NextStop | null }
  /** another reading page: the road is waiting */
  | { kind: 'aside'; path: CaravanPath; done: number; next: NextStop }

/** where the road goes from here: a stop left half-read comes before a new one (`resume` is how far it was read, 0–1) */
export type NextStop = Stop & { index: number; resume?: number }

/** a page counts as begun once the reader got this far down it */
const BEGUN = 0.08

const clean = (pathname: string) => pathname.replace(/\/+$/, '') || '/'

export function companionOf(c: CaravanState, seenPaths: Record<string, unknown>, pathname: string): Companion {
  const here = clean(pathname)
  if (!c.path) {
    for (const id of PATH_IDS) {
      const index = PATHS[id].stops.findIndex((s) => s.href === here)
      if (index >= 0) return { kind: 'invite', path: PATHS[id], index }
    }
    return { kind: 'none' }
  }
  const path = PATHS[c.path]
  const seen = path.stops.map((s, i) => stopSeen(c, seenPaths, s.href, i))
  const done = seen.filter(Boolean).length
  const index = path.stops.findIndex((s) => s.href === here)
  // the next stop: one begun and left (the latest such) comes first; else the first one not yet seen after this
  // page; else the first not yet seen at all
  const log = (i: number) => { const e = seenPaths[path.stops[i].href] as { pct?: number; at?: number } | undefined; return e && typeof e === 'object' ? e : null }
  let half = -1
  seen.forEach((on, i) => { if (!on && i !== index && (log(i)?.pct ?? 0) >= BEGUN && (half < 0 || (log(i)?.at ?? 0) > (log(half)?.at ?? 0))) half = i })
  const after = seen.findIndex((on, i) => !on && i > index)
  const n = half >= 0 ? half : after >= 0 ? after : seen.findIndex((on, i) => !on && i !== index)
  const next: NextStop | null = n >= 0 ? { ...path.stops[n], index: n, ...(n === half ? { resume: Math.min(1, log(n)!.pct!) } : {}) } : null
  if (index >= 0) return { kind: 'stop', path, index, reached: seen[index], done, seen, next }
  if (next && readableKind(here)) return { kind: 'aside', path, done, next }
  return { kind: 'none' }
}

/** Is someone travelling with the caravan (a path chosen, or a journey begun on the home page)? */
export const travelling = (c: CaravanState) => !!c.path || hasJourney(c)

/** A page read by a traveller: today's fire is lit wherever they read (not only on the home page), and a stop the
 * reading log does not follow (a list, a map) counts as opened. Nothing changes for a reader without a caravan. */
export function readHere(c: CaravanState, pathname: string, today: string): CaravanState {
  if (!travelling(c)) return c
  const here = clean(pathname)
  let next = c.fire.days.at(-1) === today ? c : arrive(c, today).state
  if (c.path && !readableKind(here) && PATHS[c.path].stops.some((s) => s.href === here)) next = openStop(next, here)
  return next
}

/** Seals earned before seals were kept (a page read half-way down, by the older rule) are written down once, so a
 * later visit to the page, which renews its entry in the reading log, does not take the seal away. */
export function adoptSeals(c: CaravanState, seenPaths: Record<string, unknown>): CaravanState {
  let next = c
  for (const id of PATH_IDS) PATHS[id].stops.forEach((s) => {
    if (readableKind(s.href) && !next.sealed.includes(s.href) && stopSeen({ ...next, firstStop: null }, seenPaths, s.href, 1)) next = seal(next, s.href)
  })
  return next
}

/** How long a page of `words` words must be open before its seal can be earned: a quarter of an unhurried reading
 * (220 words a minute), never under 20 seconds and never over two minutes. Scrolling to the end is not reading. */
export function sealTime(words: number): number {
  const full = (Math.max(0, words) / 220) * 60_000
  return Math.round(Math.min(120_000, Math.max(20_000, full / 4)))
}
