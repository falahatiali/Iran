/* «آزمونک روز»: the day's question is a sourced, dated event, preferably one on this very day of the year, and its
 * four candidate years. The same date always gives the same question (a seeded choice), so every reader plays the same
 * one and the answer can be checked later without storing anything. Server only. */
import { allDayEntries, onThisDay } from '../daily/onThisDay'
import type { DayEntry } from '../../lib/daily/types'
import type { DailyQuiz, QuizVerdict } from '../../lib/retention/quiz'
import { dayNumber, fromDayNumber, isoDate, parseIso, tehranToday, type YMD } from '../../lib/daily/calendar'

const DIGITS = /[0-9۰-۹٠-٩]/
/** an entry whose title gives no year away */
const askable = (e: DayEntry) => !DIGITS.test(e.title) && e.title.trim().length >= 8

/** a small seeded generator (mulberry32) over the date, so a day's question never changes */
function rng(seed: string) {
  let h = 2166136261
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  let a = h >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** three wrong years near the right one: a few years off for modern events, more for ancient ones; none after `max`
 * (the year the question is asked in), so no option is a year that has not come yet */
export function distractors(year: number, rand: () => number, max = Infinity): number[] {
  const spread = year >= 1800 ? 12 : year >= 1000 ? 40 : year >= 0 ? 120 : 250
  const out = new Set<number>()
  while (out.size < 3) {
    const off = Math.max(1, Math.round(rand() * spread)) * (rand() < 0.5 ? -1 : 1)
    const y = year + off > max ? year - Math.abs(off) : year + off
    if (y !== year && y !== 0) out.add(y)
  }
  return [...out]
}

function pick(date: YMD): DayEntry | null {
  const today = onThisDay(date.m, date.d).entries.filter(askable)
  const pool = today.length ? today : allDayEntries().filter(askable)
  if (!pool.length) return null
  return pool[Math.floor(rng(`pick:${isoDate(date)}`)() * pool.length)]
}

export function dailyQuiz(date: YMD): DailyQuiz | null {
  const e = pick(date)
  if (!e) return null
  const options = [e.y, ...distractors(e.y, rng(`years:${isoDate(date)}`), date.y)].sort((a, b) => a - b)
  return { date: isoDate(date), prompt: e.title, page: DIGITS.test(e.page) ? null : e.page, options, onThisDay: e.m === date.m && e.d === date.d }
}

export function judgeQuiz(date: YMD, choice: number): QuizVerdict | null {
  const e = pick(date)
  if (!e) return null
  return { correct: choice === e.y, year: e.y, when: e.when, title: e.title, page: e.page, href: e.href, sources: e.sources }
}

/** a day the reader may play: a real date, not after today in Tehran, and not before the quiz began */
export const QUIZ_FIRST_DAY = '2026-12-01'
export function playableDay(raw: unknown, now = new Date()): YMD | null {
  const s = typeof raw === 'string' ? raw : ''
  const d = parseIso(s)
  // a date that really exists (not 30 February)
  if (!d || isoDate(fromDayNumber(dayNumber(d))) !== s) return null
  return s >= QUIZ_FIRST_DAY && s <= isoDate(tehranToday(now)) ? d : null
}
