/* The memorial store: its own SQLite file (engage.db), apart from the content and comments databases. */
import fs from 'node:fs'
import path from 'node:path'
import { createClient, type Client, type InValue } from '@libsql/client'
import type { MemorialRepo, Suggestion, SuggestionStatus } from './types'

const MIGRATIONS: { version: string; up: string[] }[] = [{
  version: 'e0001_memorial',
  up: [
    'CREATE TABLE candles (person_id TEXT PRIMARY KEY, count INTEGER NOT NULL DEFAULT 0)',
    'CREATE TABLE candle_marks (mark TEXT PRIMARY KEY, at INTEGER NOT NULL)',
    'CREATE INDEX candle_marks_at ON candle_marks (at)',
    `CREATE TABLE suggestions (id INTEGER PRIMARY KEY, kind TEXT NOT NULL, person_id TEXT, page TEXT NOT NULL, body TEXT NOT NULL,
      source_url TEXT, created_at INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'pending', reviewed_at INTEGER)`,
    'CREATE INDEX suggestions_status ON suggestions (status, created_at)',
    'CREATE TABLE rate_events (bucket TEXT NOT NULL, at INTEGER NOT NULL)',
    'CREATE INDEX rate_events_bucket ON rate_events (bucket, at)',
  ],
}]

export function engageDbUrl(env: NodeJS.ProcessEnv = process.env): string {
  if (env.ENGAGE_DATABASE_URL) return env.ENGAGE_DATABASE_URL
  const main = env.DATABASE_URL
  if (main?.startsWith('file:')) return `file:${path.join(path.dirname(main.slice(5)), 'engage.db')}`
  return `file:${path.resolve(process.cwd(), 'data/engage.db')}`
}

type Row = Record<string, unknown>
const toSuggestion = (r: Row): Suggestion => ({
  id: Number(r.id), kind: r.kind as Suggestion['kind'], personId: r.person_id == null ? null : String(r.person_id), page: String(r.page),
  body: String(r.body), sourceUrl: r.source_url == null ? null : String(r.source_url), createdAt: Number(r.created_at),
  status: r.status as SuggestionStatus, reviewedAt: r.reviewed_at == null ? null : Number(r.reviewed_at),
})

export async function sqliteRepo(url: string): Promise<MemorialRepo> {
  if (url.startsWith('file:') && !url.includes(':memory:')) fs.mkdirSync(path.dirname(url.slice(5)), { recursive: true })
  const db: Client = createClient({ url })
  if (!url.includes(':memory:')) await db.execute('PRAGMA journal_mode = WAL').catch(() => undefined)
  await db.execute('PRAGMA busy_timeout = 5000')
  const q = async (sql: string, args: unknown[] = []) => db.execute({ sql, args: args as InValue[] })
  await q('CREATE TABLE IF NOT EXISTS schema_migrations (version TEXT PRIMARY KEY, applied_at TEXT NOT NULL)')
  const done = new Set((await q('SELECT version FROM schema_migrations')).rows.map((r) => String(r.version)))
  for (const m of MIGRATIONS) {
    if (done.has(m.version)) continue
    try {
      await db.batch([...m.up.map((sql) => ({ sql })), { sql: "INSERT INTO schema_migrations VALUES (?, datetime('now'))", args: [m.version] }], 'write')
    } catch (e) {
      // the other blue/green container may have applied it first
      if (!(await q('SELECT 1 FROM schema_migrations WHERE version = ?', [m.version])).rows.length) throw e
    }
  }
  return {
    candles: {
      async counts(ids) {
        const out: Record<string, number> = Object.fromEntries(ids.map((id) => [id, 0]))
        if (!ids.length) return out
        const r = await q(`SELECT person_id, count FROM candles WHERE person_id IN (${ids.map(() => '?').join(',')})`, [...ids])
        for (const row of r.rows) out[String(row.person_id)] = Number(row.count)
        return out
      },
      async total() { return Number((await q('SELECT COALESCE(SUM(count), 0) AS n FROM candles')).rows[0]?.n ?? 0) },
      async light(id, mark, at) {
        const r = await db.batch([
          { sql: 'INSERT INTO candle_marks (mark, at) VALUES (?, ?) ON CONFLICT (mark) DO NOTHING', args: [mark, at] },
          { sql: 'INSERT INTO candles (person_id, count) SELECT ?, 1 WHERE changes() > 0 ON CONFLICT (person_id) DO UPDATE SET count = count + 1', args: [id] },
        ], 'write')
        return r[0].rowsAffected > 0
      },
    },
    suggestions: {
      async create(s) {
        const r = await q('INSERT INTO suggestions (kind, person_id, page, body, source_url, created_at) VALUES (?,?,?,?,?,?)', [s.kind, s.personId, s.page, s.body, s.sourceUrl, s.createdAt])
        return Number(r.lastInsertRowid)
      },
      async list(status) {
        const r = status ? await q('SELECT * FROM suggestions WHERE status = ? ORDER BY created_at', [status]) : await q('SELECT * FROM suggestions ORDER BY created_at')
        return r.rows.map((row) => toSuggestion({ ...row }))
      },
      async setStatus(id, status, at) { return (await q('UPDATE suggestions SET status = ?, reviewed_at = ? WHERE id = ?', [status, at, id])).rowsAffected > 0 },
    },
    rate: {
      async count(bucket, since) { return Number((await q('SELECT COUNT(*) AS c FROM rate_events WHERE bucket = ? AND at > ?', [bucket, since])).rows[0]?.c ?? 0) },
      async hit(bucket, at) { await q('INSERT INTO rate_events (bucket, at) VALUES (?, ?)', [bucket, at]) },
    },
    async prune(before) {
      await db.batch([{ sql: 'DELETE FROM candle_marks WHERE at < ?', args: [before] }, { sql: 'DELETE FROM rate_events WHERE at < ?', args: [before] }], 'write')
      await db.execute('PRAGMA optimize').catch(() => undefined)
    },
  }
}
