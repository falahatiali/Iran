/* «چیستان تاریخ»: the rules of the daily guessing game, apart from any UI or storage.
 * One figure a day; each wrong guess opens the next clue; six guesses. The server knows the answer and judges guesses. */
import { dayNumber, fromDayNumber, isoDate, parseIso } from '../daily/calendar'

export const MAX_GUESSES = 6
/** Puzzle no. 1 */
export const FIRST_DAY = '2026-12-04'

export interface ClueSource { title: string; url?: string }
export interface Clue {
  kind: 'event' | 'century' | 'dynasty' | 'reign' | 'letter'
  /** a short heading, e.g. the event's date as the dossier writes it */
  label: string
  text: string
  sources: ClueSource[]
}
export interface Puzzle { date: string; number: number; clues: Clue[] }

export type Direction = 'earlier' | 'later' | 'same'
/** How a guess relates to the answer: `direction` says whether the answer reigned earlier or later than the guess. */
export interface Feedback { id: string; name: string; correct: boolean; sameDynasty: boolean; direction: Direction }
export interface Reveal { id: string; name: string; reign: string; dynasty: string; href: string }

/** One day's play as stored on the device. */
export interface DayResult { guesses: Feedback[]; done: boolean; won: boolean }
export interface ChistanState { v: 1; days: Record<string, DayResult> }
export const EMPTY_STATE: ChistanState = { v: 1, days: {} }

export const puzzleNumber = (date: string) => {
  const d = parseIso(date), f = parseIso(FIRST_DAY)!
  return d ? dayNumber(d) - dayNumber(f) + 1 : 0
}
export const dateOfNumber = (n: number) => isoDate(fromDayNumber(dayNumber(parseIso(FIRST_DAY)!) + n - 1))

/** Dates that can be played: from puzzle 1 to today (inclusive), newest first. */
export function archiveDates(today: string): string[] {
  const n = puzzleNumber(today)
  return Array.from({ length: Math.max(0, n) }, (_, i) => dateOfNumber(n - i))
}

/** How many clues to show: one at the start, one more after each wrong guess, all when the game is over. */
export const visibleClues = (r: DayResult | undefined, total: number) =>
  r?.done ? total : Math.min(total, 1 + (r?.guesses.length ?? 0))

/** The result after one more guess. */
export function applyGuess(r: DayResult | undefined, f: Feedback): DayResult {
  const prev = r ?? { guesses: [], done: false, won: false }
  if (prev.done || prev.guesses.some((g) => g.id === f.id)) return prev
  const guesses = [...prev.guesses, f]
  return { guesses, won: f.correct, done: f.correct || guesses.length >= MAX_GUESSES }
}

const FA = '۰۱۲۳۴۵۶۷۸۹'
const faN = (v: number | string) => String(v).replace(/\d/g, (x) => FA[+x])

export const squareOf = (f: Feedback) => (f.correct ? '🟩' : f.sameDynasty ? '🟨' : '🟥') + (f.correct ? '' : f.direction === 'later' ? '⬆️' : f.direction === 'earlier' ? '⬇️' : '↔️')

/** The spoiler-free result to paste in a chat. */
export function shareText(date: string, r: DayResult, url: string): string {
  const score = r.won ? `${faN(r.guesses.length)}/${faN(MAX_GUESSES)}` : `X/${faN(MAX_GUESSES)}`
  return [`چیستان تاریخ #${faN(puzzleNumber(date))} · ${score}`, ...r.guesses.map(squareOf), url].join('\n')
}

export interface Stats { played: number; won: number; streak: number; best: number; dist: number[] }

/** Wordle-style statistics over the days played; a streak is consecutive daily puzzles won, ending today or yesterday. */
export function stats(s: ChistanState, today: string): Stats {
  const done = Object.entries(s.days).filter(([, r]) => r.done)
  const dist = Array.from({ length: MAX_GUESSES }, () => 0)
  for (const [, r] of done) if (r.won) dist[r.guesses.length - 1]++
  const wonDays = new Set(done.filter(([, r]) => r.won).map(([d]) => dayNumber(parseIso(d)!)))
  let best = 0, run = 0, prev = Number.NaN
  for (const n of [...wonDays].sort((a, b) => a - b)) { run = n === prev + 1 ? run + 1 : 1; best = Math.max(best, run); prev = n }
  const t = dayNumber(parseIso(today)!)
  let streak = 0
  let cur = wonDays.has(t) ? t : wonDays.has(t - 1) ? t - 1 : Number.NaN
  while (wonDays.has(cur)) { streak++; cur-- }
  return { played: done.length, won: wonDays.size, streak, best, dist }
}
