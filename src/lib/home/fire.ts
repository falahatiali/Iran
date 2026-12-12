/* «آتش سفر»: the caravan's streak, kept as the set of local days the reader came. Pure.
 * The fire never goes out: after a gap the streak starts again from one and the flame is drawn dim for that day,
 * with a warm «welcome back», never a reproach. The view (FireView) is all a flame component needs, so the full
 * آتشدان (six stages, a reserve) can replace the drawing later without touching this state. */
import { addDays, daysBetween } from './localDay'

export interface FireState { v: 1; /** distinct local days, ascending, newest last (kept to MAX_DAYS) */ days: string[]; /** a day on which the reader came back after a gap */ dimmedOn?: string }
export const EMPTY_FIRE: FireState = { v: 1, days: [] }
const MAX_DAYS = 400

export type FireChange = 'first' | 'same' | 'grew' | 'rekindled'
export interface FireView {
  /** consecutive days ending today (0 before the first visit) */
  streak: number
  /** came back today after missing a day: draw the flame low */
  dimmed: boolean
  /** what this visit did, for a one-time animation */
  change: FireChange
}

export function parseFire(raw: unknown): FireState {
  const o = raw && typeof raw === 'object' ? (raw as Partial<FireState>) : null
  const days = Array.isArray(o?.days) ? [...new Set(o.days.filter((d): d is string => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)))].sort() : []
  return { v: 1, days: days.slice(-MAX_DAYS), ...(typeof o?.dimmedOn === 'string' ? { dimmedOn: o.dimmedOn } : {}) }
}

/** Two copies of the same fire (two devices): every day either one was lit, and the later dimmed day. */
export function mergeFire(a: FireState, b: FireState): FireState {
  const days = [...new Set([...a.days, ...b.days])].sort().slice(-MAX_DAYS)
  const dimmedOn = a.dimmedOn && b.dimmedOn ? (a.dimmedOn > b.dimmedOn ? a.dimmedOn : b.dimmedOn) : a.dimmedOn ?? b.dimmedOn
  return { v: 1, days, ...(dimmedOn ? { dimmedOn } : {}) }
}

/** consecutive days ending at `day` */
export function streakOn(days: readonly string[], day: string): number {
  const set = new Set(days)
  let n = 0
  while (set.has(addDays(day, -n))) n++
  return n
}

/** Records a visit on `today` and says what changed. A visit on a day already lit changes nothing. */
export function visit(state: FireState, today: string): { state: FireState; view: FireView } {
  const last = state.days.at(-1)
  if (last === today) return { state, view: { streak: streakOn(state.days, today), dimmed: state.dimmedOn === today, change: 'same' } }
  const gap = last ? daysBetween(last, today) : Number.NaN
  // a clock set back (gap < 0) is treated like a same-day visit: nothing is lost, nothing is gained
  if (gap < 0) return { state, view: { streak: streakOn(state.days, last!), dimmed: false, change: 'same' } }
  const days = [...state.days, today].slice(-MAX_DAYS)
  const rekindled = gap > 1
  const next: FireState = { v: 1, days, ...(rekindled ? { dimmedOn: today } : {}) }
  return { state: next, view: { streak: streakOn(days, today), dimmed: rekindled, change: !last ? 'first' : rekindled ? 'rekindled' : 'grew' } }
}

/** the view of a day without recording anything */
export function viewOn(state: FireState, today: string): FireView {
  const lit = state.days.includes(today)
  const at = lit ? today : addDays(today, -1)
  return { streak: streakOn(state.days, at), dimmed: state.dimmedOn === today, change: 'same' }
}

/** the streaks at which the flame grows a size (a slow, Fibonacci-like climb) */
export const FLAME_STEPS: readonly number[] = [1, 2, 3, 5, 8, 13]

/** 1–6, the flame's size: one step at 1, 2, 3, 5, 8 and 13 days */
export function flameStage(streak: number): number {
  let s = 0
  for (const t of FLAME_STEPS) if (streak >= t) s++
  return Math.max(1, s)
}

/** days still to come before the flame grows a size; 0 once it is at its largest */
export function daysToNextFlame(streak: number): number {
  const next = FLAME_STEPS.find((t) => t > streak)
  return next === undefined ? 0 : next - Math.max(0, streak)
}

export interface CampDay { day: string; lit: boolean; today: boolean }
/** the last `n` local days ending today, oldest first: which of them the reader came on */
export function lastDays(state: FireState, today: string, n = 7): CampDay[] {
  const set = new Set(state.days)
  return Array.from({ length: n }, (_, i) => { const day = addDays(today, i - n + 1); return { day, lit: set.has(day), today: day === today } })
}

/** a run of `n` consecutive days ending at `end` (the test panel, and tests) */
export const runEnding = (end: string, n: number): string[] => Array.from({ length: Math.max(0, n) }, (_, i) => addDays(end, i - n + 1))
