/* The site's own health, one row per minute, kept for 8 days in the readers' database (table health_samples): the
 * admin's charts for an hour, a day and a week. A row holds counts and gauges only: no path, address, user or query.
 * Written by `sampler.tick()` once a minute for the last finished minute; two instances writing the same minute (a
 * deploy) keep the first row. Everything here takes the store as an argument, so a test runs it on a temporary one. */
import type { Store } from '../db/store'
import { EDGES, live, percentile, type Minute } from '../observability/live'

const MINUTE = 60_000
const KEEP_MS = 8 * 24 * 60 * MINUTE

export interface Gauges { rss: number | null; diskFree: number | null; pgConn: number | null; pgMax: number | null; pgSize: number | null }
export interface SampleRow {
  t: number; requests: number; errors: number; slow: number; ms_sum: number; hist: string
  rss: number | null; disk_free: number | null; pg_conn: number | null; pg_max: number | null; pg_size: number | null
}

export type Range = 'hour' | 'day' | 'week'
/** what each range shows: how far back, and how wide one point is */
export const RANGES: Record<Range, { span: number; step: number }> = {
  hour: { span: 60 * MINUTE, step: MINUTE },
  day: { span: 24 * 60 * MINUTE, step: 5 * MINUTE },
  week: { span: 7 * 24 * 60 * MINUTE, step: 60 * MINUTE },
}
export const isRange = (x: unknown): x is Range => x === 'hour' || x === 'day' || x === 'week'

export interface HistoryPoint {
  t: number; requests: number; errors: number; slow: number
  avgMs: number | null; p95Ms: number | null
  rssMb: number | null; diskFreeGb: number | null; pgConn: number | null; pgMax: number | null; pgSizeMb: number | null
}
export interface History {
  range: Range; step: number; from: number; to: number
  /** the first minute we have a sample for (null: none yet), so the page can say where the history begins */
  since: number | null
  points: HistoryPoint[]
}

const toRow = (m: Minute, g: Gauges): SampleRow => ({
  t: m.t, requests: m.requests, errors: m.errors, slow: m.slow, ms_sum: Math.round(m.ms), hist: m.hist.join(','),
  rss: g.rss, disk_free: g.diskFree, pg_conn: g.pgConn, pg_max: g.pgMax, pg_size: g.pgSize,
})

export async function writeSample(store: Store, row: SampleRow): Promise<void> {
  await store.run(
    `INSERT INTO health_samples (t, requests, errors, slow, ms_sum, hist, rss, disk_free, pg_conn, pg_max, pg_size)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (t) DO NOTHING`,
    [row.t, row.requests, row.errors, row.slow, row.ms_sum, row.hist, row.rss, row.disk_free, row.pg_conn, row.pg_max, row.pg_size],
  )
}

export async function pruneSamples(store: Store, now = Date.now()): Promise<void> {
  await store.run('DELETE FROM health_samples WHERE t < ?', [now - KEEP_MS])
}

/** the rows of a range, joined into points of the range's width; a stretch with no rows is a point with no numbers */
export async function readHistory(store: Store, range: Range, now = Date.now()): Promise<History> {
  const { span, step } = RANGES[range]
  const to = Math.floor(now / step) * step
  const from = to - span
  const rows = await store.all<SampleRow>('SELECT * FROM health_samples WHERE t >= ? AND t < ? ORDER BY t', [from, to])
  const first = await store.get<{ t: number | string | null }>('SELECT MIN(t) AS t FROM health_samples')
  const by = new Map<number, SampleRow[]>()
  for (const r of rows) {
    const k = Math.floor(Number(r.t) / step) * step
    const list = by.get(k)
    if (list) list.push(r); else by.set(k, [r])
  }
  const points: HistoryPoint[] = []
  // the bucket that is still filling (the present one) is left out: it would show a false drop
  for (let t = from; t < to; t += step) {
    const list = by.get(t) ?? []
    const requests = list.reduce((a, r) => a + Number(r.requests), 0)
    const hist = EDGES.map((_, i) => list.reduce((a, r) => a + Number(r.hist.split(',')[i] ?? 0), 0))
    const max = (f: (r: SampleRow) => number | null) => { const v = list.map(f).filter((x): x is number => x != null).map(Number); return v.length ? Math.max(...v) : null }
    const min = (f: (r: SampleRow) => number | null) => { const v = list.map(f).filter((x): x is number => x != null).map(Number); return v.length ? Math.min(...v) : null }
    const last = (f: (r: SampleRow) => number | null) => { for (let i = list.length - 1; i >= 0; i--) { const v = f(list[i]!); if (v != null) return Number(v) } return null }
    const rss = max((r) => r.rss), disk = min((r) => r.disk_free), size = last((r) => r.pg_size)
    points.push({
      t, requests, errors: list.reduce((a, r) => a + Number(r.errors), 0), slow: list.reduce((a, r) => a + Number(r.slow), 0),
      avgMs: requests ? Math.round(list.reduce((a, r) => a + Number(r.ms_sum), 0) / requests) : null, p95Ms: percentile(hist, requests, 0.95),
      rssMb: rss == null ? null : Math.round(rss / 1024 ** 2), diskFreeGb: disk == null ? null : Math.round((disk / 1024 ** 3) * 10) / 10,
      pgConn: max((r) => r.pg_conn), pgMax: max((r) => r.pg_max), pgSizeMb: size == null ? null : Math.round(size / 1024 ** 2),
    })
  }
  const sinceRaw = first?.t
  return { range, step, from, to, since: sinceRaw == null ? null : Number(sinceRaw), points }
}

/** once a minute, writes the last finished minute from the live counters and the gauges `gauges()` reads now */
export function createSampler(store: Store, gauges: () => Promise<Gauges>, o: { now?: () => number } = {}) {
  const now = o.now ?? Date.now
  let lastWritten = 0
  let lastPrune = 0
  return {
    async tick(): Promise<boolean> {
      const t = now()
      const finished = Math.floor(t / MINUTE) * MINUTE - MINUTE
      if (finished <= lastWritten) return false
      const m = live().minutes.find((x) => x.t === finished) ?? { t: finished, requests: 0, errors: 0, slow: 0, ms: 0, hist: EDGES.map(() => 0), routes: {} }
      let g: Gauges = { rss: null, diskFree: null, pgConn: null, pgMax: null, pgSize: null }
      try { g = await gauges() } catch { /* a missing gauge is an empty point, not a failed minute */ }
      await writeSample(store, toRow(m, g))
      lastWritten = finished
      if (t - lastPrune > 60 * MINUTE) { lastPrune = t; await pruneSamples(store, t) }
      return true
    },
  }
}
