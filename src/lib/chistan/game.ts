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
  /** the hidden figure's own voice, framing the clue: editorial, never a claim of fact */
  lead?: string
  text: string
  sources: ClueSource[]
}
export interface Puzzle { date: string; number: number; clues: Clue[] }

/** Stands in a clue for a word of the answer's name; the page draws it as a blacked-out bar. */
export const HIDDEN = '▒▒▒'

export type Direction = 'earlier' | 'later' | 'same'
/** How a guess relates to the answer: `direction` says whether the answer reigned earlier or later than the guess;
 * `gap` is how many years apart the two reigns began (absent in games saved before it existed). */
export interface Feedback { id: string; name: string; correct: boolean; sameDynasty: boolean; direction: Direction; gap?: number }
/** A picture from the answer's own dossier, with the licence the dossier already records. */
export interface RevealPhoto { src: string; page: string; author: string; license: string; licenseUrl?: string; caption: string }
/** The answer, sent only once the game is over: who it was, where to read on (the figure's dossier and the dynasty's
 * page) and the line the site's own ruler list says about them. */
export interface Reveal { id: string; name: string; reign: string; dynasty: string; href: string; dynastyHref?: string; about?: string; photo?: RevealPhoto }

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

/** Every guess is a candle; a wrong one blows one out. */
export const candlesLeft = (r: DayResult | undefined) => MAX_GUESSES - (r?.guesses.filter((g) => !g.correct).length ?? 0)

export type Warmth = 'exact' | 'hot' | 'warm' | 'cool' | 'cold'
/** How close in time a guess came: by the years between the two reigns' beginnings. */
export function warmth(f: Feedback): Warmth | null {
  if (f.correct) return 'exact'
  if (f.gap === undefined) return null
  return f.gap <= 60 ? 'hot' : f.gap <= 200 ? 'warm' : f.gap <= 600 ? 'cool' : 'cold'
}

const FA = '۰۱۲۳۴۵۶۷۸۹'
const faN = (v: number | string) => String(v).replace(/\d/g, (x) => FA[+x])

export const squareOf = (f: Feedback) => (f.correct ? '🟩' : f.sameDynasty ? '🟨' : '🟥') + (f.correct ? '' : f.direction === 'later' ? '⬆️' : f.direction === 'earlier' ? '⬇️' : '↔️')

/** Points for a finished game: fewer guesses earn more, and a run of daily wins multiplies them (up to ×2). */
export interface Score { base: number; multiplier: number; total: number }
export function scoreOf(r: DayResult | undefined, streak: number): Score {
  if (!r?.won) return { base: 0, multiplier: 1, total: 0 }
  const base = (MAX_GUESSES - r.guesses.length + 1) * 100
  const multiplier = streakMultiplier(streak)
  return { base, multiplier, total: Math.round(base * multiplier) }
}
/** ×1 for a first win, +0.1 for every further day in the run, at most ×2. */
export const streakMultiplier = (streak: number) => Math.round((1 + 0.1 * Math.min(10, Math.max(0, streak - 1))) * 10) / 10
/** What the next correct guess would be worth now. */
export const potentialScore = (r: DayResult | undefined, streak: number) =>
  r?.done ? 0 : Math.round((MAX_GUESSES - (r?.guesses.length ?? 0)) * 100 * streakMultiplier(streak + 1))

/** A title for a win, by how many guesses it took. */
export const RANKS = ['پیشگوی دربار', 'دبیر دیوان', 'تاریخ‌نگار', 'رهنورد تاریخ', 'جویندهٔ سمج', 'رستگار در دم آخر'] as const
export const rankOf = (r: DayResult | undefined) => (r?.won ? RANKS[r.guesses.length - 1] : null)

/** The spoiler-free result to paste in a chat: number, score, one square per guess, the candles left, the run. */
export function shareText(date: string, r: DayResult, url: string, streak = 0): string {
  return [...shareLines(date, r, streak), url].join('\n')
}

/** The spoiler-free result without the link, for share sheets that carry the link separately (Telegram's). */
export function shareLines(date: string, r: DayResult, streak = 0): string[] {
  const score = r.won ? `${faN(r.guesses.length)}/${faN(MAX_GUESSES)}` : `X/${faN(MAX_GUESSES)}`
  const pts = r.won ? ` · ⭐ ${faN(scoreOf(r, streak).total)}` : ''
  const left = candlesLeft(r)
  const candles = '🕯️'.repeat(left) + '💨'.repeat(MAX_GUESSES - left)
  const run = r.won && streak > 1 ? ` · 🔥${faN(streak)}` : ''
  return [`چیستان تاریخ #${faN(puzzleNumber(date))} · ${score}${pts}`, ...r.guesses.map(squareOf), `${candles}${run}`]
}

export interface Stats { played: number; won: number; streak: number; best: number; dist: number[]; points: number }

/** The calendar day before an ISO date. */
export const dayBefore = (date: string) => isoDate(fromDayNumber(dayNumber(parseIso(date)!) - 1))

/** The run of consecutive won puzzles that ends on `date` (0 if that day was not won). */
export function runOn(s: ChistanState, date: string): number {
  const won = (d: string) => s.days[d]?.won === true
  let n = 0, cur = parseIso(date) ? dayNumber(parseIso(date)!) : Number.NaN
  while (Number.isFinite(cur) && won(isoDate(fromDayNumber(cur)))) { n++; cur-- }
  return n
}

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
  const points = done.reduce((sum, [d, r]) => sum + scoreOf(r, runOn(s, d)).total, 0)
  return { played: done.length, won: wonDays.size, streak, best, dist, points }
}
