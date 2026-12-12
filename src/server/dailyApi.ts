/* Server functions for the daily features. The client asks with its own Tehran date; the answer depends only on
 * that date, so every reader sees the same page for the same day. */
import { createServerFn } from '@tanstack/react-start'
import { onThisDay } from './daily/onThisDay'
import type { OnThisDay } from '../lib/daily/types'
import { buildPuzzle, choiceQuiz, FIGURES, guessable, judge, reveal, type ChoiceQuiz } from './daily/chistan'
import { FIRST_DAY, type Feedback, type Reveal } from '../lib/chistan/game'
import { isoDate, parseIso, tehranToday } from '../lib/daily/calendar'

const int = (v: unknown, lo: number, hi: number) => {
  const n = Number(v)
  return Number.isInteger(n) && n >= lo && n <= hi ? n : null
}

export const getOnThisDay = createServerFn({ method: 'GET' })
  .validator((d: { m: number; d: number }) => {
    const o = (d && typeof d === 'object' ? d : {}) as { m?: unknown; d?: unknown }
    return { m: int(o.m, 1, 12) ?? 1, d: int(o.d, 1, 31) ?? 1 }
  })
  .handler(async ({ data }): Promise<OnThisDay> => onThisDay(data.m, data.d))

/* «چیستان تاریخ»: the puzzle for a date (never a future one), the judging of one guess, and the answer. */
const playable = (v: unknown): string | null => {
  const s = typeof v === 'string' ? v : ''
  const d = parseIso(s)
  if (!d) return null
  const today = isoDate(tehranToday())
  return s >= FIRST_DAY && s <= today ? s : null
}
const dateInput = (d: unknown) => ({ date: playable((d as { date?: unknown } | null)?.date) })

export const getChistan = createServerFn({ method: 'GET' })
  .validator(dateInput)
  .handler(async ({ data }) => (data.date ? { puzzle: buildPuzzle(data.date), guessable: guessable(), pool: FIGURES.length } : null))

export const judgeChistan = createServerFn({ method: 'GET' })
  .validator((d: { date: string; id: string }) => ({ ...dateInput(d), id: String((d as { id?: unknown } | null)?.id ?? '').slice(0, 80) }))
  .handler(async ({ data }): Promise<Feedback | null> => (data.date ? judge(data.date, data.id) : null))

export const revealChistan = createServerFn({ method: 'GET' })
  .validator(dateInput)
  .handler(async ({ data }): Promise<Reveal | null> => (data.date ? reveal(data.date) : null))

/** the home page's three-choice form of the day's riddle (the answer stays on the server; judge it with judgeChistan) */
export const getChistanChoice = createServerFn({ method: 'GET' })
  .validator(dateInput)
  .handler(async ({ data }): Promise<ChoiceQuiz | null> => (data.date ? choiceQuiz(data.date) : null))
