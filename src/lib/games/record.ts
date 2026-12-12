/* What a reader's daily games look like when they travel between a browser and an account: the days of «چیستان تاریخ»
 * and of «آزمونک روز», each keyed by its Tehran day. Pure. */
import type { ChistanState, DayResult } from '../chistan/game'
import { fuller } from '../chistan/journey'
import type { QuizState } from '../retention/quiz'

export type QuizDay = QuizState['days'][string]
export interface GameRecord { chistan: Record<string, DayResult>; quiz: Record<string, QuizDay> }
export const EMPTY_RECORD: GameRecord = { chistan: {}, quiz: {} }

/** The most quiz days a browser keeps (the newest). */
export const QUIZ_KEEP = 60

/** Both sides' days in one record: the fuller game of each riddle day; a quiz day keeps the answer held first (`a`). */
export function mergeRecords(a: GameRecord, b: GameRecord): GameRecord {
  const chistan: GameRecord['chistan'] = {}
  for (const d of new Set([...Object.keys(a.chistan), ...Object.keys(b.chistan)])) chistan[d] = fuller(a.chistan[d], b.chistan[d])!
  return { chistan, quiz: { ...b.quiz, ...a.quiz } }
}

export const toChistanState = (days: GameRecord['chistan']): ChistanState => ({ v: 1, days })
export const toQuizState = (days: GameRecord['quiz']): QuizState =>
  ({ days: Object.fromEntries(Object.entries(days).sort(([x], [y]) => (x < y ? 1 : -1)).slice(0, QUIZ_KEEP)) })

/** A stable fingerprint of one day's play, to tell what the account has not seen yet. */
export const dayKey = (game: keyof GameRecord, day: string, r: DayResult | QuizDay) =>
  game === 'chistan' ? `c ${day} ${(r as DayResult).guesses.length} ${(r as DayResult).done ? 1 : 0}` : `q ${day}`
export function keysOf(r: GameRecord): Set<string> {
  return new Set([...Object.entries(r.chistan).map(([d, x]) => dayKey('chistan', d, x)), ...Object.entries(r.quiz).map(([d, x]) => dayKey('quiz', d, x))])
}
/** The days of `r` whose fingerprint is not in `seen`. */
export function unseen(r: GameRecord, seen: ReadonlySet<string>): GameRecord {
  return {
    chistan: Object.fromEntries(Object.entries(r.chistan).filter(([d, x]) => !seen.has(dayKey('chistan', d, x)))),
    quiz: Object.fromEntries(Object.entries(r.quiz).filter(([d, x]) => !seen.has(dayKey('quiz', d, x)))),
  }
}
export const sizeOf = (r: GameRecord) => Object.keys(r.chistan).length + Object.keys(r.quiz).length
