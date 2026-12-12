/* The daily games on the account: the browser sends the days it holds, the account keeps the fuller record of each
 * day, and everything the account holds comes back. Untrusted input is cleaned here: only days that could have been
 * played, only rulers the game knows, at most six guesses, and a result worked out from the guesses themselves. It is
 * the reader's own score, shown only to them, so the hints are kept as the browser reports them. */
import { AppError } from '../comments/errors'
import type { GameDay } from '../comments/storage/types'
import type { SessionUser } from '../comments/service'
import type { AccountContext } from '../accounts/context'
import { FIRST_DAY, MAX_GUESSES, type DayResult, type Feedback } from '../../lib/chistan/game'
import { dayNumber, fromDayNumber, isoDate, parseIso, tehranToday } from '../../lib/daily/calendar'
import type { GameRecord, QuizDay } from '../../lib/games/record'
import { guessable } from '../daily/chistan'
import { QUIZ_FIRST_DAY } from '../retention/quiz'

export const GAMES = {
  /** the most days of each game one call may carry */
  batch: 400,
  /** calls per reader per hour */
  rate: 240,
} as const

let names: Map<string, string> | null = null
const rulerName = (id: string) => (names ??= new Map(guessable().map((g) => [g.id, g.name]))).get(id)

/** a real calendar day between a game's first day and today in Tehran */
function playableDay(raw: string, first: string, now: number): boolean {
  const d = parseIso(raw)
  return !!d && isoDate(fromDayNumber(dayNumber(d))) === raw && raw >= first && raw <= isoDate(tehranToday(new Date(now)))
}
const entries = (raw: unknown): [string, unknown][] => (raw && typeof raw === 'object' && !Array.isArray(raw) ? Object.entries(raw as Record<string, unknown>).slice(0, GAMES.batch) : [])

/** One riddle day as the browser reports it → a clean one, or null when nothing of it can be kept. */
export function cleanChistanDay(raw: unknown): DayResult | null {
  const list = (raw as { guesses?: unknown } | null)?.guesses
  if (!Array.isArray(list)) return null
  const guesses: Feedback[] = []
  const seen = new Set<string>()
  for (const e of list.slice(0, MAX_GUESSES)) {
    const g = (e && typeof e === 'object' ? e : {}) as Record<string, unknown>
    const id = typeof g.id === 'string' ? g.id : ''
    const name = rulerName(id)
    if (!name || seen.has(id)) continue
    seen.add(id)
    const correct = g.correct === true
    const gap = Number(g.gap)
    guesses.push({
      id, name, correct,
      sameDynasty: correct || g.sameDynasty === true,
      direction: correct ? 'same' : g.direction === 'later' || g.direction === 'earlier' ? g.direction : 'same',
      ...(Number.isFinite(gap) && gap >= 0 && gap <= 10_000 ? { gap: Math.round(gap) } : {}),
    })
    // the game ends with the right name: nothing after it is a guess
    if (correct) break
  }
  if (!guesses.length) return null
  const won = guesses[guesses.length - 1].correct
  return { guesses, won, done: won || guesses.length >= MAX_GUESSES }
}

export function cleanQuizDay(raw: unknown): QuizDay | null {
  const r = (raw && typeof raw === 'object' ? raw : {}) as { choice?: unknown; correct?: unknown }
  return typeof r.choice === 'number' && Number.isInteger(r.choice) && Math.abs(r.choice) <= 10_000 && typeof r.correct === 'boolean' ? { choice: r.choice, correct: r.correct } : null
}

/** Untrusted days from the browser → rows to keep. */
export function cleanRecord(raw: unknown, now: number): GameDay[] {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new AppError('invalid_input')
  const r = raw as { chistan?: unknown; quiz?: unknown }
  const out: GameDay[] = []
  for (const [day, v] of entries(r.chistan)) {
    const c = playableDay(day, FIRST_DAY, now) ? cleanChistanDay(v) : null
    if (c) out.push({ game: 'chistan', day, progress: c.guesses.length, done: c.done, data: JSON.stringify(c), updatedAt: now })
  }
  for (const [day, v] of entries(r.quiz)) {
    const q = playableDay(day, QUIZ_FIRST_DAY, now) ? cleanQuizDay(v) : null
    if (q) out.push({ game: 'quiz', day, progress: 1, done: true, data: JSON.stringify(q), updatedAt: now })
  }
  return out
}

/** Rows the account holds → the record the browser reads. A row that no longer parses is left out. */
export function toRecord(rows: GameDay[]): GameRecord {
  const rec: GameRecord = { chistan: {}, quiz: {} }
  for (const row of rows) {
    try {
      const v: unknown = JSON.parse(row.data)
      if (row.game === 'chistan') { const c = cleanChistanDay(v); if (c) rec.chistan[row.day] = c }
      else if (row.game === 'quiz') { const q = cleanQuizDay(v); if (q) rec.quiz[row.day] = q }
    } catch { /* skip */ }
  }
  return rec
}

export function gamesService(ctx: Pick<AccountContext, 'db' | 'now' | 'rl'>) {
  const { db, now, rl } = ctx
  return {
    /** Merge the browser's game days into the account; returns every day the account holds. Idempotent. */
    async syncGames(user: SessionUser | null, record: unknown): Promise<{ record: GameRecord }> {
      if (!user) throw new AppError('unauthorized')
      const clean = cleanRecord(record, now())
      if (clean.length) {
        const bucket = `games:user:${user.id}`
        if (await rl.exceeded(bucket, GAMES.rate, 3_600_000)) throw new AppError('too_many_requests', { retryAfter: 600 })
        await rl.hit(bucket)
        await db.games.merge(user.id, clean)
      }
      return { record: toRecord(await db.games.list(user.id)) }
    },
  }
}
