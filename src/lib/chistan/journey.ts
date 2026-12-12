/* «چیستان تاریخ» beyond one day's play: what the guesses so far say about when the answer lived, the week at a
 * glance, the titles a reader's treasury earns, and the figures already unveiled. Pure: all of it is read from the
 * results the device already keeps and from the public list of rulers, never from the answer. */
import { dayNumber, fromDayNumber, isoDate, parseIso } from '../daily/calendar'
import { archiveDates, type ChistanState, type DayResult, type Feedback } from './game'

export interface Dated { id: string; name: string; start: number }

/** What the wrong guesses have ruled out. Every hint says whether the answer came to power before or after the guess,
 * so the answer lies after the latest «after» guess and before the earliest «before» guess. */
export interface TimeWindow {
  /** the answer began to rule after this guess */
  after: Dated | null
  /** … and before this one */
  before: Dated | null
  /** rulers still possible: inside the window and not yet guessed */
  left: number
  /** where the window starts and ends on a strip of all rulers in time order, 0 (oldest) to 1 (newest) */
  from: number
  to: number
  /** each guess on the same strip */
  marks: { id: string; at: number }[]
}

/** `list` must be in time order (as the server sends it). Guesses whose ruler is not in the list are skipped. */
export function timeWindow(guesses: readonly Feedback[], list: readonly Dated[]): TimeWindow {
  const index = new Map(list.map((g, i) => [g.id, i]))
  const last = Math.max(1, list.length - 1)
  let after: Dated | null = null, before: Dated | null = null, same: number | null = null
  const marks: TimeWindow['marks'] = []
  const guessed = new Set<string>()
  for (const f of guesses) {
    const i = index.get(f.id)
    if (i === undefined) continue
    const g = list[i]
    guessed.add(g.id)
    marks.push({ id: g.id, at: i / last })
    if (f.correct) continue
    if (f.direction === 'later' && (!after || g.start > after.start)) after = g
    else if (f.direction === 'earlier' && (!before || g.start < before.start)) before = g
    else if (f.direction === 'same') same = g.start
  }
  const inside = (g: Dated) => (same !== null ? g.start === same : (!after || g.start > after.start) && (!before || g.start < before.start))
  const open = list.filter(inside)
  const left = open.filter((g) => !guessed.has(g.id)).length
  const from = open.length ? index.get(open[0].id)! / last : 0
  const to = open.length ? index.get(open[open.length - 1].id)! / last : 1
  return { after, before, left, from, to, marks }
}

/** True when the guesses so far already rule this ruler out by time alone. */
export const outsideWindow = (w: Pick<TimeWindow, 'after' | 'before'>, g: Dated) =>
  (!!w.after && g.start <= w.after.start) || (!!w.before && g.start >= w.before.start)

export type DayMark = 'won' | 'lost' | 'open' | 'none'
export const markOf = (r: DayResult | undefined): DayMark => (r?.done ? (r.won ? 'won' : 'lost') : r?.guesses.length ? 'open' : 'none')

/** The seven days ending today, oldest first. Days before the first puzzle are left out. */
export function weekOf(s: ChistanState, today: string): { date: string; mark: DayMark; today: boolean }[] {
  const t = parseIso(today)
  if (!t) return []
  const playable = new Set(archiveDates(today))
  const out: { date: string; mark: DayMark; today: boolean }[] = []
  for (let i = 6; i >= 0; i--) {
    const date = isoDate(fromDayNumber(dayNumber(t) - i))
    if (playable.has(date)) out.push({ date, mark: markOf(s.days[date]), today: i === 0 })
  }
  return out
}

/** The titles a growing treasury of points earns, lowest first. */
export const LADDER = [
  { at: 0, title: 'نوآموز' },
  { at: 600, title: 'راوی' },
  { at: 2000, title: 'وقایع‌نگار' },
  { at: 5000, title: 'کتابدار' },
  { at: 10000, title: 'گنجور' },
  { at: 20000, title: 'استاد تاریخ' },
] as const

export interface Standing { title: string; step: number; next: { title: string; at: number } | null; /** 0..1 of the way to the next title */ progress: number }
export function standing(points: number): Standing {
  let step = 0
  for (let i = 0; i < LADDER.length; i++) if (points >= LADDER[i].at) step = i
  const cur = LADDER[step], next = LADDER[step + 1] ?? null
  return { title: cur.title, step, next: next && { title: next.title, at: next.at }, progress: next ? Math.min(1, Math.max(0, (points - cur.at) / (next.at - cur.at))) : 1 }
}

export interface Unveiled { id: string; name: string; date: string; guesses: number }
/** Every figure the reader has named, the newest first; a figure solved twice (a later cycle) is listed once, by its
 * best game. */
export function unveiled(s: ChistanState): Unveiled[] {
  const best = new Map<string, Unveiled>()
  for (const [date, r] of Object.entries(s.days).sort(([a], [b]) => (a < b ? 1 : -1))) {
    if (!r.won) continue
    const hit = r.guesses.find((g) => g.correct)
    if (!hit) continue
    const prev = best.get(hit.id)
    if (!prev || r.guesses.length < prev.guesses) best.set(hit.id, { id: hit.id, name: hit.name, date: prev?.date ?? date, guesses: r.guesses.length })
  }
  return [...best.values()].sort((a, b) => (a.date < b.date ? 1 : -1))
}

/** The newest earlier puzzle still unfinished, to offer once today's is over. */
export const nextUnplayed = (s: ChistanState, today: string, current: string) =>
  archiveDates(today).find((d) => d !== current && !s.days[d]?.done) ?? null

/** Of two records of the same day (this device's and the account's), the one to keep: a finished game over an
 * unfinished one, then the one with more guesses; a tie keeps the first. */
export const fuller = (a: DayResult | undefined, b: DayResult | undefined): DayResult | undefined => {
  if (!a || !b) return a ?? b
  if (a.done !== b.done) return a.done ? a : b
  return b.guesses.length > a.guesses.length ? b : a
}
export function mergeStates(a: ChistanState, b: ChistanState): ChistanState {
  const days: ChistanState['days'] = {}
  for (const d of new Set([...Object.keys(a.days), ...Object.keys(b.days)])) days[d] = fuller(a.days[d], b.days[d])!
  return { v: 1, days }
}
