/* Reads the running site's own numbers (databases, memory, disk, traffic, Postgres) and hands them to buildReport.
 * Every read is guarded: a number that cannot be read is left out, never a reason for the page to fail. */
import { readFileSync, statfsSync } from 'node:fs'
import { stat } from 'node:fs/promises'
import { createPgStats, type PgQuerier } from '../observability/pgStats'
import { live, routeTable, summarize } from '../observability/live'
import { readHistory, type Gauges, type History, type Range } from './samples'
import { buildReport, type Snapshot } from './report'
import type { HealthReport } from '../../lib/healthTypes'

const timed = <T,>(p: Promise<T>, ms = 3000) => Promise.race([p, new Promise<never>((_, rej) => setTimeout(() => rej(new Error('timed out')), ms).unref?.())])
const ok = async (f: () => Promise<unknown>) => { try { await timed(Promise.resolve().then(f)); return true } catch { return false } }

/** the container's memory ceiling (cgroup v2, then v1); the machine's memory when there is none */
function memoryLimit(): number {
  for (const f of ['/sys/fs/cgroup/memory.max', '/sys/fs/cgroup/memory/memory.limit_in_bytes']) {
    try { const n = Number(readFileSync(f, 'utf8').trim()); if (Number.isFinite(n) && n > 0 && n < 2 ** 50) return n } catch { /* not this one */ }
  }
  return Number(process.env.HEALTH_MEMORY_LIMIT) || 1024 ** 3
}

function disk(): Snapshot['disk'] {
  for (const dir of [process.env.HEALTH_DISK_PATH, '/data', process.cwd()]) {
    if (!dir) continue
    try { const s = statfsSync(dir); return { free: s.bavail * s.bsize, total: s.blocks * s.bsize } } catch { /* next */ }
  }
  return null
}

let pgStats: ReturnType<typeof createPgStats> | null = null
async function postgres(): Promise<Snapshot['pg']> {
  try {
    const { readConnection } = await import('../db/connection')
    if (readConnection().dialect !== 'pgsql') return null
    const { openReaders } = await import('../db/readers')
    const pool = ((await timed(openReaders())) as unknown as { pool?: PgQuerier }).pool
    if (!pool) return null
    pgStats ??= createPgStats(pool, { startMs: Date.now(), everyMs: 10_000 })
    const pts = await pgStats.collect()
    const one = (name: string) => { const p = pts.find((x) => x.name === name); return p && 'value' in p ? p.value : 0 }
    const up = one('postgresql.up') === 1
    return {
      up, max: one('postgresql.max_connections'), longestSec: one('postgresql.query.longest_active'), waitingLocks: one('postgresql.locks.waiting'), size: one('postgresql.database.size'),
      connections: pts.filter((p) => p.name === 'postgresql.connections').reduce((a, p) => a + ('value' in p ? p.value : 0), 0),
    }
  } catch { return { up: false, connections: 0, max: 0, longestSec: 0, waitingLocks: 0, size: 0 } }
}

async function newestBackup(): Promise<Snapshot['backup']> {
  try {
    const { backupConfig, listBackups } = await import('../db/backup')
    const cfg = backupConfig()
    if (!cfg.enabled) return null
    const all = listBackups(cfg.dir)
    const newest = all.reduce<{ at: number; bytes: number } | null>((a, b) => (!a || b.at > a.at ? { at: b.at, bytes: b.bytes } : a), null)
    if (!newest) { await stat(cfg.dir).catch(() => undefined); return 'none' }
    return newest
  } catch { return null }
}

export async function healthReport(): Promise<HealthReport> {
  const [content, readers, pg, backup] = await Promise.all([
    ok(async () => { const { getRepositories } = await import('../db/factory'); if (!(await getRepositories().dynasties.list()).length) throw new Error('empty') }),
    ok(async () => { const { service } = await import('../http'); await (await service()).sessionUser('health-check') }),
    postgres(), newestBackup(),
  ])
  const l = live()
  return buildReport({
    now: Date.now(), uptimeSec: Math.round(process.uptime()), db: { content, readers },
    traffic: summarize(15), chart: summarize(60).perMinute, lines: l.lines,
    memory: { rss: process.memoryUsage().rss, limit: memoryLimit() }, disk: disk(), pg, collector: { ...l.collector }, backup,
  })
}

/** what the minute-by-minute history records besides the request counts */
export async function gauges(): Promise<Gauges> {
  const pg = await postgres()
  const d = disk()
  return {
    rss: process.memoryUsage().rss, diskFree: d?.free ?? null,
    pgConn: pg?.up ? pg.connections : null, pgMax: pg?.up ? pg.max : null, pgSize: pg?.up ? pg.size : null,
  }
}

export async function healthHistory(range: Range): Promise<(History & { memoryLimit: number }) | null> {
  try {
    const { openReaders } = await import('../db/readers')
    return { ...(await readHistory(await timed(openReaders(), 5000), range)), memoryLimit: memoryLimit() }
  } catch { return null }
}

export const slowPages = () => routeTable(60)
