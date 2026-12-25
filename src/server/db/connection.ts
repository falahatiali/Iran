/* Which database holds the readers' data: one line, as in Laravel.
 *
 *   DB_CONNECTION=sqlite     (default) the local files comments.db and engage.db
 *   DB_CONNECTION=pgsql      PostgreSQL, from DB_URL or from DB_HOST / DB_PORT / DB_DATABASE / DB_USERNAME / DB_PASSWORD
 *
 * The content database (iran.db: dynasties, rulers, events) is not part of this: it is rebuilt from the repository on
 * every build and boot, holds nothing of a reader, and stays a local SQLite file under any setting.
 * Adding an engine later: implement `Store` (./store.ts), name it here, make it pass the storage contract tests. */
import type { Dialect } from './store'

export interface PgConfig {
  url?: string
  host: string; port: number; database: string; user: string; password: string
  ssl: boolean
  /** most connections the pool opens */
  max: number
}
export type Connection = { dialect: 'sqlite' } | { dialect: 'pgsql'; pg: PgConfig }

const NAMES: Record<string, Dialect> = { sqlite: 'sqlite', pgsql: 'pgsql', postgres: 'pgsql', postgresql: 'pgsql' }

export function readConnection(env: NodeJS.ProcessEnv = process.env): Connection {
  const raw = (env.DB_CONNECTION ?? 'sqlite').trim().toLowerCase()
  const dialect = NAMES[raw]
  if (!dialect) throw new Error(`Unknown DB_CONNECTION "${raw}". Known: sqlite, pgsql`)
  if (dialect === 'sqlite') return { dialect }
  const port = Number(env.DB_PORT ?? 5432)
  const max = Number(env.DB_POOL_MAX ?? 10)
  const pg: PgConfig = {
    url: env.DB_URL?.trim() || undefined,
    host: env.DB_HOST?.trim() || '127.0.0.1',
    port: Number.isInteger(port) && port > 0 && port < 65536 ? port : 5432,
    database: env.DB_DATABASE?.trim() || 'iran',
    user: env.DB_USERNAME?.trim() || 'iran',
    password: env.DB_PASSWORD ?? '',
    ssl: /^(1|true|on|require)$/i.test(env.DB_SSL ?? ''),
    max: Number.isInteger(max) && max >= 1 && max <= 100 ? max : 10,
  }
  if (!pg.url && !pg.password) throw new Error('DB_CONNECTION=pgsql needs DB_PASSWORD (or DB_URL)')
  return { dialect, pg }
}

/** the same connection with every secret taken out, for a log line */
export function describeConnection(c: Connection): string {
  if (c.dialect === 'sqlite') return 'sqlite'
  if (c.pg.url) { try { const u = new URL(c.pg.url); return `pgsql ${u.hostname}:${u.port || 5432}${u.pathname}` } catch { return 'pgsql' } }
  return `pgsql ${c.pg.host}:${c.pg.port}/${c.pg.database}`
}
