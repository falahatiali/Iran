/* The SQL of «آرش کمانگیر»: the only file that knows its tables (../db/arashSchema.ts, migration c0060_arash). Everything is
 * written for both engines through the Store port. Times are epoch milliseconds.
 *
 * Writes that must hold together are returned as statements and run in one transaction by the service. A balance is
 * never set from a number the service computed: it is always the sum of the ledger, taken inside the transaction. */
import type { Statement, Store } from '../db/store'

type Row = Record<string, unknown>
const n = (v: unknown): number => Number(v ?? 0)
const nn = (v: unknown): number | null => (v == null ? null : Number(v))

export interface PlayerRow { id: number; userId: number; standing: string; feathersEarned: number; totalScore: number; bestRange: number; runs: number; wins: number }
export interface ProgressRow { stageKey: string; feathers: number; bestScore: number; bestLife: number; bestObjective: number; bestRange: number; peopleSaved: number; plays: number; wins: number }
export interface RunRow {
  id: number; code: string; playerId: number; stageKey: string; difficulty: string; mode: string; seed: number
  ruleset: number; engine: number; loadout: string; status: string; startedAt: number; expiresAt: number | null
}
export interface NewRun { code: string; playerId: number; stageKey: string; difficulty: string; mode: string; seed: number; ruleset: number; engine: number; build: string | null; loadout: string; device: string | null; now: number; expiresAt: number }
export interface Verdict {
  runId: number; outcome: string; claimed: number | null; score: number; feathers: number; life: number; objective: number; people: number
  range: number; waves: number; ticks: number; shots: number; hits: number; heads: number; trues: number; kills: number; comboMax: number
  wallMs: number; events: number; sha: string; now: number
}
export interface BoardLine { userId: number; name: string | null; score: number; at: number; feathers: number }

const toPlayer = (r: Row): PlayerRow => ({ id: n(r.id), userId: n(r.user_id), standing: String(r.standing), feathersEarned: n(r.feathers_earned), totalScore: n(r.total_score), bestRange: n(r.best_range), runs: n(r.runs), wins: n(r.wins) })
const toRun = (r: Row): RunRow => ({
  id: n(r.id), code: String(r.code), playerId: n(r.player_id), stageKey: String(r.stage_key), difficulty: String(r.difficulty), mode: String(r.mode), seed: n(r.seed),
  ruleset: n(r.ruleset_version), engine: n(r.engine_version), loadout: String(r.loadout_json), status: String(r.status), startedAt: n(r.started_at), expiresAt: nn(r.expires_at),
})

const SUM = '(SELECT COALESCE(SUM(delta), 0) FROM arash_ledger WHERE player_id = ? AND currency = ?)'

export function arashStore(db: Store) {
  /** one ledger line, written once per `idem`; `guard` is extra SQL that must hold for the line to be written */
  const line = (p: { playerId: number; currency: string; delta: number; reason: string; refKind: string; refKey: string; idem: string; now: number }, guard = '', guardArgs: unknown[] = []): Statement => ({
    sql: `INSERT INTO arash_ledger (player_id, currency, delta, balance_after, reason, ref_kind, ref_key, idem_key, created_at)
          SELECT CAST(? AS BIGINT), CAST(? AS TEXT), CAST(? AS BIGINT), ${SUM} + CAST(? AS BIGINT), CAST(? AS TEXT), CAST(? AS TEXT), CAST(? AS TEXT), CAST(? AS TEXT), CAST(? AS BIGINT) WHERE 1 = 1 ${guard} ON CONFLICT (idem_key) DO NOTHING`,
    args: [p.playerId, p.currency, p.delta, p.playerId, p.currency, p.delta, p.reason, p.refKind, p.refKey, p.idem, p.now, ...guardArgs],
  })
  const rebalance = (playerId: number, currency: string, now: number): Statement => ({
    sql: `INSERT INTO arash_balances (player_id, currency, amount, created_at) VALUES (?, ?, ${SUM}, ?)
          ON CONFLICT (player_id, currency) DO UPDATE SET amount = excluded.amount`,
    args: [playerId, currency, playerId, currency, now],
  })
  /** takes the player's row first, so two transactions of one player run one after the other */
  const lock = (playerId: number, now: number): Statement => ({ sql: 'UPDATE arash_players SET last_played_at = ? WHERE id = ?', args: [now, playerId] })

  return {
    line, rebalance, lock,
    tx: (stmts: Statement[]) => db.tx(stmts),

    async player(userId: number, now: number): Promise<PlayerRow> {
      await db.run('INSERT INTO arash_players (user_id, created_at) VALUES (?, ?) ON CONFLICT (user_id) DO NOTHING', [userId, now])
      return toPlayer((await db.get<Row>('SELECT * FROM arash_players WHERE user_id = ?', [userId]))!)
    },
    async balance(playerId: number, currency: string): Promise<number> {
      return n((await db.get<Row>('SELECT amount FROM arash_balances WHERE player_id = ? AND currency = ?', [playerId, currency]))?.amount)
    },
    async progress(playerId: number, difficulty: string): Promise<ProgressRow[]> {
      return (await db.all<Row>('SELECT * FROM arash_progress WHERE player_id = ? AND difficulty = ? AND deleted_at IS NULL', [playerId, difficulty])).map((r) => ({
        stageKey: String(r.stage_key), feathers: n(r.feathers), bestScore: n(r.best_score), bestLife: n(r.best_life), bestObjective: n(r.best_objective),
        bestRange: n(r.best_range), peopleSaved: n(r.people_saved), plays: n(r.plays), wins: n(r.wins),
      }))
    },
    /** levels of what the player owns of one kind, by item key */
    async levels(playerId: number, kind: string): Promise<Record<string, number>> {
      const rows = await db.all<Row>('SELECT item_key, level FROM arash_inventory WHERE player_id = ? AND kind = ? AND deleted_at IS NULL', [playerId, kind])
      return Object.fromEntries(rows.map((r) => [String(r.item_key), n(r.level)]))
    },

    async insertRun(r: NewRun): Promise<boolean> {
      return (await db.run(
        `INSERT INTO arash_runs (code, player_id, stage_key, difficulty, mode, seed, ruleset_version, engine_version, client_build, loadout_json, device, started_at, expires_at, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (code) DO NOTHING`,
        [r.code, r.playerId, r.stageKey, r.difficulty, r.mode, r.seed, r.ruleset, r.engine, r.build, r.loadout, r.device, r.now, r.expiresAt, r.now])) > 0
    },
    async startedSince(playerId: number, since: number): Promise<number> {
      return n((await db.get<Row>('SELECT COUNT(*) AS n FROM arash_runs WHERE player_id = ? AND started_at >= ?', [playerId, since]))?.n)
    },
    async run(code: string): Promise<RunRow | null> {
      const r = await db.get<Row>('SELECT * FROM arash_runs WHERE code = ? AND deleted_at IS NULL', [code])
      return r ? toRun(r) : null
    },
    /** takes a started run for judging; false when it was already taken (a second submit of the same run) */
    async claim(runId: number, now: number): Promise<boolean> {
      return (await db.run("UPDATE arash_runs SET status = 'verifying', submitted_at = ? WHERE id = ? AND status = 'started'", [now, runId])) > 0
    },
    async reject(runId: number, reason: string, wallMs: number, claimed: number | null, now: number): Promise<void> {
      await db.run("UPDATE arash_runs SET status = 'rejected', reject_reason = ?, wall_ms = ?, claimed_score = ?, verified_at = ? WHERE id = ?", [reason, wallMs, claimed, now, runId])
    },
    async flag(runId: number, playerId: number, reason: string, severity: number, detail: unknown, now: number): Promise<void> {
      await db.run('INSERT INTO arash_run_flags (run_id, player_id, reason, severity, detail_json, created_at) VALUES (?, ?, ?, ?, ?, ?)', [runId, playerId, reason, severity, JSON.stringify(detail), now])
    },
    async expire(now: number): Promise<number> {
      return db.run("UPDATE arash_runs SET status = 'expired' WHERE status IN ('started', 'verifying') AND expires_at < ?", [now])
    },

    /** the server's verdict on a run, with its input log */
    verdict(v: Verdict, payload: string): Statement[] {
      return [
        {
          sql: `UPDATE arash_runs SET status = 'verified', outcome = ?, claimed_score = ?, score = ?, feathers = ?, life_left = ?, objective_left = ?, people_saved = ?, range_px = ?,
                waves = ?, ticks = ?, shots = ?, hits = ?, heads = ?, trues = ?, kills = ?, combo_max = ?, wall_ms = ?, input_events = ?, input_sha256 = ?, verified_at = ? WHERE id = ?`,
          args: [v.outcome, v.claimed, v.score, v.feathers, v.life, v.objective, v.people, v.range, v.waves, v.ticks, v.shots, v.hits, v.heads, v.trues, v.kills, v.comboMax, v.wallMs, v.events, v.sha, v.now, v.runId],
        },
        {
          sql: 'INSERT INTO arash_run_inputs (run_id, events, sha256, payload, created_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT (run_id) DO NOTHING',
          args: [v.runId, v.events, v.sha, payload, v.now],
        },
      ]
    },
    /** folds a verified run into the player's best of that stage */
    foldProgress(playerId: number, stageKey: string, difficulty: string, v: Verdict): Statement {
      const win = v.outcome === 'win' ? 1 : 0
      const best = (col: string) => `${col} = CASE WHEN excluded.${col} > arash_progress.${col} THEN excluded.${col} ELSE arash_progress.${col} END`
      return {
        sql: `INSERT INTO arash_progress (player_id, stage_key, difficulty, feathers, best_score, best_run_id, best_life, best_objective, best_range, best_ticks, people_saved, plays, wins, first_won_at, last_played_at, created_at)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?)
              ON CONFLICT (player_id, stage_key, difficulty) DO UPDATE SET
                best_run_id = CASE WHEN excluded.best_score > arash_progress.best_score THEN excluded.best_run_id ELSE arash_progress.best_run_id END,
                best_ticks = CASE WHEN excluded.best_ticks IS NOT NULL AND (arash_progress.best_ticks IS NULL OR excluded.best_ticks < arash_progress.best_ticks) THEN excluded.best_ticks ELSE arash_progress.best_ticks END,
                feathers = arash_progress.feathers | excluded.feathers,
                ${best('best_score')}, ${best('best_life')}, ${best('best_objective')}, ${best('best_range')}, ${best('people_saved')},
                plays = arash_progress.plays + 1, wins = arash_progress.wins + excluded.wins,
                first_won_at = COALESCE(arash_progress.first_won_at, excluded.first_won_at), last_played_at = excluded.last_played_at`,
        args: [playerId, stageKey, difficulty, v.feathers, v.score, v.runId, win ? v.life : 0, win ? v.objective : 0, v.range, win ? v.ticks : null, win ? v.people : 0, win, win ? v.now : null, v.now, v.now],
      }
    },
    /** the player's running totals, taken again from their progress */
    foldPlayer(playerId: number, v: Verdict): Statement {
      return {
        sql: `UPDATE arash_players SET runs = runs + 1, wins = wins + ?, kills = kills + ?, shots = shots + ?, hits = hits + ?, play_ms = play_ms + ?, last_played_at = ?,
              feathers_earned = (SELECT COALESCE(SUM((feathers & 1) + ((feathers / 2) & 1) + ((feathers / 4) & 1)), 0) FROM arash_progress WHERE player_id = ?),
              total_score = (SELECT COALESCE(SUM(best_score), 0) FROM arash_progress WHERE player_id = ?),
              best_range = (SELECT COALESCE(MAX(best_range), 0) FROM arash_progress WHERE player_id = ?)
              WHERE id = ?`,
        args: [v.outcome === 'win' ? 1 : 0, v.kills, v.shots, v.hits, Math.round(v.ticks * 1000 / 60), v.now, playerId, playerId, playerId, playerId],
      }
    },
    /** keeps the higher score on a board */
    stand(board: string, period: string, playerId: number, score: number, runId: number, now: number): Statement {
      return {
        sql: `INSERT INTO arash_standings (board_key, period_key, player_id, score, run_id, achieved_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)
              ON CONFLICT (board_key, period_key, player_id) DO UPDATE SET score = excluded.score, run_id = excluded.run_id, achieved_at = excluded.achieved_at
              WHERE excluded.score > arash_standings.score`,
        args: [board, period, playerId, score, runId, now, now],
      }
    },
    /** the board of all stages together: the sum of a player's bests */
    standTotal(playerId: number, now: number): Statement {
      return {
        sql: `INSERT INTO arash_standings (board_key, period_key, player_id, score, achieved_at, created_at)
              SELECT 'total', 'all', id, total_score, CAST(? AS BIGINT), CAST(? AS BIGINT) FROM arash_players WHERE id = ? AND total_score > 0
              ON CONFLICT (board_key, period_key, player_id) DO UPDATE SET score = excluded.score, achieved_at = excluded.achieved_at
              WHERE excluded.score > arash_standings.score`,
        args: [now, now, playerId],
      }
    },
    /** one more level of an owned thing, only when the ledger line that pays for it exists */
    levelUp(playerId: number, kind: string, itemKey: string, level: number, idem: string, now: number): Statement {
      return {
        sql: `INSERT INTO arash_inventory (player_id, kind, item_key, level, qty, source, created_at)
              SELECT CAST(? AS BIGINT), CAST(? AS TEXT), CAST(? AS TEXT), CAST(? AS BIGINT), 1, 'feathers', CAST(? AS BIGINT) WHERE EXISTS (SELECT 1 FROM arash_ledger WHERE idem_key = ?)
              ON CONFLICT (player_id, kind, item_key) DO UPDATE SET level = CASE WHEN excluded.level > arash_inventory.level THEN excluded.level ELSE arash_inventory.level END`,
        args: [playerId, kind, itemKey, level, now, idem],
      }
    },
    async hasLine(idem: string): Promise<boolean> {
      return !!(await db.get<Row>('SELECT 1 AS x FROM arash_ledger WHERE idem_key = ?', [idem]))
    },

    async board(board: string, period: string, limit: number): Promise<BoardLine[]> {
      return (await db.all<Row>(
        `SELECT p.user_id, u.display_name, s.score, s.achieved_at, p.feathers_earned FROM arash_standings s
         JOIN arash_players p ON p.id = s.player_id JOIN users u ON u.id = p.user_id
         WHERE s.board_key = ? AND s.period_key = ? AND p.standing = 'ok' AND p.deleted_at IS NULL AND u.blocked = 0
         ORDER BY s.score DESC, s.achieved_at, s.id LIMIT ?`, [board, period, limit],
      )).map((r) => ({ userId: n(r.user_id), name: r.display_name == null ? null : String(r.display_name), score: n(r.score), at: n(r.achieved_at), feathers: n(r.feathers_earned) }))
    },
    /** the player's own score on a board and how many stand above it */
    async place(board: string, period: string, playerId: number): Promise<{ score: number; rank: number } | null> {
      const mine = await db.get<Row>('SELECT score, achieved_at FROM arash_standings WHERE board_key = ? AND period_key = ? AND player_id = ?', [board, period, playerId])
      if (!mine) return null
      const above = await db.get<Row>(
        `SELECT COUNT(*) AS n FROM arash_standings s JOIN arash_players p ON p.id = s.player_id JOIN users u ON u.id = p.user_id
         WHERE s.board_key = ? AND s.period_key = ? AND p.standing = 'ok' AND u.blocked = 0 AND (s.score > ? OR (s.score = ? AND s.achieved_at < ?))`,
        [board, period, n(mine.score), n(mine.score), n(mine.achieved_at)])
      return { score: n(mine.score), rank: n(above?.n) + 1 }
    },
    async upsertRuleset(version: number, engine: number, now: number): Promise<void> {
      await db.run('INSERT INTO arash_rulesets (version, engine_version, released_at, created_at) VALUES (?, ?, ?, ?) ON CONFLICT (version) DO NOTHING', [version, engine, now, now])
    },
  }
}
export type ArashStore = ReturnType<typeof arashStore>
