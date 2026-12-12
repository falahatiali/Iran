/* «آزمونک روز»: one question a day about a sourced event, and the reader's own streak (kept on their device only).
 * The question never carries its answer: the year comes back only after the reader picks one. Pure. */
import { dayNumber, fromDayNumber, isoDate, parseIso } from '../daily/calendar'

export interface DailyQuiz {
  /** the Tehran day of the question, YYYY-MM-DD (Gregorian) */
  date: string
  /** the event's title, as its dossier has it (no digits: they could give the year away) */
  prompt: string
  /** the dossier it comes from, when its name holds no year */
  page: string | null
  /** four candidate years, oldest first; one is right */
  options: number[]
  /** true when the event is on this very day of the year */
  onThisDay: boolean
}

export interface QuizVerdict {
  correct: boolean
  /** the right year, the date as the source writes it, and where to read more */
  year: number
  when: string
  title: string
  page: string
  href: string
  sources: { title: string; url?: string }[]
}

/** What the reader's device keeps: the choice and result of each day played (the newest 60). */
export interface QuizState { days: Record<string, { choice: number; correct: boolean }> }
export const QUIZ_STORE_KEY = 'ih_quiz_v1'
export const EMPTY_QUIZ: QuizState = { days: {} }
const KEEP = 60

export function recordAnswer(s: QuizState, date: string, choice: number, correct: boolean): QuizState {
  if (s.days[date]) return s
  const days = Object.fromEntries([...Object.entries(s.days), [date, { choice, correct }] as const].sort(([a], [b]) => (a < b ? 1 : -1)).slice(0, KEEP))
  return { days }
}

/** consecutive days answered right, ending today or yesterday; and the best run, the days played and won */
export function quizStats(s: QuizState, today: string): { streak: number; best: number; played: number; won: number } {
  const entries = Object.entries(s.days)
  const won = new Set(entries.filter(([, r]) => r.correct).map(([d]) => parseIso(d)).filter((d) => !!d).map((d) => dayNumber(d!)))
  let best = 0, run = 0, prev = Number.NaN
  for (const n of [...won].sort((a, b) => a - b)) { run = n === prev + 1 ? run + 1 : 1; best = Math.max(best, run); prev = n }
  const t = parseIso(today)
  let streak = 0
  if (t) {
    let cur = won.has(dayNumber(t)) ? dayNumber(t) : dayNumber(t) - 1
    while (won.has(cur)) { streak++; cur-- }
  }
  return { streak, best, played: entries.length, won: won.size }
}

/** The seven days ending today, oldest first: answered right, answered wrong, or not played. */
export function quizWeek(s: QuizState, today: string): { date: string; mark: 'won' | 'lost' | 'none'; today: boolean }[] {
  const t = parseIso(today)
  if (!t) return []
  return Array.from({ length: 7 }, (_, k) => {
    const date = isoDate(fromDayNumber(dayNumber(t) - (6 - k)))
    const r = s.days[date]
    return { date, mark: r ? (r.correct ? 'won' : 'lost') : 'none', today: k === 6 }
  })
}

/** The stored state, tolerant of anything malformed (another version, a hand edit): it is only the reader's own score. */
export function parseQuizState(raw: string | null): QuizState {
  try {
    const o = JSON.parse(raw ?? '') as { days?: unknown }
    if (!o || typeof o.days !== 'object' || !o.days) return EMPTY_QUIZ
    const days: QuizState['days'] = {}
    for (const [d, r] of Object.entries(o.days as Record<string, unknown>)) {
      const v = r as { choice?: unknown; correct?: unknown }
      if (parseIso(d) && typeof v?.choice === 'number' && typeof v.correct === 'boolean') days[d] = { choice: v.choice, correct: v.correct }
    }
    return { days }
  } catch {
    return EMPTY_QUIZ
  }
}
