/* The memorial store, apart from the content and the readers' data: its own SQLite file (engage.db), or its own
 * schema (`engage`) of the PostgreSQL database when DB_CONNECTION=pgsql. The SQL is the same on both. */
import type { MemorialRepo, Suggestion, SuggestionStatus } from './types'
import { readerDbUrl } from '../db/paths'
import { readConnection } from '../db/connection'
import { openPgStore } from '../db/pg'
import type { Migration } from '../db/ddl'
import type { Store } from '../db/store'
import { migrate, openStore } from '../comments/storage/sqlite/client'

export const ENGAGE_MIGRATIONS: Migration[] = [{
  version: 'e0001_memorial',
  up: `
CREATE TABLE candles (person_id TEXT PRIMARY KEY, count INTEGER NOT NULL DEFAULT 0);
CREATE TABLE candle_marks (mark TEXT PRIMARY KEY, at INTEGER NOT NULL);
CREATE INDEX candle_marks_at ON candle_marks (at);
CREATE TABLE suggestions (id INTEGER PRIMARY KEY, kind TEXT NOT NULL, person_id TEXT, page TEXT NOT NULL, body TEXT NOT NULL,
  source_url TEXT, created_at INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'pending', reviewed_at INTEGER);
CREATE INDEX suggestions_status ON suggestions (status, created_at);
CREATE TABLE rate_events (bucket TEXT NOT NULL, at INTEGER NOT NULL);
CREATE INDEX rate_events_bucket ON rate_events (bucket, at)`,
}]

export const engageDbUrl = (env: NodeJS.ProcessEnv = process.env): string => readerDbUrl('engage', env)
/** the schema of the memorial in PostgreSQL: `engage`, or beside a named DB_SCHEMA */
export const engageSchema = (env: NodeJS.ProcessEnv = process.env) => (env.DB_SCHEMA?.trim() ? `${env.DB_SCHEMA.trim()}_engage` : 'engage')

export async function openEngageStore(env: NodeJS.ProcessEnv = process.env): Promise<Store> {
  const c = readConnection(env)
  if (c.dialect === 'pgsql') return openPgStore(c.pg, { schema: engageSchema(env), migrate: (s) => migrate(s, ENGAGE_MIGRATIONS) })
  return openStore(engageDbUrl(env), ENGAGE_MIGRATIONS)
}
export const openMemorialRepo = async (env: NodeJS.ProcessEnv = process.env): Promise<MemorialRepo> => sqlRepo(await openEngageStore(env))
/** a memorial store in the SQLite file `url` names */
export const sqliteRepo = async (url: string): Promise<MemorialRepo> => sqlRepo(await openStore(url, ENGAGE_MIGRATIONS))

type Row = Record<string, unknown>
const toSuggestion = (r: Row): Suggestion => ({
  id: Number(r.id), kind: r.kind as Suggestion['kind'], personId: r.person_id == null ? null : String(r.person_id), page: String(r.page),
  body: String(r.body), sourceUrl: r.source_url == null ? null : String(r.source_url), createdAt: Number(r.created_at),
  status: r.status as SuggestionStatus, reviewedAt: r.reviewed_at == null ? null : Number(r.reviewed_at),
})

export function sqlRepo(db: Store): MemorialRepo {
  return {
    candles: {
      async counts(ids) {
        const out: Record<string, number> = Object.fromEntries(ids.map((id) => [id, 0]))
        if (!ids.length) return out
        for (const row of await db.all<Row>(`SELECT person_id, count FROM candles WHERE person_id IN (${ids.map(() => '?').join(',')})`, [...ids])) out[String(row.person_id)] = Number(row.count)
        return out
      },
      async total() { return Number((await db.get<Row>('SELECT COALESCE(SUM(count), 0) AS n FROM candles'))?.n ?? 0) },
      async light(id, mark, at) {
        // the mark is the gate: only the call that wrote it adds to the count, so a candle is never counted twice
        if (!(await db.run('INSERT INTO candle_marks (mark, at) VALUES (?, ?) ON CONFLICT (mark) DO NOTHING', [mark, at]))) return false
        await db.run('INSERT INTO candles (person_id, count) VALUES (?, 1) ON CONFLICT (person_id) DO UPDATE SET count = candles.count + 1', [id])
        return true
      },
    },
    suggestions: {
      async create(x) {
        const r = await db.get<Row>('INSERT INTO suggestions (kind, person_id, page, body, source_url, created_at) VALUES (?,?,?,?,?,?) RETURNING id', [x.kind, x.personId, x.page, x.body, x.sourceUrl, x.createdAt])
        return Number(r!.id)
      },
      async list(status) {
        const rows = status ? await db.all<Row>('SELECT * FROM suggestions WHERE status = ? ORDER BY created_at, id', [status]) : await db.all<Row>('SELECT * FROM suggestions ORDER BY created_at, id')
        return rows.map(toSuggestion)
      },
      async setStatus(id, status, at) { return (await db.run('UPDATE suggestions SET status = ?, reviewed_at = ? WHERE id = ?', [status, at, id])) > 0 },
    },
    rate: {
      async count(bucket, since) { return Number((await db.get<Row>('SELECT COUNT(*) AS c FROM rate_events WHERE bucket = ? AND at > ?', [bucket, since]))?.c ?? 0) },
      async hit(bucket, at) { await db.run('INSERT INTO rate_events (bucket, at) VALUES (?, ?)', [bucket, at]) },
    },
    async prune(before) {
      await db.tx([{ sql: 'DELETE FROM candle_marks WHERE at < ?', args: [before] }, { sql: 'DELETE FROM rate_events WHERE at < ?', args: [before] }])
      await db.maintain()
    },
  }
}
