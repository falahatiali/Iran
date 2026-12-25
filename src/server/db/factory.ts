import path from 'node:path'
import type { Repositories, SqlDriver } from './repositories'
import { createSqliteDriver, createSqlRepositories } from './sqlite'

/* The content database (iran.db) is rebuilt from the repository on every build and start, so it stays SQLite.
 * The readers' data is what DB_CONNECTION moves between SQLite and PostgreSQL: see ./readers.ts and docs/database.md. */
export type DbDriverName = 'sqlite'

export function dbConfig() {
  const driver = (process.env.DB_DRIVER ?? 'sqlite') as DbDriverName
  const url = process.env.DATABASE_URL ?? `file:${path.resolve(process.cwd(), 'data/iran.db')}`
  return { driver, url }
}

export function createDriver(): SqlDriver {
  const { driver, url } = dbConfig()
  switch (driver) {
    case 'sqlite': return createSqliteDriver(url)
    default: throw new Error(`DB_DRIVER=${String(driver)}: the content database is SQLite only; set DB_CONNECTION for the readers' data`)
  }
}

let repos: Repositories | null = null
/** Single entry point for business code. */
export function getRepositories(): Repositories {
  repos ??= createSqlRepositories(createDriver())
  return repos
}
