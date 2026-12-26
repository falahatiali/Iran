import assert from 'node:assert/strict'
import { test } from 'node:test'
import { EDGES, live, recordLine, recordRequest, summarize } from '../observability/live'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { openStore } from '../comments/storage/sqlite/client'
import { createSampler, readHistory, writeSample, type SampleRow } from './samples'
import { buildReport, type Snapshot } from './report'

const base = (over: Partial<Snapshot> = {}): Snapshot => ({
  now: 1_000_000_000, uptimeSec: 7200, db: { content: true, readers: true },
  traffic: { windowMin: 15, requests: 400, errors: 0, slow: 0, avgMs: 80, p95Ms: 250, perMinute: [] }, chart: [], lines: [],
  memory: { rss: 400 * 1024 ** 2, limit: 1024 ** 3 }, disk: { free: 15 * 1024 ** 3, total: 24 * 1024 ** 3 },
  pg: { up: true, connections: 8, max: 100, longestSec: 0, waitingLocks: 0, size: 80 * 1024 ** 2 },
  collector: { on: true, up: true, since: 0 }, backup: null, ...over,
})
const card = (r: ReturnType<typeof buildReport>, id: string) => r.cards.find((c) => c.id === id)!

test('health: a healthy site is all green', () => {
  const r = buildReport(base())
  assert.equal(r.overall, 'ok')
  assert.equal(r.headline, 'همه‌چیز خوب است')
  for (const id of ['site', 'speed', 'errors', 'memory', 'disk', 'database', 'deep']) assert.equal(card(r, id).status, 'ok', id)
  assert.equal(card(r, 'backup').status, 'info')
  assert.ok(r.cards.every((c) => c.meaning.length > 0))
})

test('health: a database that does not answer is red on the site card', () => {
  const r = buildReport(base({ db: { content: true, readers: false } }))
  assert.equal(r.overall, 'bad')
  assert.equal(card(r, 'site').status, 'bad')
  assert.match(card(r, 'site').meaning, /پایگاه کاربران/)
  assert.ok(card(r, 'site').action)
})

test('health: speed turns yellow then red with the 95th percentile', () => {
  assert.equal(card(buildReport(base({ traffic: { windowMin: 15, requests: 50, errors: 0, slow: 0, avgMs: 300, p95Ms: 1000, perMinute: [] } })), 'speed').status, 'warn')
  assert.equal(card(buildReport(base({ traffic: { windowMin: 15, requests: 50, errors: 0, slow: 9, avgMs: 900, p95Ms: 3000, perMinute: [] } })), 'speed').status, 'bad')
})

test('health: server errors are yellow when rare and red when they are over 1 %', () => {
  const t = (errors: number) => base({ traffic: { windowMin: 15, requests: 400, errors, slow: 0, avgMs: 80, p95Ms: 250, perMinute: [] } })
  assert.equal(card(buildReport(t(2)), 'errors').status, 'warn')
  assert.equal(card(buildReport(t(20)), 'errors').status, 'bad')
})

test('health: no traffic yet is neutral, not red', () => {
  const r = buildReport(base({ traffic: { windowMin: 15, requests: 0, errors: 0, slow: 0, avgMs: null, p95Ms: null, perMinute: [] } }))
  assert.equal(card(r, 'speed').status, 'info')
  assert.equal(card(r, 'errors').status, 'info')
  assert.equal(r.overall, 'ok')
})

test('health: memory and disk thresholds', () => {
  assert.equal(card(buildReport(base({ memory: { rss: 800 * 1024 ** 2, limit: 1024 ** 3 } })), 'memory').status, 'warn')
  assert.equal(card(buildReport(base({ memory: { rss: 950 * 1024 ** 2, limit: 1024 ** 3 } })), 'memory').status, 'bad')
  assert.equal(card(buildReport(base({ disk: { free: 2 * 1024 ** 3, total: 24 * 1024 ** 3 } })), 'disk').status, 'bad')
})

test('health: Postgres down is red; busy is yellow; and a collector that is down only warns', () => {
  assert.equal(card(buildReport(base({ pg: { up: false, connections: 0, max: 0, longestSec: 0, waitingLocks: 0, size: 0 } })), 'database').status, 'bad')
  assert.equal(card(buildReport(base({ pg: { up: true, connections: 70, max: 100, longestSec: 0, waitingLocks: 0, size: 1 } })), 'database').status, 'warn')
  const r = buildReport(base({ collector: { on: true, up: false, since: 0 } }))
  assert.equal(card(r, 'deep').status, 'warn')
  assert.equal(r.overall, 'warn')
  assert.equal(card(buildReport(base({ collector: { on: false, up: true, since: 0 } })), 'deep').status, 'info')
})

test('health: a stale backup is red, a missing one only a warning', () => {
  assert.equal(card(buildReport(base({ backup: 'none' })), 'backup').status, 'warn')
  assert.equal(card(buildReport(base({ backup: { at: 1_000_000_000 - 4 * 86_400_000, bytes: 1 } })), 'backup').status, 'bad')
  assert.equal(card(buildReport(base({ backup: { at: 1_000_000_000 - 3_600_000, bytes: 1 } })), 'backup').status, 'ok')
})

test('live: requests are counted per minute, and the 95th percentile is read from the buckets', () => {
  const l = live()
  l.minutes.length = 0; l.lines.length = 0
  const at = Date.now()
  for (let i = 0; i < 95; i++) recordRequest(200, 40, at)
  for (let i = 0; i < 5; i++) recordRequest(200, 2000, at)
  recordRequest(500, 30, at)
  const s = summarize(15, at)
  assert.equal(s.requests, 101)
  assert.equal(s.errors, 1)
  assert.equal(s.slow, 5)
  assert.equal(s.p95Ms, EDGES[0])
  assert.equal(s.perMinute.length, 1)
})

test('live: only the last twelve lines are kept', () => {
  live().lines.length = 0
  for (let i = 0; i < 20; i++) recordLine('error', 'x', `line ${i}`)
  assert.equal(live().lines.length, 12)
  assert.equal(live().lines[11]!.msg, 'line 19')
})

/* history: the sampler writes a minute, readHistory joins rows into points of a range */
const row = (t: number, over: Partial<SampleRow> = {}): SampleRow => ({ t, requests: 10, errors: 0, slow: 0, ms_sum: 1000, hist: '5,5,0,0,0,0,0,0,0', rss: 300 * 1024 ** 2, disk_free: 10 * 1024 ** 3, pg_conn: 4, pg_max: 100, pg_size: 50 * 1024 ** 2, ...over })

test('history: rows become points; empty stretches stay empty; the range is as wide as it says', async () => {
  const store = await openStore(`file:${path.join(mkdtempSync(path.join(tmpdir(), 'hs-')), 'h.db')}`)
  const now = Date.UTC(2026, 11, 26, 12, 0, 30)
  const minute = Math.floor(now / 60_000) * 60_000
  await writeSample(store, row(minute - 60_000, { errors: 2 }))
  await writeSample(store, row(minute - 120_000))
  await writeSample(store, row(minute - 120_000, { requests: 999 })) // the same minute twice: the first one stays
  const h = await readHistory(store, 'hour', now)
  assert.equal(h.points.length, 60)
  const filled = h.points.filter((p) => p.requests > 0)
  assert.equal(filled.length, 2)
  assert.equal(filled.reduce((a, p) => a + p.requests, 0), 20)
  assert.equal(filled.reduce((a, p) => a + p.errors, 0), 2)
  assert.equal(filled[0]!.avgMs, 100)
  assert.equal(filled[0]!.p95Ms, 95)
  assert.equal(filled[0]!.rssMb, 300)
  assert.equal(filled[0]!.diskFreeGb, 10)
  assert.equal(h.points.find((p) => p.requests === 0)!.avgMs, null)
  assert.equal(h.since, minute - 120_000)
  const day = await readHistory(store, 'day', now)
  assert.equal(day.points.length, 288)
  assert.equal(day.points.reduce((a, p) => a + p.requests, 0), 20)
  assert.equal((await readHistory(store, 'week', now)).points.length, 168)
  await store.close()
})

test('sampler: writes the last finished minute once, with the gauges', async () => {
  const store = await openStore(`file:${path.join(mkdtempSync(path.join(tmpdir(), 'hs-')), 'h.db')}`)
  live().minutes.length = 0
  let t = Date.UTC(2026, 11, 26, 12, 0, 30)
  const finished = Math.floor(t / 60_000) * 60_000 - 60_000
  recordRequest(200, 30, finished + 1000)
  recordRequest(500, 40, finished + 2000)
  const s = createSampler(store, async () => ({ rss: 1, diskFree: 2, pgConn: null, pgMax: null, pgSize: null }), { now: () => t })
  assert.equal(await s.tick(), true)
  assert.equal(await s.tick(), false)
  t += 60_000
  assert.equal(await s.tick(), true)
  const rows = await store.all<SampleRow>('SELECT * FROM health_samples ORDER BY t')
  assert.equal(rows.length, 2)
  assert.equal(Number(rows[0]!.requests), 2)
  assert.equal(Number(rows[0]!.errors), 1)
  assert.equal(Number(rows[0]!.rss), 1)
  assert.equal(Number(rows[1]!.requests), 0)
  await store.close()
})
