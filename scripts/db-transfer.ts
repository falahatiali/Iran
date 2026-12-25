/* Moves the readers' data (comments.db and engage.db) from SQLite into PostgreSQL. docs/database.md has the how-to.
 *
 *   npx tsx scripts/db-transfer.ts               a rehearsal: copies, proves, rolls back. PostgreSQL stays as it was.
 *   npx tsx scripts/db-transfer.ts --commit      the move itself; kept only if every table is proven equal
 *   … --replace                                  empty PostgreSQL's tables first (for a second run)
 *   … --from <dir>                               read comments.db and engage.db from this folder (a copy, a backup)
 *   … --only comments|engage                     one of the two
 *
 * PostgreSQL is the one the environment names (DB_URL, or DB_HOST, DB_PORT, DB_DATABASE, DB_USERNAME, DB_PASSWORD).
 * The site must be stopped while it runs, so no reader writes to a database that is being copied.
 * The SQLite files are not changed by the move; they stay as the way back. */
import fs from 'node:fs'
import path from 'node:path'
import { describeConnection, readConnection } from '../src/server/db/connection'
import { dbFilePath, readerDbUrl, type ReaderDb } from '../src/server/db/paths'
import type { PgStore } from '../src/server/db/pg'
import { openPgReaders } from '../src/server/db/readers'
import { READER_PROBES, transfer, type TransferReport } from '../src/server/db/transfer'
import { openStore } from '../src/server/comments/storage/sqlite/client'
import { ENGAGE_MIGRATIONS, openEngageStore } from '../src/server/memorial/sqlite'

const args = process.argv.slice(2)
const flag = (name: string) => args.includes(name)
const opt = (name: string) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined }
const commit = flag('--commit'), replace = flag('--replace'), from = opt('--from'), only = opt('--only')
const env: NodeJS.ProcessEnv = { ...process.env, DB_CONNECTION: 'pgsql' }

function sourceUrl(name: ReaderDb): string | null {
  const url = from ? `file:${path.resolve(from, `${name}.db`)}` : readerDbUrl(name, process.env)
  const file = dbFilePath(url)
  return file && fs.existsSync(file) ? url : null
}

function print(name: string, r: TransferReport) {
  console.log(`\n${name}: ${r.tables.length} tables, ${r.rows} rows`)
  for (const t of r.tables) if (t.source || !t.ok) console.log(`  ${t.ok ? 'ok  ' : 'DIFF'} ${t.table.padEnd(26)} ${String(t.source).padStart(8)} -> ${String(t.target).padStart(8)}  ${t.sourceDigest.slice(0, 12)}${t.ok ? '' : ` / ${t.targetDigest.slice(0, 12)}`}`)
  for (const p of r.probes) console.log(`  ${p.ok ? 'ok  ' : 'DIFF'} ${p.name.padEnd(36)} ${p.source} -> ${p.target}`)
  for (const p of r.problems) console.log(`  PROBLEM: ${p}`)
  console.log(r.ok ? (r.committed ? '  moved and proven.' : '  rehearsal passed; nothing was written (run again with --commit).') : '  FAILED; PostgreSQL holds what it held before.')
}

console.log(`target: ${describeConnection(readConnection(env))}${commit ? '' : '   (rehearsal)'}`)
let failed = false
const jobs: { name: ReaderDb; run: (url: string) => Promise<TransferReport> }[] = [
  { name: 'comments', run: async (url) => transfer(await openStore(url), await openPgReaders(env) as PgStore, { dryRun: !commit, replace, probes: READER_PROBES(Date.now()) }) },
  { name: 'engage', run: async (url) => transfer(await openStore(url, ENGAGE_MIGRATIONS), await openEngageStore(env) as PgStore, { dryRun: !commit, replace }) },
]
for (const job of jobs) {
  if (only && only !== job.name) continue
  const url = sourceUrl(job.name)
  if (!url) { console.log(`\n${job.name}: no SQLite file, skipped`); if (job.name === 'comments') failed = true; continue }
  const report = await job.run(url)
  print(job.name, report)
  if (!report.ok) { failed = true; break }
}
process.exit(failed ? 1 : 0)
