/* The readers' database, opened once per process on whichever engine DB_CONNECTION names. Every module that keeps
 * readers' data (accounts, the arena, duels, the cup, game statistics, campaigns) takes its store from here. */
import { commentsDbUrl, migrate, openStore } from '../comments/storage/sqlite/client'
import { readConnection } from './connection'
import { openPgStore } from './pg'
import type { Store } from './store'

/** PostgreSQL: the connection the environment names (DB_URL, or DB_HOST and its companions); DB_SCHEMA picks the
 * schema, `public` by default. The schema is brought up to date before the store is handed out. */
export async function openPgReaders(env: NodeJS.ProcessEnv = process.env): Promise<Store> {
  const c = readConnection({ ...env, DB_CONNECTION: 'pgsql' })
  if (c.dialect !== 'pgsql') throw new Error('unreachable')
  return openPgStore(c.pg, { schema: env.DB_SCHEMA?.trim() || 'public', migrate: (s) => migrate(s) })
}

export function openReaders(env: NodeJS.ProcessEnv = process.env): Promise<Store> {
  return readConnection(env).dialect === 'pgsql' ? openPgReaders(env) : openStore(commentsDbUrl(env))
}
