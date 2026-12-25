/* The one port every reader-facing module talks to the database through. Two engines implement it: SQLite
 * (./../comments/storage/sqlite/client.ts, a local file) and PostgreSQL (./pg.ts). Which one runs is one line of the
 * environment, DB_CONNECTION (see ./connection.ts and docs/database.md).
 *
 * SQL written against this port stays inside what both engines read the same way: `?` placeholders, COALESCE,
 * CASE, `INSERT … ON CONFLICT`, RETURNING, integer time in milliseconds. The few places where the engines differ
 * ask `dialect` (the helpers below), so no module names an engine. */

export type Dialect = 'sqlite' | 'pgsql'

export interface Statement { sql: string; args?: unknown[] }

export interface Store {
  readonly dialect: Dialect
  all<T>(sql: string, args?: unknown[]): Promise<T[]>
  get<T>(sql: string, args?: unknown[]): Promise<T | null>
  /** returns the number of rows changed */
  run(sql: string, args?: unknown[]): Promise<number>
  /** runs statements atomically */
  tx(stmts: Statement[]): Promise<void>
  /** the engine's own upkeep (planner statistics, write-ahead log); never throws */
  maintain(): Promise<void>
  /** the size of the database in bytes, 0 when the engine cannot say */
  sizeBytes(): Promise<number>
  close(): void | Promise<void>
}

/** `a LIKE ?` that ignores case in both engines (SQLite's LIKE already does for ASCII; PostgreSQL's does not) */
export const likeOp = (d: Dialect) => (d === 'pgsql' ? 'ILIKE' : 'LIKE')

/** the larger / smaller of two values that are not NULL, in SQL both engines read */
export const greater = (a: string, b: string) => `CASE WHEN ${a} > ${b} THEN ${a} ELSE ${b} END`
export const lesser = (a: string, b: string) => `CASE WHEN ${a} < ${b} THEN ${a} ELSE ${b} END`

/** `YYYY-MM-DD` of a time in epoch milliseconds, shifted by `offsetMs` (a fixed zone), as a SQL expression */
export const dayOf = (d: Dialect, ms: string, offsetMs: number) => (d === 'pgsql'
  ? `to_char(to_timestamp((${ms} + ${offsetMs}) / 1000.0) AT TIME ZONE 'UTC', 'YYYY-MM-DD')`
  : `date((${ms} + ${offsetMs}) / 1000, 'unixepoch')`)

/** two small numbers as «MM-DD» */
export const monthDay = (d: Dialect, m: string, day: string) => (d === 'pgsql' ? `lpad(${m}::text, 2, '0') || '-' || lpad(${day}::text, 2, '0')` : `printf('%02d-%02d', ${m}, ${day})`)
