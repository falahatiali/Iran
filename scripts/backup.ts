/* The readers' databases, by hand: tsx scripts/backup.ts <command>
 *   now               copy every database now (keeps the newest DB_BACKUP_KEEP copies)
 *   list              the copies there are
 *   verify <file>     check a copy (SQLite integrity_check)
 *   restore <file>    put a copy in the place of its database. STOP THE SITE FIRST. The replaced file is kept
 *                     beside it as <name>.db.before-restore-<time>. Needs --yes.
 * Settings and the how-to: src/server/db/backup.ts, docs/BACKUP.md. */
import path from 'node:path'
import { backupConfig, listBackups, parseBackupName, restoreBackup, runBackups, verifyDatabase } from '../src/server/db/backup'

const [cmd, ...rest] = process.argv.slice(2)
const config = backupConfig()
const size = (n: number) => `${(n / 1024).toFixed(1)} KB`

async function main(): Promise<number> {
  switch (cmd) {
    case 'now': {
      let failed = 0
      for (const o of await runBackups({ dir: config.dir, sources: config.sources, keep: config.keep })) {
        if (o.status === 'done') console.log(`done     ${o.name}  ${o.file}  ${size(o.bytes)}`)
        else if (o.status === 'skipped') console.log(`skipped  ${o.name}  (${o.reason})`)
        else { failed++; console.error(`FAILED   ${o.name}  ${o.error instanceof Error ? o.error.message : String(o.error)}`) }
      }
      return failed ? 1 : 0
    }
    case 'list': {
      const all = listBackups(config.dir)
      if (!all.length) console.log(`no backups in ${config.dir}`)
      for (const b of all) console.log(`${new Date(b.at).toISOString()}  ${b.name.padEnd(9)} ${size(b.bytes).padStart(12)}  ${b.file}`)
      return 0
    }
    case 'verify': {
      if (!rest[0]) break
      const health = await verifyDatabase(path.resolve(rest[0]))
      console.log(health)
      return health === 'ok' ? 0 : 1
    }
    case 'restore': {
      const file = rest.find((a) => !a.startsWith('--'))
      if (!file) break
      const parsed = parseBackupName(path.basename(file))
      const source = parsed && config.sources.find((s) => s.name === parsed.name)
      if (!source) { console.error(`${path.basename(file)} is not a backup of a known database (${config.sources.map((s) => s.name).join(', ')})`); return 1 }
      if (!rest.includes('--yes')) {
        console.error(`This replaces ${source.file} with ${file}.\nStop the site first, then run again with --yes.`)
        return 1
      }
      const { setAside } = await restoreBackup({ backup: path.resolve(file), target: source.file })
      console.log(`restored ${source.file}${setAside ? `\nthe replaced database is kept at ${setAside}` : ''}`)
      return 0
    }
  }
  console.error('usage: tsx scripts/backup.ts now | list | verify <file> | restore <file> --yes')
  return 1
}

process.exitCode = await main()
