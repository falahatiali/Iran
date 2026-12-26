/* PostgreSQL behind the `Store` port (./store.ts). One pool per database address and schema, shared by every module
 * of the process. The SQL it is handed uses `?` placeholders; they become $1…$n here, outside string literals.
 * 64-bit integers and numerics come back as JavaScript numbers (every number the site keeps fits in 53 bits: ids,
 * counts and epoch milliseconds). */
import type pg from 'pg'
import type { PgConfig } from './connection'
import type { Statement, Store } from './store'
import { traced } from '../observability/db'

/* The driver is loaded when the first PostgreSQL store is opened, never at import: the files that import this one
 * are also read by the browser build, and a driver named at the top would be pulled into the reader's page. */
let driver: Promise<typeof pg> | null = null
function loadDriver(): Promise<typeof pg> {
  driver ??= import('pg').then((m) => {
    const d = (m as unknown as { default?: typeof pg }).default ?? (m as unknown as typeof pg)
    // int8 (20), numeric (1700): as numbers, not strings
    d.types.setTypeParser(20, (v: string) => Number(v))
    d.types.setTypeParser(1700, (v: string) => Number(v))
    return d
  })
  return driver
}

/** `?` to `$n`, leaving quoted text and quoted names alone */
export function numbered(sql: string): string {
  let n = 0, out = '', i = 0
  while (i < sql.length) {
    const c = sql[i]
    if (c === "'" || c === '"') {
      let j = i + 1
      while (j < sql.length) { if (sql[j] === c) { if (sql[j + 1] === c) { j += 2; continue } break } j++ }
      out += sql.slice(i, j + 1); i = j + 1
    } else if (c === '?') { out += `$${++n}`; i++ } else { out += c; i++ }
  }
  return out
}

/** what the driver cannot send as it is: a flag is stored as 0/1, a missing value as NULL */
const param = (v: unknown) => (v === undefined ? null : typeof v === 'boolean' ? (v ? 1 : 0) : typeof v === 'bigint' ? Number(v) : v)
const params = (args?: unknown[]) => (args ?? []).map(param)

export const SCHEMA_RE = /^[a-z][a-z0-9_]{0,30}$/

export function poolOptions(c: PgConfig, schema: string): pg.PoolConfig {
  if (!SCHEMA_RE.test(schema)) throw new Error(`Bad schema name "${schema}"`)
  return {
    ...(c.url ? { connectionString: c.url } : { host: c.host, port: c.port, database: c.database, user: c.user, password: c.password }),
    ssl: c.ssl ? { rejectUnauthorized: true } : undefined,
    max: c.max,
    // an idle pool must not hold a script or a test run open; the server's own listener keeps the server alive
    allowExitOnIdle: true,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
    // a query that hangs must not hold a request for ever; the lock wait is short so nothing queues behind a migration
    statement_timeout: 30_000,
    lock_timeout: 10_000,
    idle_in_transaction_session_timeout: 60_000,
    application_name: 'iran-history',
    options: `-c search_path=${schema}`,
  }
}

export interface PgStore extends Store { readonly pool: pg.Pool; readonly schema: string }

const pools = new Map<string, Promise<PgStore>>()
const keyOf = (c: PgConfig, schema: string) => `${c.url ?? `${c.host}:${c.port}/${c.database}/${c.user}`}#${schema}`

/** The store of one schema. `migrate` runs once per pool, before the store is handed out. */
export function openPgStore(c: PgConfig, opts: { schema?: string; migrate?: (store: PgStore) => Promise<void> } = {}): Promise<PgStore> {
  const schema = opts.schema ?? 'public'
  const key = keyOf(c, schema)
  let p = pools.get(key)
  if (!p) {
    p = (async () => {
      const pool = new (await loadDriver()).Pool(poolOptions(c, schema))
      // an idle connection dropped by the server must not crash the process
      pool.on('error', () => undefined)
      const store = wrap(pool, schema, () => { pools.delete(key) })
      try {
        if (schema !== 'public') await pool.query(`CREATE SCHEMA IF NOT EXISTS ${schema}`)
        await opts.migrate?.(store)
      } catch (e) { pools.delete(key); await pool.end().catch(() => undefined); throw e }
      return store
    })()
    pools.set(key, p)
    p.catch(() => { pools.delete(key) })
  }
  return p
}

function wrap(pool: pg.Pool, schema: string, onClose: () => void): PgStore {
  let closed = false
  const store: PgStore = {
    dialect: 'pgsql', pool, schema,
    async all<T>(sql: string, args?: unknown[]) { return (await traced('postgresql', sql, () => pool.query(numbered(sql), params(args)))).rows as T[] },
    async get<T>(sql: string, args?: unknown[]) { return ((await traced('postgresql', sql, () => pool.query(numbered(sql), params(args)))).rows[0] as T | undefined) ?? null },
    async run(sql, args) { return (await traced('postgresql', sql, () => pool.query(numbered(sql), params(args)))).rowCount ?? 0 },
    tx(stmts: Statement[]) {
      return traced('postgresql', stmts.length === 1 ? stmts[0]!.sql : `BEGIN /* ${stmts.length} statements */`, async () => {
        const client = await pool.connect()
        try {
          await client.query('BEGIN')
          for (const s of stmts) await client.query(numbered(s.sql), params(s.args))
          await client.query('COMMIT')
        } catch (e) {
          await client.query('ROLLBACK').catch(() => undefined)
          throw e
        } finally { client.release() }
      })
    },
    // autovacuum and the checkpointer do this work on their own
    async maintain() { /* nothing to do */ },
    async sizeBytes() {
      try { return Number((await pool.query('SELECT pg_database_size(current_database()) AS n')).rows[0]?.n ?? 0) } catch { return 0 }
    },
    async close() { if (closed) return; closed = true; onClose(); await pool.end().catch(() => undefined) },
  }
  return store
}
