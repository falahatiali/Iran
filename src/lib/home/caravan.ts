/* The home page's own memory of the reader, in one localStorage key: the chosen path, the fire, the first stop, and
 * the day of the last visit. Pure transitions here; storage access goes through safeStorage. */
import { isPathId, type PathId } from './caravanPaths'
import { EMPTY_FIRE, parseFire, visit, type FireState, type FireView } from './fire'
import { READ_PCT } from '../progress/reading'
import { readJson, remove, writeJson, type KeyValue } from '../safeStorage'

export const CARAVAN_KEY = 'iiraan-caravan'

export interface CaravanState {
  v: 1
  path: PathId | null
  /** the local day the path was chosen */
  startedOn: string | null
  /** the first stop's question: answered (and how) */
  firstStop: { answeredOn: string; correct: boolean } | null
  fire: FireState
  /** the local day of the visit before this one (for «تازه از آخرین بازدید تو») */
  lastVisit: string | null
  /** stops opened from the home page (list pages are not in the reading log, so they are counted here) */
  opened: string[]
  /** how many stops of the path the reader had reached when they last stood at the camp (to notice a new arrival) */
  camp: number
}

export const EMPTY_CARAVAN: CaravanState = { v: 1, path: null, startedOn: null, firstStop: null, fire: EMPTY_FIRE, lastVisit: null, opened: [], camp: 0 }

export function parseCaravan(raw: unknown): CaravanState {
  const o = raw && typeof raw === 'object' ? (raw as Partial<CaravanState>) : null
  if (!o) return EMPTY_CARAVAN
  const day = (v: unknown) => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null)
  const fs = o.firstStop && typeof o.firstStop === 'object' && day(o.firstStop.answeredOn) ? { answeredOn: o.firstStop.answeredOn, correct: !!o.firstStop.correct } : null
  return { v: 1, path: isPathId(o.path) ? o.path : null, startedOn: day(o.startedOn), firstStop: fs, fire: parseFire(o.fire), lastVisit: day(o.lastVisit),
    opened: Array.isArray(o.opened) ? o.opened.filter((h): h is string => typeof h === 'string' && h.startsWith('/')).slice(0, 100) : [],
    camp: typeof o.camp === 'number' && o.camp > 0 && Number.isFinite(o.camp) ? Math.floor(o.camp) : 0 }
}

export const readCaravan = (s: KeyValue | null) => parseCaravan(readJson(s, CARAVAN_KEY))
export const writeCaravan = (s: KeyValue | null, c: CaravanState) => writeJson(s, CARAVAN_KEY, c)
export const clearCaravan = (s: KeyValue | null) => remove(s, CARAVAN_KEY)

/** a path chosen today (choosing again later only changes the path) */
export const choosePath = (c: CaravanState, path: PathId, today: string): CaravanState => ({ ...c, path, startedOn: c.startedOn ?? today })

/** the first stop finished: the question answered, and the fire lit for today */
export function finishFirstStop(c: CaravanState, correct: boolean, today: string): { state: CaravanState; fire: FireView } {
  const v = visit(c.fire, today)
  return { state: { ...c, firstStop: c.firstStop ?? { answeredOn: today, correct }, fire: v.state }, fire: v.view }
}

/** A returning visit to the home page: lights today (if not yet) and remembers the previous visit day. */
export function arrive(c: CaravanState, today: string): { state: CaravanState; fire: FireView; previousVisit: string | null } {
  const last = c.fire.days.at(-1) ?? null
  const v = visit(c.fire, today)
  const previousVisit = last === today ? c.lastVisit : last
  return { state: { ...c, fire: v.state, lastVisit: previousVisit }, fire: v.view, previousVisit }
}

/** a stop followed from the home page */
export const openStop = (c: CaravanState, href: string): CaravanState => (c.opened.includes(href) ? c : { ...c, opened: [...c.opened, href].slice(-100) })

/** Has the reader read this stop? The first stop is told on the home page. A page the reading log follows counts
 * once the reader got half-way down it (READ_PCT), so a stray tap earns no seal; a page the log does not follow
 * (a list, a map) counts once it was opened from the home page. */
export function stopSeen(c: CaravanState, seenPaths: Record<string, unknown>, href: string, index: number): boolean {
  if (index === 0 && c.firstStop) return true
  const logged = seenPaths[href]
  if (logged && typeof logged === 'object') return ((logged as { pct?: unknown }).pct as number) >= READ_PCT
  return c.opened.includes(href)
}

/** Standing at the camp with `reached` stops of the path behind: says whether the caravan has come to a new
 * caravanserai since the last time, and remembers where it now rests. */
export function settle(c: CaravanState, reached: number): { state: CaravanState; arrived: boolean } {
  const n = Math.max(0, Math.floor(reached))
  return n === c.camp ? { state: c, arrived: false } : { state: { ...c, camp: n }, arrived: n > c.camp }
}

/** someone the home page should greet as a returning traveller: the first stop done or a day of the fire lit
 * (a path picked and left half-way still gets the new-visitor page, where the choice is kept) */
export const hasJourney = (c: CaravanState) => !!c.firstStop || c.fire.days.length > 0
