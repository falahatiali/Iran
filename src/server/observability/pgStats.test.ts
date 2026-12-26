import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createPgStats, type PgQuerier } from './pgStats'

function fakePool(over: { failCheckpointer?: boolean; failAll?: boolean } = {}) {
  const asked: string[] = []
  const pool: PgQuerier = {
    async query(sql) {
      asked.push(sql)
      if (over.failAll) throw new Error('connection refused')
      if (sql.includes('pg_stat_database')) return { rows: [{ numbackends: 3, xact_commit: '100', xact_rollback: 2, blks_read: 10, blks_hit: 990, deadlocks: 0, temp_files: 1, temp_bytes: 2048, conflicts: 0, size: '123456', max_conn: 40 }] }
      if (sql.includes('FROM pg_stat_activity') && sql.includes('GROUP BY')) return { rows: [{ state: 'active', n: 1 }, { state: 'idle', n: 4 }] }
      if (sql.includes('pg_locks')) return { rows: [{ n: 0 }] }
      if (sql.includes('pg_stat_checkpointer')) { if (over.failCheckpointer) throw new Error('relation does not exist'); return { rows: [{ num_timed: 7, num_requested: 1 }] } }
      if (sql.includes('pg_stat_bgwriter')) return { rows: [{ num_timed: 5, num_requested: 2 }] }
      return { rows: [{ s: 1.5 }] }
    },
  }
  return { pool, asked }
}
const byName = (pts: ReturnType<ReturnType<typeof createPgStats>['collect']> extends Promise<infer T> ? T : never, name: string) => pts.filter((p) => p.name === name)

test('pg stats: the numbers, with postgresql.up = 1', async () => {
  const { pool } = fakePool()
  const pts = await createPgStats(pool, { startMs: 0, now: () => 0 }).collect()
  assert.equal(byName(pts, 'postgresql.up')[0]!.kind === 'gauge' && (byName(pts, 'postgresql.up')[0] as { value: number }).value, 1)
  assert.equal((byName(pts, 'postgresql.database.size')[0] as { value: number }).value, 123456)
  assert.equal((byName(pts, 'postgresql.max_connections')[0] as { value: number }).value, 40)
  assert.deepEqual(byName(pts, 'postgresql.connections').map((p) => p.attrs), [{ state: 'active' }, { state: 'idle' }])
  assert.deepEqual(byName(pts, 'postgresql.checkpoints').map((p) => (p as { value: number }).value), [7, 1])
  assert.equal((byName(pts, 'postgresql.query.longest_active')[0] as { value: number }).value, 1.5)
})

test('pg stats: Postgres 16 and older (no pg_stat_checkpointer) read pg_stat_bgwriter', async () => {
  const pts = await createPgStats(fakePool({ failCheckpointer: true }).pool, { startMs: 0, now: () => 0 }).collect()
  assert.deepEqual(byName(pts, 'postgresql.checkpoints').map((p) => (p as { value: number }).value), [5, 2])
  assert.equal((byName(pts, 'postgresql.up')[0] as { value: number }).value, 1)
})

test('pg stats: when the queries fail, only postgresql.up = 0 is sent, and nothing throws', async () => {
  const pts = await createPgStats(fakePool({ failAll: true }).pool, { startMs: 0, now: () => 0 }).collect()
  assert.equal(pts.length, 1)
  assert.equal(pts[0]!.name, 'postgresql.up')
  assert.equal((pts[0] as { value: number }).value, 0)
})

test('pg stats: it reads at most once per interval', async () => {
  const { pool, asked } = fakePool()
  let t = 0
  const s = createPgStats(pool, { startMs: 0, now: () => t, everyMs: 30_000 })
  await s.collect()
  const n = asked.length
  t = 10_000
  await s.collect()
  assert.equal(asked.length, n)
  t = 31_000
  await s.collect()
  assert.ok(asked.length > n)
})
