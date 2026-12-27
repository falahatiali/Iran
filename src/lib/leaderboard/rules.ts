/* The points of every game, in one place, and the small pure helpers the tables share. A win gives points, a loss
 * takes a few, but never much: a bad day costs at most a day's cap, so nobody is chased away. Browser-only games
 * (order, mapgame) are limited by tight daily caps because their results are reported by the browser. */
import type { GameSlug } from '../games/catalog'

/** the games that have a public table, in the order the site lists them (ganjnameh keeps its own «تالار»: the stage reached counts) */
export const BOARD_GAMES = ['nard', 'dooz', 'moshaereh', 'chistan', 'quiz', 'order', 'mapgame'] as const
export type BoardGame = (typeof BOARD_GAMES)[number] & GameSlug
export const isBoardGame = (v: unknown): v is BoardGame => typeof v === 'string' && (BOARD_GAMES as readonly string[]).includes(v)

/** arena losses: against a person -4, against the computer -2 / -1 / 0 by strength (a loss to the master is no shame);
 * a draw is 0; at most `lossPerDay` points are taken from one player in one game per day */
export const LOSS = { human: 4, bot: [0, 2, 1, 0] as readonly number[], perDay: 12 } as const

/** the riddle: a win in 1..6 guesses, a lost day -1 */
export const CHISTAN_WIN = [10, 8, 6, 5, 4, 3] as const
export const CHISTAN_LOSS = 1
/** the quiz: right +3, wrong -1 */
export const QUIZ = { right: 3, wrong: -1 } as const
/** order: right cards minus 2 (so -2..+3); map game: right minus 4 (so -4..+6); both limited per day */
export const ORDER = { offset: 2, perDay: 3 } as const
export const MAP = { offset: 4, perDay: 2 } as const
/** a browser-reported round shorter than this is not counted */
export const MIN_ROUND_MS = 8_000

export const chistanPoints = (guesses: number | null, finished: boolean): number | null => {
  if (guesses != null && guesses >= 1 && guesses <= CHISTAN_WIN.length) return CHISTAN_WIN[guesses - 1]
  return finished ? -CHISTAN_LOSS : null
}
export const quizPoints = (correct: boolean): number => (correct ? QUIZ.right : QUIZ.wrong)

/** the first word of a display name; nothing else of a name is ever shown */
export function firstName(display: string | null | undefined): string {
  const w = (display ?? '').trim().split(/[\s\u200c_.@-]+/u).find((x) => x.length > 0) ?? ''
  const clean = w.replace(/[^\p{L}\p{N}]/gu, '').slice(0, 14)
  return clean || 'مسافر'
}

/** a small number (100..999) made from the account id: it tells two people with the same first name apart and says
 * nothing about who they are. Stable for the same account. */
export function tagOf(userId: number): string {
  let h = 2166136261 ^ userId
  for (let i = 0; i < 3; i++) { h = Math.imul(h ^ (h >>> 13), 16777619) + 0x9e3779b9 | 0 }
  return String(100 + (Math.abs(h) % 900))
}

export interface BoardRow {
  rank: number
  name: string
  /** only present when another row of the same table has the same first name */
  tag: string | null
  points: number
  games: number
  wins: number
  me: boolean
  title?: string
}

export interface BoardLine { userId: number; name: string; points: number; games: number; wins: number; title?: string }

/** sort (points, then wins, then fewer games, then the older account), rank, mark the viewer, and add a tag to a name
 * that appears twice in this table */
export function dressLines(lines: BoardLine[], viewerId: number | null, limit: number): { rows: BoardRow[]; mine: BoardRow | null } {
  const sorted = [...lines].sort((a, b) => b.points - a.points || b.wins - a.wins || a.games - b.games || a.userId - b.userId)
  const count = new Map<string, number>()
  for (const l of sorted) count.set(l.name, (count.get(l.name) ?? 0) + 1)
  const dress = (l: BoardLine, i: number): BoardRow => ({
    rank: i + 1, name: l.name, tag: (count.get(l.name) ?? 0) > 1 ? tagOf(l.userId) : null,
    points: l.points, games: l.games, wins: l.wins, me: viewerId != null && l.userId === viewerId, ...(l.title ? { title: l.title } : {}),
  })
  const all = sorted.map(dress)
  const mineAt = viewerId == null ? -1 : sorted.findIndex((l) => l.userId === viewerId)
  return { rows: all.slice(0, limit), mine: mineAt >= limit ? all[mineAt] : null }
}
