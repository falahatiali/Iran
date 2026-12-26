/* The home page's own memory of the reader, in one localStorage key: the chosen path, the fire, the first stop, and
 * the day of the last visit. Pure transitions here; storage access goes through safeStorage. */
import { EMPTY_FIRE, mergeFire, parseFire, visit, type FireState, type FireView } from './fire'
import { isPathId, type PathId } from './pathIds'
import { READ_PCT } from '../progress/reading'
import { readJson, remove, writeJson, type KeyValue } from '../safeStorage'

export const CARAVAN_KEY = 'iiraan-caravan'

export interface CaravanState {
  v: 1
  path: PathId | null
  /** when the path was last chosen (ms since epoch; 0 if not known): between two devices the later choice stands */
  pathAt: number
  /** the local day the path was chosen */
  startedOn: string | null
  /** the first stop's question: answered (and how) */
  firstStop: { answeredOn: string; correct: boolean; /** the path it was told on (not known for older journeys) */ path?: PathId;
    /** the seal of the path's first page is earned by reading that page, like every other stop (journeys begun since seals are earned by reading; an older journey keeps the seal its answer gave) */ byReading?: true } | null
  fire: FireState
  /** the local day of the visit before this one (for «تازه از آخرین بازدید تو») */
  lastVisit: string | null
  /** stops opened from the home page (list pages are not in the reading log, so they are counted here) */
  opened: string[]
  /** how many stops of the path the reader had reached when they last stood at the camp (to notice a new arrival) */
  camp: number
  /** reading pages whose seal was earned by reading them: the end of the text reached, after a fair time on the page */
  sealed: string[]
}

/** Seals are earned by reading since this day. A page the reading log saw before it keeps the older rule (half-way
 * down the page), so no seal already earned is taken away. */
export const SEAL_SINCE = Date.UTC(2026, 11, 26, 19)

export const EMPTY_CARAVAN: CaravanState = { v: 1, path: null, pathAt: 0, startedOn: null, firstStop: null, fire: EMPTY_FIRE, lastVisit: null, opened: [], camp: 0, sealed: [] }

export function parseCaravan(raw: unknown): CaravanState {
  const o = raw && typeof raw === 'object' ? (raw as Partial<CaravanState>) : null
  if (!o) return EMPTY_CARAVAN
  const day = (v: unknown) => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null)
  const fs = o.firstStop && typeof o.firstStop === 'object' && day(o.firstStop.answeredOn) ? { answeredOn: o.firstStop.answeredOn, correct: !!o.firstStop.correct, ...(isPathId(o.firstStop.path) ? { path: o.firstStop.path } : {}), ...(o.firstStop.byReading === true ? { byReading: true as const } : {}) } : null
  const count = (v: unknown) => (typeof v === 'number' && v > 0 && Number.isFinite(v) ? Math.floor(v) : 0)
  return { v: 1, path: isPathId(o.path) ? o.path : null, pathAt: isPathId(o.path) ? count(o.pathAt) : 0, startedOn: day(o.startedOn), firstStop: fs, fire: parseFire(o.fire), lastVisit: day(o.lastVisit),
    opened: Array.isArray(o.opened) ? o.opened.filter((h): h is string => typeof h === 'string' && h.startsWith('/')).slice(0, 100) : [],
    camp: count(o.camp),
    sealed: Array.isArray(o.sealed) ? [...new Set(o.sealed.filter((h): h is string => typeof h === 'string' && h.startsWith('/')))].slice(-300) : [] }
}

export const readCaravan = (s: KeyValue | null) => parseCaravan(readJson(s, CARAVAN_KEY))
export const writeCaravan = (s: KeyValue | null, c: CaravanState) => writeJson(s, CARAVAN_KEY, c)
export const clearCaravan = (s: KeyValue | null) => remove(s, CARAVAN_KEY)

/** a path chosen today (choosing again later only changes the path) */
export const choosePath = (c: CaravanState, path: PathId, today: string, at: number = Date.now()): CaravanState => ({ ...c, path, pathAt: at, startedOn: c.startedOn ?? today })

/** the first stop finished: the question answered, and the fire lit for today */
export function finishFirstStop(c: CaravanState, correct: boolean, today: string): { state: CaravanState; fire: FireView } {
  const v = visit(c.fire, today)
  return { state: { ...c, firstStop: c.firstStop ?? { answeredOn: today, correct, ...(c.path ? { path: c.path } : {}), byReading: true }, fire: v.state }, fire: v.view }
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

/** a seal earned by reading the page */
export const seal = (c: CaravanState, href: string): CaravanState => (c.sealed.includes(href) ? c : { ...c, sealed: [...c.sealed, href].slice(-300) })

/** Has the reader read this stop? The story of the first stop is told on the home page, but its page is a stop like
 * the others (only a journey begun before seals were earned by reading keeps the seal its answer gave). A page the
 * reading log follows counts once its seal was earned by reading it (`sealed`); scrolling down it is not reading. A
 * page read before seals were kept (SEAL_SINCE) counts as it did then: half-way down (READ_PCT). A page the log does
 * not follow (a list, a map) counts once it was opened. */
export function stopSeen(c: CaravanState, seenPaths: Record<string, unknown>, href: string, index: number): boolean {
  if (index === 0 && c.firstStop && !c.firstStop.byReading && (!c.firstStop.path || c.firstStop.path === c.path)) return true
  if (c.sealed.includes(href)) return true
  const logged = seenPaths[href]
  if (logged && typeof logged === 'object') {
    const { pct, at } = logged as { pct?: unknown; at?: unknown }
    return (pct as number) >= READ_PCT && !((at as number) >= SEAL_SINCE)
  }
  return c.opened.includes(href)
}

/** Standing at the camp with `reached` stops of the path behind: says whether the caravan has come to a new
 * caravanserai since the last time, and remembers where it now rests. */
export function settle(c: CaravanState, reached: number): { state: CaravanState; arrived: boolean } {
  const n = Math.max(0, Math.floor(reached))
  return n === c.camp ? { state: c, arrived: false } : { state: { ...c, camp: n }, arrived: n > c.camp }
}

/** The same journey kept in two places (this browser and the account, or two devices): nothing either side has is
 * lost. Days of the fire and stops opened are joined; the earlier start and first stop stand; the path is the one
 * chosen later (this side's when neither knows when); the camp is the furthest reached on that path. */
export function mergeCaravan(mine: CaravanState, theirs: CaravanState): CaravanState {
  const first = <T,>(a: T | null, b: T | null, aFirst: boolean) => (a && b ? (aFirst ? a : b) : a ?? b)
  const mineLeads = !theirs.path || (!!mine.path && mine.pathAt >= theirs.pathAt)
  const lead = mineLeads ? mine : theirs
  const other = mineLeads ? theirs : mine
  return {
    v: 1,
    path: lead.path, pathAt: lead.pathAt,
    startedOn: first(mine.startedOn, theirs.startedOn, (mine.startedOn ?? '') <= (theirs.startedOn ?? '')),
    firstStop: first(mine.firstStop, theirs.firstStop, (mine.firstStop?.answeredOn ?? '') <= (theirs.firstStop?.answeredOn ?? '')),
    fire: mergeFire(mine.fire, theirs.fire),
    lastVisit: first(mine.lastVisit, theirs.lastVisit, (mine.lastVisit ?? '') >= (theirs.lastVisit ?? '')),
    opened: [...new Set([...other.opened, ...lead.opened])].slice(-100),
    camp: other.path === lead.path ? Math.max(lead.camp, other.camp) : lead.camp,
    sealed: [...new Set([...other.sealed, ...lead.sealed])].slice(-300),
  }
}

/** someone the home page should greet as a returning traveller: the first stop done or a day of the fire lit
 * (a path picked and left half-way still gets the new-visitor page, where the choice is kept) */
export const hasJourney = (c: CaravanState) => !!c.firstStop || c.fire.days.length > 0
