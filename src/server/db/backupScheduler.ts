/* The daily backup, run inside the app process: a first look shortly after start, then every hour; a database is
 * copied only when its newest copy is about a day old, so a restart, or the second container of a blue/green
 * switch, never makes a second copy. Started by server/plugins/ops.ts; settings in ./backup.ts (backupConfig). */
import { backupConfig, runBackups, type BackupOutcome } from './backup'
import { createLogger, type Logger } from '../log'

export const BACKUP_EVERY_MS = 23 * 3600_000
const CHECK_MS = 3600_000
const FIRST_CHECK_MS = 2 * 60_000

export function reportBackups(outcomes: BackupOutcome[], log: Logger) {
  for (const o of outcomes) {
    if (o.status === 'done') log.info('backup done', { db: o.name, bytes: o.bytes, removedOld: o.removed })
    else if (o.status === 'failed') log.error('backup failed', o.error, { db: o.name })
    else if (o.reason === 'low-disk') log.error('backup skipped: not enough free disk space', undefined, { db: o.name })
  }
}

export function startBackupScheduler(env: NodeJS.ProcessEnv = process.env, log: Logger = createLogger('backup')) {
  const config = backupConfig(env)
  if (!config.enabled) return null
  let busy = false
  const tick = async () => {
    if (busy) return
    busy = true
    try { reportBackups(await runBackups({ dir: config.dir, sources: config.sources, keep: config.keep, minAgeMs: BACKUP_EVERY_MS }), log) }
    catch (e) { log.error('backup run failed', e) }
    finally { busy = false }
  }
  const start = setTimeout(() => { void tick() }, FIRST_CHECK_MS)
  const timer = setInterval(() => { void tick() }, CHECK_MS)
  start.unref?.()
  timer.unref?.()
  log.info('daily backup on', { databases: config.sources.map((s) => s.name), keep: config.keep })
  return { tick, stop: () => { clearTimeout(start); clearInterval(timer) } }
}
