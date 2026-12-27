/* The public tables of the games. One service, one shape for every game; where the points come from differs:
 *   nard, dooz, moshaereh  arena_results (points are written by the arena when a game ends: wins give, losses take)
 *   chistan, quiz          game_days, but never the browser's own verdict: the server judges the guesses again
 *                          and counts only days written within a day after the day itself (no backfilled history)
 *   order, mapgame         game_plays of signed-in readers, under tight daily caps (the browser reports these)
 * Only a first name (and, when two names in one table collide, a three-digit tag) is ever shown. */
import type { Store } from '../db/store'
import { isoDate, parseIso, tehranToday } from '../../lib/daily/calendar'
import { titleFor, type GameId } from '../../lib/arena/types'
import { MAP, MIN_ROUND_MS, ORDER, chistanPoints, dressLines, firstName, quizPoints, type BoardGame, type BoardLine, type BoardRow } from '../../lib/leaderboard/rules'
import { judge } from '../daily/chistan'
import { judgeQuiz } from '../retention/quiz'
import { weekStart } from '../arena/service'

type Row = Record<string, unknown>
const DAY = 24 * 3600_000
const TEHRAN = 3.5 * 3600_000
const LIMIT = 20
const CACHE_MS = 30_000

export interface GameBoard { game: BoardGame; all: BoardRow[]; week: BoardRow[]; me: { all: BoardRow | null; week: BoardRow | null }; weekStart: number }

const ARENA: Partial<Record<BoardGame, GameId>> = { nard: 'nard', dooz: 'morris', moshaereh: 'moshaereh' }

const dayOf = (ms: number): string => isoDate(tehranToday(new Date(ms)))
const dayStartMs = (iso: string): number => { const d = parseIso(iso); return d ? Date.UTC(d.y, d.m - 1, d.d) - TEHRAN : NaN }

export function createLeaderboard(db: Store, now: () => number = Date.now) {
  const cache = new Map<string, { at: number; lines: BoardLine[] }>()
  const cached = async (key: string, make: () => Promise<BoardLine[]>): Promise<BoardLine[]> => {
    const hit = cache.get(key)
    if (hit && now() - hit.at < CACHE_MS) return hit.lines
    const lines = await make()
    cache.set(key, { at: now(), lines })
    if (cache.size > 64) cache.clear()
    return lines
  }

  async function arenaLines(game: BoardGame, since: number): Promise<BoardLine[]> {
    const gid = ARENA[game]!
    const rows = await db.all<Row>(
      `SELECT r.user_id, u.display_name, SUM(r.points) AS pts, COUNT(*) AS games, SUM(r.won) AS wins
       FROM arena_results r JOIN users u ON u.id = r.user_id
       WHERE r.game = ? AND r.at >= ? AND u.blocked = 0 GROUP BY r.user_id, u.display_name`,
      [gid, since],
    )
    return rows.map((r) => {
      const points = Number(r.pts)
      return { userId: Number(r.user_id), name: firstName(r.display_name as string | null), points, games: Number(r.games), wins: Number(r.wins), ...(since === 0 ? { title: titleFor(Math.max(0, points), gid).title } : {}) }
    })
  }

  /** one points value per (user, day), the server's own judgement */
  async function dailyLines(game: 'chistan' | 'quiz', sinceDay: string | null): Promise<BoardLine[]> {
    const rows = await db.all<Row>(
      `SELECT d.user_id, d.day, d.data, d.updated_at, u.display_name FROM game_days d JOIN users u ON u.id = d.user_id
       WHERE d.game = ? AND u.blocked = 0 AND d.done = 1${sinceDay ? ' AND d.day >= ?' : ''}`,
      sinceDay ? [game, sinceDay] : [game],
    )
    const by = new Map<number, BoardLine>()
    for (const r of rows) {
      const day = String(r.day)
      const start = dayStartMs(day)
      // only a day written within a day of its end: an old day sent late earns nothing
      if (!Number.isFinite(start) || Number(r.updated_at) >= start + 2 * DAY) continue
      let data: unknown
      try { data = JSON.parse(String(r.data)) } catch { continue }
      let pts: number | null = null
      let win = false
      if (game === 'chistan') {
        const list = (data as { guesses?: { id?: unknown }[] }).guesses ?? []
        const i = list.findIndex((g) => typeof g.id === 'string' && judge(day, g.id)?.correct === true)
        win = i >= 0
        pts = chistanPoints(win ? i + 1 : null, !win && list.length >= 6)
      } else {
        const ymd = parseIso(day)
        const choice = (data as { choice?: unknown }).choice
        const v = ymd && typeof choice === 'number' ? judgeQuiz(ymd, choice) : null
        if (v) { win = v.correct; pts = quizPoints(v.correct) }
      }
      if (pts == null) continue
      const uid = Number(r.user_id)
      const cur = by.get(uid) ?? { userId: uid, name: firstName(r.display_name as string | null), points: 0, games: 0, wins: 0 }
      cur.points += pts; cur.games += 1; cur.wins += win ? 1 : 0
      by.set(uid, cur)
    }
    return [...by.values()]
  }

  async function playLines(game: 'order' | 'mapgame', since: number): Promise<BoardLine[]> {
    const cap = game === 'order' ? ORDER : MAP
    const max = game === 'order' ? 5 : 10
    const rows = await db.all<Row>(
      `SELECT p.user_id, p.score, p.created_at, p.duration_ms, u.display_name FROM game_plays p JOIN users u ON u.id = p.user_id
       WHERE p.game_id = ? AND p.user_id IS NOT NULL AND p.outcome IN ('win', 'completed') AND p.score IS NOT NULL AND p.created_at >= ? AND u.blocked = 0
       ORDER BY p.created_at`,
      [game, since],
    )
    const by = new Map<number, BoardLine>()
    const perDay = new Map<string, number>()
    for (const r of rows) {
      if (r.duration_ms != null && Number(r.duration_ms) < MIN_ROUND_MS) continue
      const uid = Number(r.user_id)
      const key = `${uid}:${dayOf(Number(r.created_at))}`
      const used = perDay.get(key) ?? 0
      if (used >= cap.perDay) continue
      perDay.set(key, used + 1)
      const right = Math.max(0, Math.min(max, Math.round(Number(r.score))))
      const pts = right - cap.offset
      const cur = by.get(uid) ?? { userId: uid, name: firstName(r.display_name as string | null), points: 0, games: 0, wins: 0 }
      cur.points += pts; cur.games += 1; cur.wins += pts > 0 ? 1 : 0
      by.set(uid, cur)
    }
    return [...by.values()]
  }

  const linesFor = (game: BoardGame, week: boolean): Promise<BoardLine[]> => {
    const t = now()
    const since = week ? weekStart(t) : 0
    return cached(`${game}:${week ? 'w' : 'a'}`, () => {
      if (ARENA[game]) return arenaLines(game, since)
      if (game === 'chistan' || game === 'quiz') return dailyLines(game, week ? dayOf(since) : null)
      return playLines(game as 'order' | 'mapgame', since)
    })
  }

  return {
    async board(game: BoardGame, viewerId: number | null): Promise<GameBoard> {
      const [all, week] = await Promise.all([linesFor(game, false), linesFor(game, true)])
      const a = dressLines(all, viewerId, LIMIT)
      const w = dressLines(week, viewerId, LIMIT)
      return { game, all: a.rows, week: w.rows, me: { all: a.mine, week: w.mine }, weekStart: weekStart(now()) }
    },
    /** every player's total points over the games, for the overall table on /games */
    async overall(viewerId: number | null, games: readonly BoardGame[], week: boolean): Promise<{ rows: BoardRow[]; mine: BoardRow | null }> {
      const sum = new Map<number, BoardLine>()
      for (const g of games) {
        for (const l of await linesFor(g, week)) {
          const cur = sum.get(l.userId) ?? { userId: l.userId, name: l.name, points: 0, games: 0, wins: 0 }
          cur.points += l.points; cur.games += l.games; cur.wins += l.wins
          sum.set(l.userId, cur)
        }
      }
      return dressLines([...sum.values()], viewerId, LIMIT)
    },
  }
}
export type Leaderboard = ReturnType<typeof createLeaderboard>
