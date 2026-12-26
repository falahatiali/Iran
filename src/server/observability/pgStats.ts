/* Postgres' own health numbers, read by the site itself and sent with its other metrics: connections by state, locks
 * waiting, the longest running query, commits and rollbacks, cache hits, deadlocks, temp files, checkpoints and the
 * database size. (Vector's postgresql_metrics source was tried first; it asks for pg_stat_bgwriter columns that
 * Postgres 17 and 18 moved to pg_stat_checkpointer, and fails on every scrape.) `postgresql.up` is 1 when the queries
 * answered and 0 when they did not: the "Postgres is down" alert reads it.
 *
 * Read-only, five tiny catalog queries at most once every `everyMs`, straight on the pool (so they do not show up as
 * the site's own query timings). Never throws. */
import type { MetricPoint } from './otlp'

export interface PgQuerier { query(sql: string): Promise<{ rows: Array<Record<string, unknown>> }> }

const num = (v: unknown) => { const n = Number(v); return Number.isFinite(n) ? n : 0 }

export function createPgStats(pool: PgQuerier, o: { startMs: number; now?: () => number; everyMs?: number; timeoutMs?: number }) {
  const now = o.now ?? Date.now
  const everyMs = o.everyMs ?? 30_000
  let lastAt = -Infinity
  let last: MetricPoint[] = []

  const guarded = <T,>(p: Promise<T>) => Promise.race([p, new Promise<never>((_, rej) => setTimeout(() => rej(new Error('timed out')), o.timeoutMs ?? 4000).unref?.())])

  async function read(): Promise<MetricPoint[]> {
    const db = (await guarded(pool.query(
      `SELECT numbackends, xact_commit, xact_rollback, blks_read, blks_hit, deadlocks, temp_files, temp_bytes, conflicts,
              pg_database_size(datname) AS size, current_setting('max_connections')::int AS max_conn
         FROM pg_stat_database WHERE datname = current_database()`))).rows[0] ?? {}
    const states = (await guarded(pool.query(
      `SELECT coalesce(state, 'background') AS state, count(*)::int AS n FROM pg_stat_activity WHERE datname = current_database() GROUP BY 1`))).rows
    const waiting = num((await guarded(pool.query(`SELECT count(*)::int AS n FROM pg_locks WHERE NOT granted`))).rows[0]?.n)
    const longest = num((await guarded(pool.query(
      `SELECT coalesce(max(extract(epoch FROM now() - query_start)), 0) AS s FROM pg_stat_activity
        WHERE datname = current_database() AND state = 'active' AND pid <> pg_backend_pid()`))).rows[0]?.s)
    let cp: Record<string, unknown> = {}
    try { cp = (await guarded(pool.query(`SELECT num_timed, num_requested FROM pg_stat_checkpointer`))).rows[0] ?? {} } catch {
      try { const r = (await guarded(pool.query(`SELECT checkpoints_timed AS num_timed, checkpoints_req AS num_requested FROM pg_stat_bgwriter`))).rows[0] ?? {}; cp = r } catch { /* the view differs on this version: no checkpoint numbers */ }
    }
    const s = o.startMs
    const g = (name: string, value: number, unit: string, attrs?: Record<string, string>): MetricPoint => ({ kind: 'gauge', name, value, unit, attrs })
    const c = (name: string, value: number, unit: string, attrs?: Record<string, string>): MetricPoint => ({ kind: 'sum', name, value, unit, attrs, startMs: s })
    const pts: MetricPoint[] = [
      g('postgresql.up', 1, '1'),
      g('postgresql.max_connections', num(db.max_conn), '{connection}'),
      g('postgresql.database.size', num(db.size), 'By'),
      g('postgresql.locks.waiting', waiting, '{lock}'),
      g('postgresql.query.longest_active', longest, 's'),
      c('postgresql.xact.commit', num(db.xact_commit), '{transaction}'),
      c('postgresql.xact.rollback', num(db.xact_rollback), '{transaction}'),
      c('postgresql.blocks.read', num(db.blks_read), '{block}'),
      c('postgresql.blocks.hit', num(db.blks_hit), '{block}'),
      c('postgresql.deadlocks', num(db.deadlocks), '{deadlock}'),
      c('postgresql.temp.files', num(db.temp_files), '{file}'),
      c('postgresql.temp.bytes', num(db.temp_bytes), 'By'),
      c('postgresql.conflicts', num(db.conflicts), '{conflict}'),
      ...states.map((r) => g('postgresql.connections', num(r.n), '{connection}', { state: String(r.state) })),
    ]
    if (cp.num_timed !== undefined) pts.push(c('postgresql.checkpoints', num(cp.num_timed), '{checkpoint}', { type: 'timed' }), c('postgresql.checkpoints', num(cp.num_requested), '{checkpoint}', { type: 'requested' }))
    return pts
  }

  return {
    /** the numbers to send now; between reads, the last ones. Never throws. */
    async collect(): Promise<MetricPoint[]> {
      if (now() - lastAt < everyMs) return last
      lastAt = now()
      try { last = await read() } catch { last = [{ kind: 'gauge', name: 'postgresql.up', value: 0, unit: '1' }] }
      return last
    },
  }
}
