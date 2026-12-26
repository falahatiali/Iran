/* The comments store: its own SQLite file, apart from the content database.
 * The content database is rebuilt and reseeded on every build and boot; readers' accounts and
 * comments must never be, so they live in a separate file on the same persistent volume. */
import path from 'node:path'
import fs from 'node:fs'
import { createClient, type Client, type InValue } from '@libsql/client'
import { MIGRATIONS } from './schema'
import { readerDbUrl } from '../../../db/paths'
import { statementsFor, type Migration } from '../../../db/ddl'
import type { Store } from '../../../db/store'
import { traced } from '../../../observability/db'

export type { Store }

export const commentsDbUrl = (env: NodeJS.ProcessEnv = process.env): string => readerDbUrl('comments', env)

/** `migrations`: the schema this file holds; the readers' own by default */
export async function openStore(url: string, migrations: Migration[] = MIGRATIONS): Promise<Store> {
  if (url.startsWith('file:') && !url.includes(':memory:')) fs.mkdirSync(path.dirname(url.slice(5)), { recursive: true })
  const client: Client = createClient({ url })
  // WAL lets the old and the new container read during a blue/green switch; busy_timeout waits out a writer.
  if (!url.includes(':memory:')) await client.execute('PRAGMA journal_mode = WAL').catch(() => undefined)
  await client.execute('PRAGMA busy_timeout = 5000')
  await client.execute('PRAGMA foreign_keys = ON')
  // after a checkpoint the write-ahead log file shrinks back to at most 8 MB instead of keeping its largest size
  await client.execute('PRAGMA journal_size_limit = 8388608').catch(() => undefined)
  const store: Store = {
    dialect: 'sqlite',
    async all<T>(sql: string, args: unknown[] = []) {
      const r = await traced('sqlite', sql, () => client.execute({ sql, args: args as InValue[] }))
      return r.rows.map((row) => ({ ...row }) as T)
    },
    async get<T>(sql: string, args: unknown[] = []) {
      return (await store.all<T>(sql, args))[0] ?? null
    },
    async run(sql, args = []) {
      return (await traced('sqlite', sql, () => client.execute({ sql, args: args as InValue[] }))).rowsAffected
    },
    async tx(stmts) {
      await traced('sqlite', stmts.length === 1 ? stmts[0]!.sql : `BEGIN /* ${stmts.length} statements */`, () => client.batch(stmts.map((s) => ({ sql: s.sql, args: (s.args ?? []) as InValue[] })), 'write'))
    },
    async maintain() {
      // optimize refreshes the planner's statistics only where they have gone stale; a passive checkpoint moves the
      // write-ahead log into the main file without ever waiting on a reader or a writer
      await client.execute('PRAGMA optimize').catch(() => undefined)
      await client.execute('PRAGMA wal_checkpoint(PASSIVE)').catch(() => undefined)
    },
    async sizeBytes() {
      try {
        const n = async (sql: string) => Number(Object.values((await client.execute(sql)).rows[0] ?? { n: 0 })[0] ?? 0)
        return (await n('PRAGMA page_count')) * (await n('PRAGMA page_size'))
      } catch { return 0 }
    },
    close() { client.close() },
  }
  await migrate(store, migrations)
  return store
}

export async function migrate(store: Store, migrations: Migration[] = MIGRATIONS) {
  await store.run('CREATE TABLE IF NOT EXISTS schema_migrations (version TEXT PRIMARY KEY, applied_at TEXT NOT NULL)')
  const done = new Set((await store.all<{ version: string }>('SELECT version FROM schema_migrations')).map((r) => r.version))
  for (const m of migrations) {
    if (done.has(m.version)) continue
    const stmts: { sql: string; args?: unknown[] }[] = statementsFor(m, store.dialect).map((sql) => ({ sql }))
    stmts.push({ sql: 'INSERT INTO schema_migrations VALUES (?, ?)', args: [m.version, new Date().toISOString().slice(0, 19).replace('T', ' ')] })
    try {
      await store.tx(stmts)
    } catch (e) {
      // another process (the other blue/green container) may have applied it first
      const now = await store.get('SELECT version FROM schema_migrations WHERE version = ?', [m.version])
      if (!now) throw e
    }
  }
}
