/* Backups of the readers' databases (comments.db: accounts, comments, passports; engage.db: candles, suggestions).
 * The content database is rebuilt from the repository on every start and needs none.
 *
 * A backup is `VACUUM INTO`: SQLite's own consistent copy of a live database, taken inside one read transaction, so
 * it is safe while the site is writing and with a write-ahead log. Each copy is checked (integrity_check) before it
 * gets its final name, and only the newest `keep` copies of each database stay. docs/BACKUP.md has the how-to. */
import fs from 'node:fs'
import path from 'node:path'
import { createClient } from '@libsql/client'
import { dbFilePath, readerDbUrl, type ReaderDb } from './paths'
import { readConnection } from './connection'

export interface BackupSource { name: string; file: string }
export interface BackupFile { name: string; file: string; at: number; bytes: number }
export type BackupOutcome =
  | { name: string; status: 'done'; file: string; bytes: number; removed: number }
  | { name: string; status: 'skipped'; reason: 'no-database' | 'recent' | 'low-disk' }
  | { name: string; status: 'failed'; error: unknown }

export interface BackupOptions {
  dir: string
  sources: BackupSource[]
  /** how many copies of each database stay */
  keep: number
  /** a database with a copy younger than this is left alone; 0 always copies */
  minAgeMs?: number
  now?: () => number
}

const stamp = (t: number) => new Date(t).toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z')
const NAME = /^([a-z][a-z0-9_]*)-(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z\.db$/

export function parseBackupName(fileName: string): { name: string; at: number } | null {
  const m = NAME.exec(fileName)
  if (!m) return null
  const at = Date.UTC(+m[2], +m[3] - 1, +m[4], +m[5], +m[6], +m[7])
  return Number.isFinite(at) ? { name: m[1], at } : null
}

/** every finished backup in `dir`, newest first */
export function listBackups(dir: string): BackupFile[] {
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir).flatMap((f) => {
    const parsed = parseBackupName(f)
    if (!parsed) return []
    const file = path.join(dir, f)
    return [{ ...parsed, file, bytes: fs.statSync(file).size }]
  }).sort((a, b) => b.at - a.at || a.name.localeCompare(b.name))
}

/** 'ok', or what SQLite found wrong with the file */
export async function verifyDatabase(file: string): Promise<string> {
  if (!fs.existsSync(file) || fs.statSync(file).size === 0) return 'missing or empty file'
  const db = createClient({ url: `file:${file}` })
  try {
    const rows = (await db.execute('PRAGMA integrity_check')).rows.map((r) => String(Object.values(r)[0]))
    return rows.length === 1 && rows[0] === 'ok' ? 'ok' : rows.slice(0, 5).join('; ') || 'no answer'
  } catch (e) {
    return e instanceof Error ? e.message : String(e)
  } finally { db.close() }
}

function freeBytes(dir: string): number | null {
  try { const s = fs.statfsSync(dir); return Number(s.bavail) * Number(s.bsize) } catch { return null }
}

async function copyOne(source: BackupSource, o: Required<Pick<BackupOptions, 'dir' | 'keep' | 'minAgeMs'>>, now: number): Promise<BackupOutcome> {
  const { name, file } = source
  if (!fs.existsSync(file)) return { name, status: 'skipped', reason: 'no-database' }
  const mine = () => listBackups(o.dir).filter((b) => b.name === name)
  const newest = mine()[0]
  if (o.minAgeMs > 0 && newest && now - newest.at < o.minAgeMs) return { name, status: 'skipped', reason: 'recent' }
  // the copy is never larger than the database and its log together; keep the same again free
  const need = (fs.statSync(file).size + (fs.existsSync(`${file}-wal`) ? fs.statSync(`${file}-wal`).size : 0)) * 2
  const free = freeBytes(o.dir)
  if (free != null && free < need) return { name, status: 'skipped', reason: 'low-disk' }

  const target = path.join(o.dir, `${name}-${stamp(now)}.db`)
  const tmp = `${target}.tmp-${process.pid}`
  const db = createClient({ url: `file:${file}` })
  try {
    fs.rmSync(tmp, { force: true })
    await db.execute('PRAGMA busy_timeout = 5000')
    await db.execute({ sql: 'VACUUM INTO ?', args: [tmp] })
  } catch (error) {
    fs.rmSync(tmp, { force: true })
    return { name, status: 'failed', error }
  } finally { db.close() }
  const health = await verifyDatabase(tmp)
  if (health !== 'ok') {
    fs.rmSync(tmp, { force: true })
    return { name, status: 'failed', error: new Error(`backup failed its integrity check: ${health}`) }
  }
  fs.chmodSync(tmp, 0o600)
  fs.renameSync(tmp, target)
  let removed = 0
  for (const old of mine().slice(Math.max(1, o.keep))) { fs.rmSync(old.file, { force: true }); removed++ }
  return { name, status: 'done', file: target, bytes: fs.statSync(target).size, removed }
}

export async function runBackups(options: BackupOptions): Promise<BackupOutcome[]> {
  const now = (options.now ?? Date.now)()
  fs.mkdirSync(options.dir, { recursive: true, mode: 0o700 })
  // a copy another run left half-written (a restart in the middle) is of no use to anyone
  for (const f of fs.readdirSync(options.dir)) {
    if (/\.db\.tmp-\d+$/.test(f) && now - fs.statSync(path.join(options.dir, f)).mtimeMs > 3600_000) fs.rmSync(path.join(options.dir, f), { force: true })
  }
  const out: BackupOutcome[] = []
  for (const s of options.sources) {
    out.push(await copyOne(s, { dir: options.dir, keep: options.keep, minAgeMs: options.minAgeMs ?? 0 }, now).catch((error: unknown) => ({ name: s.name, status: 'failed' as const, error })))
  }
  return out
}

/** Puts a backup in the place of a database. The site must be stopped: a running server keeps the old file open.
 * The database being replaced is not deleted; it is moved aside (with its log files) and its new path returned. */
export async function restoreBackup(q: { backup: string; target: string; now?: () => number }): Promise<{ setAside: string | null }> {
  const health = await verifyDatabase(q.backup)
  if (health !== 'ok') throw new Error(`refusing to restore: the backup failed its integrity check (${health})`)
  const tag = stamp((q.now ?? Date.now)())
  let setAside: string | null = null
  if (fs.existsSync(q.target)) {
    setAside = `${q.target}.before-restore-${tag}`
    fs.renameSync(q.target, setAside)
  }
  for (const ext of ['-wal', '-shm']) {
    if (fs.existsSync(q.target + ext)) fs.renameSync(q.target + ext, setAside ? setAside + ext : `${q.target}.before-restore-${tag}${ext}`)
  }
  fs.mkdirSync(path.dirname(q.target), { recursive: true })
  const tmp = `${q.target}.restoring-${process.pid}`
  fs.copyFileSync(q.backup, tmp)
  fs.chmodSync(tmp, 0o600)
  fs.renameSync(tmp, q.target)
  return { setAside }
}

export interface BackupConfig { enabled: boolean; dir: string; keep: number; sources: BackupSource[] }

const READER_DBS: ReaderDb[] = ['comments', 'engage']

const onPostgres = (env: NodeJS.ProcessEnv) => { try { return readConnection(env).dialect === 'pgsql' } catch { return false } }

/** Reads DB_BACKUP (on | off; on by default in production), DB_BACKUP_DIR (default: `backups` next to comments.db)
 * and DB_BACKUP_KEEP (default 14). Only databases that are local files are backed up: with DB_CONNECTION=pgsql the
 * readers' data is in PostgreSQL, whose own daily dump (docker-compose.db.yml) takes this place. */
export function backupConfig(env: NodeJS.ProcessEnv = process.env): BackupConfig {
  const sources = onPostgres(env) ? [] : READER_DBS.flatMap((name) => { const file = dbFilePath(readerDbUrl(name, env)); return file ? [{ name, file }] : [] })
  const flag = (env.DB_BACKUP ?? '').trim().toLowerCase()
  const enabled = sources.length > 0 && (flag === 'on' || (flag !== 'off' && env.NODE_ENV === 'production'))
  const keep = Number(env.DB_BACKUP_KEEP)
  const first = sources.find((s) => s.name === 'comments') ?? sources[0]
  return {
    enabled,
    dir: env.DB_BACKUP_DIR?.trim() ? path.resolve(env.DB_BACKUP_DIR.trim()) : path.join(first ? path.dirname(first.file) : path.resolve(process.cwd(), 'data'), 'backups'),
    keep: Number.isInteger(keep) && keep >= 1 && keep <= 365 ? keep : 14,
    sources,
  }
}
