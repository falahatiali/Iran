/* Moves the readers' data from a SQLite file into PostgreSQL, and proves that nothing was lost on the way.
 *
 * Everything happens inside ONE PostgreSQL transaction: the copy, then the proof. The proof compares, for every
 * table, the number of rows and a digest of every value of every row on both sides. Only when every table matches
 * is the transaction committed; otherwise it is rolled back and PostgreSQL holds exactly what it held before.
 * The SQLite file is only ever read. So a move either happens whole and proven, or not at all, and can be run again.
 *
 * Both sides must already be at the same schema version (the stores are opened, and so migrated, by the caller).
 * Rows keep their ids; afterwards each identity counter is set past the highest id that was ever handed out. */
import { createHash } from 'node:crypto'
import type pg from 'pg'
import type { PgStore } from './pg'
import type { Store } from './store'

export interface Probe { name: string; sql: string; args?: unknown[] }
export interface TableReport { table: string; source: number; target: number; sourceDigest: string; targetDigest: string; ok: boolean }
export interface ProbeReport { name: string; source: number; target: number; ok: boolean }
export interface TransferReport {
  ok: boolean
  committed: boolean
  dryRun: boolean
  tables: TableReport[]
  probes: ProbeReport[]
  rows: number
  problems: string[]
}
export interface TransferOptions {
  /** copy and prove, then roll back: PostgreSQL is left untouched */
  dryRun?: boolean
  /** empty the target's tables first (inside the same transaction); without it a target that holds rows is refused */
  replace?: boolean
  /** scalar questions asked of both sides after the copy; the answers must be equal */
  probes?: Probe[]
  batch?: number
  log?: (line: string) => void
}

const SKIP = new Set(['schema_migrations'])
const ident = (name: string) => { if (!/^[a-z_][a-z0-9_]*$/i.test(name)) throw new Error(`Unexpected name "${name}"`); return `"${name}"` }

const norm = (v: unknown): string | null => {
  if (v == null) return null
  if (typeof v === 'number' || typeof v === 'bigint') return String(v)
  if (v instanceof Uint8Array) return `x${Buffer.from(v).toString('hex')}`
  if (v instanceof ArrayBuffer) return `x${Buffer.from(v).toString('hex')}`
  return String(v)
}
const M = 1n << 256n
/** a digest of a set of rows that does not depend on their order: the sum of the SHA-256 of each row */
export class RowDigest {
  private sum = 0n
  count = 0
  add(row: Record<string, unknown>, cols: string[]) {
    const h = createHash('sha256').update(JSON.stringify(cols.map((c) => norm(row[c])))).digest('hex')
    this.sum = (this.sum + BigInt(`0x${h}`)) % M
    this.count++
  }
  hex() { return this.sum.toString(16).padStart(64, '0') }
}

interface Table { name: string; cols: string[]; refs: string[]; selfRefs: { from: string; to: string }[] }

async function sourceTables(source: Store): Promise<Table[]> {
  const names = (await source.all<{ name: string }>("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name")).map((r) => r.name).filter((n) => !SKIP.has(n))
  const tables: Table[] = []
  for (const name of names) {
    const cols = (await source.all<{ name: string }>(`PRAGMA table_info(${ident(name)})`)).map((c) => c.name)
    const fks = await source.all<{ table: string; from: string; to: string | null }>(`PRAGMA foreign_key_list(${ident(name)})`)
    tables.push({
      name, cols,
      refs: [...new Set(fks.map((f) => f.table).filter((t) => t !== name))],
      selfRefs: fks.filter((f) => f.table === name).map((f) => ({ from: f.from, to: f.to ?? 'id' })),
    })
  }
  // a table after every table it points to
  const byName = new Map(tables.map((t) => [t.name, t]))
  const out: Table[] = [], state = new Map<string, 1 | 2>()
  const visit = (t: Table) => {
    if (state.get(t.name) === 2) return
    if (state.get(t.name) === 1) throw new Error(`Tables point at each other in a circle at ${t.name}`)
    state.set(t.name, 1)
    for (const r of t.refs) { const dep = byName.get(r); if (dep) visit(dep) }
    state.set(t.name, 2); out.push(t)
  }
  tables.forEach(visit)
  return out
}

/** parents before their children, for a table whose rows point at other rows of the same table */
function parentsFirst(rows: Record<string, unknown>[], selfRefs: Table['selfRefs']): Record<string, unknown>[] {
  const out: Record<string, unknown>[] = [], placed = new Set<string>()
  let left = rows
  while (left.length) {
    const next: Record<string, unknown>[] = []
    for (const r of left) {
      if (selfRefs.every((f) => r[f.from] == null || placed.has(`${f.to}:${String(r[f.from])}`) || String(r[f.from]) === String(r[f.to]))) out.push(r)
      else next.push(r)
    }
    for (const r of out.slice(out.length - (left.length - next.length))) for (const f of selfRefs) placed.add(`${f.to}:${String(r[f.to])}`)
    if (next.length === left.length) throw new Error('Rows point at a parent row that does not exist')
    left = next
  }
  return out
}

async function* sourceRows(source: Store, t: Table, size: number): AsyncGenerator<Record<string, unknown>[]> {
  const list = t.cols.map(ident).join(', ')
  if (t.selfRefs.length) {
    const all = await source.all<Record<string, unknown>>(`SELECT ${list} FROM ${ident(t.name)} ORDER BY rowid`)
    const ordered = parentsFirst(all, t.selfRefs)
    for (let i = 0; i < ordered.length; i += size) yield ordered.slice(i, i + size)
    return
  }
  let after = -Number.MAX_SAFE_INTEGER
  for (;;) {
    const rows = await source.all<Record<string, unknown>>(`SELECT rowid AS "__rid", ${list} FROM ${ident(t.name)} WHERE rowid > ? ORDER BY rowid LIMIT ?`, [after, size])
    if (!rows.length) return
    after = Number(rows[rows.length - 1].__rid)
    yield rows
    if (rows.length < size) return
  }
}

const value = (v: unknown) => (typeof v === 'bigint' ? Number(v) : v instanceof ArrayBuffer ? Buffer.from(v) : v ?? null)

export async function transfer(source: Store, target: PgStore, opts: TransferOptions = {}): Promise<TransferReport> {
  const log = opts.log ?? (() => undefined)
  const report: TransferReport = { ok: false, committed: false, dryRun: !!opts.dryRun, tables: [], probes: [], rows: 0, problems: [] }
  const fail = (m: string) => { report.problems.push(m); return report }
  if (source.dialect !== 'sqlite') return fail('The source must be a SQLite store')

  // 1. the two sides must be the same schema
  const versions = async (s: Store) => (await s.all<{ version: string }>('SELECT version FROM schema_migrations ORDER BY version')).map((r) => r.version).join(',')
  if (await versions(source) !== await versions(target)) return fail('The two databases are not at the same schema version')
  const broken = await source.all<Record<string, unknown>>('PRAGMA foreign_key_check')
  if (broken.length) return fail(`The source has ${broken.length} rows that point at a missing row (first: ${JSON.stringify(broken[0])})`)

  const tables = await sourceTables(source)
  const client: pg.PoolClient = await target.pool.connect()
  try {
    const have = new Map<string, Set<string>>()
    for (const r of (await client.query('SELECT table_name, column_name FROM information_schema.columns WHERE table_schema = current_schema()')).rows as { table_name: string; column_name: string }[]) {
      if (!have.has(r.table_name)) have.set(r.table_name, new Set())
      have.get(r.table_name)!.add(r.column_name)
    }
    for (const t of tables) {
      const cols = have.get(t.name)
      if (!cols) return fail(`Table ${t.name} is missing in PostgreSQL`)
      const missing = t.cols.filter((c) => !cols.has(c))
      if (missing.length) return fail(`Table ${t.name} lacks the columns ${missing.join(', ')} in PostgreSQL`)
    }
    for (const name of have.keys()) if (!SKIP.has(name) && !tables.some((t) => t.name === name)) return fail(`Table ${name} exists only in PostgreSQL`)

    await client.query('BEGIN')
    // a long copy must not be cut by the timeouts that guard ordinary requests
    await client.query('SET LOCAL statement_timeout = 0')
    await client.query('SET LOCAL idle_in_transaction_session_timeout = 0')
    // nobody may write while the copy and its proof run
    await client.query(`LOCK TABLE ${tables.map((t) => ident(t.name)).join(', ')} IN ACCESS EXCLUSIVE MODE`)
    if (opts.replace) await client.query(`TRUNCATE ${tables.map((t) => ident(t.name)).join(', ')} RESTART IDENTITY CASCADE`)
    else {
      for (const t of tables) {
        if ((await client.query(`SELECT 1 FROM ${ident(t.name)} LIMIT 1`)).rowCount) {
          await client.query('ROLLBACK')
          return fail(`PostgreSQL already holds rows in ${t.name}. Nothing was changed. Pass replace to empty the target first.`)
        }
      }
    }

    // 2. the copy
    const digests = new Map<string, RowDigest>()
    for (const t of tables) {
      const d = new RowDigest()
      digests.set(t.name, d)
      if (!t.cols.length) continue
      const size = Math.max(1, Math.min(opts.batch ?? 500, Math.floor(60000 / t.cols.length)))
      const head = `INSERT INTO ${ident(t.name)} (${t.cols.map(ident).join(', ')}) VALUES `
      for await (const rows of sourceRows(source, t, size)) {
        const args: unknown[] = []
        const tuples = rows.map((r) => { d.add(r, t.cols); return `(${t.cols.map((c) => { args.push(value(r[c])); return `$${args.length}` }).join(', ')})` })
        try { await client.query(head + tuples.join(', '), args) } catch (e) {
          await client.query('ROLLBACK').catch(() => undefined)
          return fail(`Copying ${t.name} failed, nothing was changed: ${e instanceof Error ? e.message : String(e)}`)
        }
      }
      log(`copied ${t.name}: ${d.count}`)
    }

    // 3. identity counters continue after the highest id ever handed out (SQLite remembers it for AUTOINCREMENT)
    const seqs = new Map<string, number>()
    if ((await source.get<{ n: number }>("SELECT COUNT(*) AS n FROM sqlite_master WHERE name = 'sqlite_sequence'"))?.n) {
      for (const r of await source.all<{ name: string; seq: number }>('SELECT name, seq FROM sqlite_sequence')) seqs.set(r.name, Number(r.seq))
    }
    const identities = (await client.query("SELECT table_name, column_name FROM information_schema.columns WHERE table_schema = current_schema() AND is_identity = 'YES' AND identity_generation = 'BY DEFAULT'")).rows as { table_name: string; column_name: string }[]
    for (const i of identities) {
      const max = Number((await client.query(`SELECT COALESCE(MAX(${ident(i.column_name)}), 0) AS n FROM ${ident(i.table_name)}`)).rows[0].n)
      const next = Math.max(max, seqs.get(i.table_name) ?? 0)
      if (next > 0) await client.query('SELECT setval(pg_get_serial_sequence($1, $2), $3, true)', [i.table_name, i.column_name, next])
    }

    // 4. the proof, read back from PostgreSQL inside the same transaction
    for (const t of tables) {
      const d = new RowDigest()
      if (t.cols.length) for (const row of (await client.query(`SELECT ${t.cols.map(ident).join(', ')} FROM ${ident(t.name)}`)).rows as Record<string, unknown>[]) d.add(row, t.cols)
      const s = digests.get(t.name)!
      const ok = s.count === d.count && s.hex() === d.hex()
      report.tables.push({ table: t.name, source: s.count, target: d.count, sourceDigest: s.hex(), targetDigest: d.hex(), ok })
      report.rows += s.count
      if (!ok) report.problems.push(`${t.name}: ${s.count} rows in SQLite, ${d.count} in PostgreSQL, ${s.hex() === d.hex() ? 'same' : 'different'} content`)
    }
    for (const p of opts.probes ?? []) {
      const a = Number(Object.values((await source.get<Record<string, unknown>>(p.sql, p.args)) ?? { n: 0 })[0])
      let n = 0
      const b = Number(Object.values(((await client.query(p.sql.replace(/\?/g, () => `$${++n}`), p.args ?? [])).rows[0] as Record<string, unknown> | undefined) ?? { n: 0 })[0])
      report.probes.push({ name: p.name, source: a, target: b, ok: a === b })
      if (a !== b) report.problems.push(`${p.name}: ${a} in SQLite, ${b} in PostgreSQL`)
    }

    report.ok = report.problems.length === 0
    if (report.ok && !opts.dryRun) { await client.query('COMMIT'); report.committed = true } else await client.query('ROLLBACK')
    return report
  } catch (e) {
    await client.query('ROLLBACK').catch(() => undefined)
    return fail(`Stopped, nothing was changed: ${e instanceof Error ? e.message : String(e)}`)
  } finally { client.release() }
}

/** the questions that matter most for the readers' database: every account, every password, every open session */
export const READER_PROBES = (now: number): Probe[] => [
  { name: 'accounts', sql: 'SELECT COUNT(*) AS n FROM users' },
  { name: 'accounts with a password', sql: 'SELECT COUNT(*) AS n FROM users WHERE password_hash IS NOT NULL' },
  { name: 'verified e-mails', sql: 'SELECT COUNT(*) AS n FROM users WHERE email_verified_at IS NOT NULL' },
  { name: 'open sessions', sql: 'SELECT COUNT(*) AS n FROM sessions WHERE expires_at > ?', args: [now] },
  { name: 'linked sign-ins (Google, Telegram)', sql: 'SELECT COUNT(*) AS n FROM social_accounts' },
  { name: 'comments', sql: 'SELECT COUNT(*) AS n FROM comments' },
  { name: 'highest account id', sql: 'SELECT COALESCE(MAX(id), 0) AS n FROM users' },
]
