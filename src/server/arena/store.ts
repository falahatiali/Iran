/* The arena's SQL: the only file that knows the tables (migration c0016_arena in the comments database). Times are
 * epoch milliseconds. Writes to a table are optimistic: they name the version they were made from and change nothing
 * if someone else wrote first, so two phones and two containers never overwrite each other. */
import type { Store } from '../db/store'
import type { ArenaMode, ArenaStatus } from '../../lib/arena/types'

type Row = Record<string, unknown>
const n = (v: unknown) => (v == null ? null : Number(v))
const s = (v: unknown) => (v == null ? null : String(v))

export interface GameRow {
  id: number; code: string; game: string; mode: ArenaMode; level: number; status: ArenaStatus
  seat0: number | null; seat1: number | null; seen0: number; seen1: number
  name0: string | null; name1: string | null
  state: string; version: number
  createdAt: number; updatedAt: number; startedAt: number | null; endedAt: number | null
  endReason: string | null; winner: number | null; mult: number | null
}

export interface ResultRow {
  game: string; gameId: number; userId: number; oppId: number | null; vs: 'human' | 'bot'; level: number
  won: boolean; mult: number; how: string; points: number; at: number
}

export interface Line { userId: number; name: string | null; points: number; games: number; wins: number; gammons: number }

const toGame = (r: Row): GameRow => ({
  id: Number(r.id), code: String(r.code), game: String(r.game), mode: String(r.mode) as ArenaMode, level: Number(r.level),
  status: String(r.status) as ArenaStatus, seat0: n(r.seat0), seat1: n(r.seat1), seen0: Number(r.seen0), seen1: Number(r.seen1),
  name0: s(r.name0), name1: s(r.name1), state: String(r.state), version: Number(r.version),
  createdAt: Number(r.created_at), updatedAt: Number(r.updated_at), startedAt: n(r.started_at), endedAt: n(r.ended_at),
  endReason: s(r.end_reason), winner: n(r.winner), mult: n(r.mult),
})

const SELECT = `SELECT g.*, u0.display_name AS name0, u1.display_name AS name1
FROM arena_games g
LEFT JOIN users u0 ON u0.id = g.seat0
LEFT JOIN users u1 ON u1.id = g.seat1`

export function arenaStore(db: Store) {
  return {
    async insertGame(g: { code: string; game: string; mode: ArenaMode; level: number; status: ArenaStatus; seat0: number | null; seat1: number | null; state: string; now: number }): Promise<void> {
      await db.run(
        `INSERT INTO arena_games (code, game, mode, level, status, seat0, seat1, seen0, seen1, state, version, created_at, updated_at, started_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`,
        [g.code, g.game, g.mode, g.level, g.status, g.seat0, g.seat1, g.seat0 ? g.now : 0, g.seat1 ? g.now : 0, g.state, g.now, g.now, g.status === 'playing' ? g.now : null],
      )
    },

    async byCode(code: string): Promise<GameRow | null> {
      const r = await db.get<Row>(`${SELECT} WHERE g.code = ?`, [code])
      return r ? toGame(r) : null
    },

    /** the cheapest question there is: has this table changed? Used by the page's waiting request. */
    async peek(code: string): Promise<{ version: number; status: ArenaStatus } | null> {
      const r = await db.get<Row>('SELECT version, status FROM arena_games WHERE code = ?', [code])
      return r ? { version: Number(r.version), status: String(r.status) as ArenaStatus } : null
    },

    /** write a new state if the table is still at `version`; true when it was */
    async save(g: GameRow, patch: { state: string; status: ArenaStatus; endedAt?: number | null; endReason?: string | null; winner?: number | null; mult?: number | null; now: number }): Promise<boolean> {
      const k = await db.run(
        `UPDATE arena_games SET state = ?, status = ?, version = version + 1, updated_at = ?, ended_at = ?, end_reason = ?, winner = ?, mult = ?
         WHERE id = ? AND version = ?`,
        [patch.state, patch.status, patch.now, patch.endedAt ?? null, patch.endReason ?? null, patch.winner ?? null, patch.mult ?? null, g.id, g.version],
      )
      return k === 1
    },

    /** the same, and in the same transaction the results of the game (written once: unique per game and player) */
    async finish(g: GameRow, patch: { state: string; status: ArenaStatus; endedAt: number; endReason: string; winner: number | null; mult: number | null; now: number }, results: ResultRow[]): Promise<boolean> {
      const stmts: { sql: string; args?: unknown[] }[] = [{
        sql: `UPDATE arena_games SET state = ?, status = ?, version = version + 1, updated_at = ?, ended_at = ?, end_reason = ?, winner = ?, mult = ?
              WHERE id = ? AND version = ?`,
        args: [patch.state, patch.status, patch.now, patch.endedAt, patch.endReason, patch.winner, patch.mult, g.id, g.version],
      }]
      for (const r of results) {
        stmts.push({
          sql: `INSERT INTO arena_results (game, game_id, user_id, opp_id, vs, level, won, mult, how, points, at)
                SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM arena_games WHERE id = ? AND version = ? AND status = ?) ON CONFLICT DO NOTHING`,
          args: [r.game, r.gameId, r.userId, r.oppId, r.vs, r.level, r.won ? 1 : 0, r.mult, r.how, r.points, r.at, g.id, g.version + 1, patch.status],
        })
      }
      await db.tx(stmts)
      const now = await db.get<Row>('SELECT version FROM arena_games WHERE id = ?', [g.id])
      return now != null && Number(now.version) === g.version + 1
    },

    /** take the second seat of a waiting table */
    async sit(g: GameRow, userId: number, state: string, now: number): Promise<boolean> {
      const k = await db.run(
        `UPDATE arena_games SET seat1 = ?, seen1 = ?, status = 'playing', started_at = ?, state = ?, version = version + 1, updated_at = ?
         WHERE id = ? AND version = ? AND seat1 IS NULL AND status = 'waiting'`,
        [userId, now, now, state, now, g.id, g.version],
      )
      return k === 1
    },

    /** a sign of life (a seat's `seen`); only written when the older one is stale, so waiting costs no writes */
    async seen(id: number, seat: 0 | 1, now: number, olderThan: number): Promise<void> {
      await db.run(`UPDATE arena_games SET seen${seat} = ? WHERE id = ? AND seen${seat} < ?`, [now, id, olderThan])
    },

    async removeGame(id: number): Promise<void> {
      await db.run('DELETE FROM arena_games WHERE id = ?', [id])
    },

    async activeFor(userId: number): Promise<GameRow[]> {
      const rows = await db.all<Row>(`${SELECT} WHERE (g.seat0 = ? OR g.seat1 = ?) AND g.status IN ('waiting','playing') ORDER BY g.updated_at DESC LIMIT 20`, [userId, userId])
      return rows.map(toGame)
    },

    /** tables that may have gone quiet: every waiting or playing table not written since `before` */
    async quiet(before: number, limit = 200): Promise<GameRow[]> {
      const rows = await db.all<Row>(`${SELECT} WHERE g.status IN ('waiting','playing') AND g.updated_at < ? ORDER BY g.updated_at LIMIT ?`, [before, limit])
      return rows.map(toGame)
    },

    async prune(finishedBefore: number): Promise<number> {
      return db.run(`DELETE FROM arena_games WHERE status IN ('over','closed') AND updated_at < ?`, [finishedBefore])
    },

    // ----- results and standings -----
    async botWinsSince(userId: number, game: string, since: number): Promise<number> {
      const r = await db.get<Row>(`SELECT COUNT(*) AS c FROM arena_results WHERE user_id = ? AND game = ? AND vs = 'bot' AND points > 0 AND at >= ?`, [userId, game, since])
      return Number(r?.c ?? 0)
    },
    /** points taken from a player in one game since `since` (as a positive number) */
    async lossSince(userId: number, game: string, since: number): Promise<number> {
      const r = await db.get<Row>(`SELECT COALESCE(SUM(-points), 0) AS c FROM arena_results WHERE user_id = ? AND game = ? AND points < 0 AND at >= ?`, [userId, game, since])
      return Number(r?.c ?? 0)
    },
    async pairWinsSince(userId: number, oppId: number, game: string, since: number): Promise<number> {
      const r = await db.get<Row>(`SELECT COUNT(*) AS c FROM arena_results WHERE user_id = ? AND opp_id = ? AND game = ? AND points > 0 AND at >= ?`, [userId, oppId, game, since])
      return Number(r?.c ?? 0)
    },

    async lines(game: string, since: number, limit: number): Promise<Line[]> {
      const rows = await db.all<Row>(
        `SELECT r.user_id, u.display_name, SUM(r.points) AS pts, COUNT(*) AS games, SUM(r.won) AS wins,
                SUM(CASE WHEN r.won = 1 AND r.mult > 1 THEN 1 ELSE 0 END) AS gammons
         FROM arena_results r JOIN users u ON u.id = r.user_id
         WHERE r.game = ? AND r.at >= ? AND u.blocked = 0
         GROUP BY r.user_id, u.display_name HAVING SUM(r.points) > 0
         ORDER BY pts DESC, wins DESC, games ASC, r.user_id ASC LIMIT ?`,
        [game, since, limit],
      )
      return rows.map((r) => ({ userId: Number(r.user_id), name: s(r.display_name), points: Number(r.pts), games: Number(r.games), wins: Number(r.wins), gammons: Number(r.gammons) }))
    },

    /** a player's own numbers, and how many players have more points (their rank is that plus one) */
    async mine(userId: number, game: string): Promise<{ points: number; games: number; wins: number; above: number }> {
      const r = await db.get<Row>(
        `SELECT COALESCE(SUM(points), 0) AS pts, COUNT(*) AS games, COALESCE(SUM(won), 0) AS wins FROM arena_results WHERE user_id = ? AND game = ?`,
        [userId, game],
      )
      const pts = Number(r?.pts ?? 0)
      const a = pts > 0 ? await db.get<Row>(
        `SELECT COUNT(*) AS c FROM (SELECT r.user_id FROM arena_results r JOIN users u ON u.id = r.user_id WHERE r.game = ? AND u.blocked = 0 GROUP BY r.user_id HAVING SUM(r.points) > ?)`,
        [game, pts],
      ) : null
      return { points: pts, games: Number(r?.games ?? 0), wins: Number(r?.wins ?? 0), above: Number(a?.c ?? 0) }
    },

    async resultsOf(gameId: number): Promise<{ userId: number; points: number; won: boolean }[]> {
      const rows = await db.all<Row>('SELECT user_id, points, won FROM arena_results WHERE game_id = ?', [gameId])
      return rows.map((r) => ({ userId: Number(r.user_id), points: Number(r.points), won: Number(r.won) === 1 }))
    },

    async counts(game: string): Promise<{ playing: number; waiting: number }> {
      const r = await db.all<Row>(`SELECT status, COUNT(*) AS c FROM arena_games WHERE game = ? AND status IN ('waiting','playing') AND mode <> 'bot' GROUP BY status`, [game])
      const out = { playing: 0, waiting: 0 }
      for (const x of r) out[String(x.status) as 'playing' | 'waiting'] = Number(x.c)
      return out
    },

    // ----- the line for a random opponent -----
    async queueFind(userId: number, game: string, freshAfter: number): Promise<number | null> {
      const r = await db.get<Row>(
        `SELECT user_id FROM arena_queue WHERE game = ? AND code IS NULL AND user_id <> ? AND seen > ? ORDER BY since LIMIT 1`,
        [game, userId, freshAfter],
      )
      return r ? Number(r.user_id) : null
    },
    /** claim a waiting player for a table: true for exactly one caller */
    async queueClaim(userId: number, code: string): Promise<boolean> {
      return (await db.run('UPDATE arena_queue SET code = ? WHERE user_id = ? AND code IS NULL', [code, userId])) === 1
    },
    async queueJoin(userId: number, game: string, now: number): Promise<void> {
      await db.run(
        `INSERT INTO arena_queue (user_id, game, since, seen, code) VALUES (?, ?, ?, ?, NULL)
         ON CONFLICT (user_id) DO UPDATE SET game = excluded.game, since = excluded.since, seen = excluded.seen, code = NULL`,
        [userId, game, now, now],
      )
    },
    async queueGet(userId: number): Promise<{ code: string | null; since: number } | null> {
      const r = await db.get<Row>('SELECT code, since FROM arena_queue WHERE user_id = ?', [userId])
      return r ? { code: s(r.code), since: Number(r.since) } : null
    },
    async queueTouch(userId: number, now: number): Promise<void> {
      await db.run('UPDATE arena_queue SET seen = ? WHERE user_id = ?', [now, userId])
    },
    async queueLeave(userId: number): Promise<void> {
      await db.run('DELETE FROM arena_queue WHERE user_id = ?', [userId])
    },
    async queuePrune(before: number): Promise<void> {
      await db.run('DELETE FROM arena_queue WHERE seen < ?', [before])
    },
  }
}
export type ArenaStore = ReturnType<typeof arenaStore>
