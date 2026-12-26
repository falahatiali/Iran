/* eslint-disable @typescript-eslint/no-explicit-any -- the collector's JSON payloads are inspected loosely in these tests */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseHeaders, readObsConfig } from './config'
import { describeSql, setDbHook, traced } from './db'
import { createBatcher, createSender, encodeLogs, encodeMetrics, encodeSpans, toAttributes } from './otlp'
import { createMetricStore, createTelemetry, routeOf } from './telemetry'
import { createLogger } from '../log'

const R = { serviceName: 'iiraan', serviceVersion: 'v1', environment: 'test' }

test('config: off unless OTEL_ENABLED says on; the headers keep "=" in a value', () => {
  assert.equal(readObsConfig({}).enabled, false)
  assert.equal(readObsConfig({ OTEL_ENABLED: 'on' }).enabled, true)
  assert.equal(readObsConfig({ OTEL_ENABLED: 'off' }).enabled, false)
  assert.deepEqual(parseHeaders('Authorization=Basic YWJj==, x-org=a'), { Authorization: 'Basic YWJj==', 'x-org': 'a' })
  const c = readObsConfig({ OTEL_ENABLED: '1', OTEL_TRACES_SAMPLER_ARG: '7', OTEL_SLOW_MS: '5' })
  assert.equal(c.sampleRate, 1) // clamped
  assert.equal(c.slowMs, 50)
  assert.equal(c.endpoint, 'http://openobserve:5080/api/default')
})

test('otlp: attributes are typed, empty values are left out', () => {
  assert.deepEqual(toAttributes({ a: 'x', b: 3, c: 1.5, d: true, e: undefined, f: null, g: NaN }), [
    { key: 'a', value: { stringValue: 'x' } }, { key: 'b', value: { intValue: '3' } },
    { key: 'c', value: { doubleValue: 1.5 } }, { key: 'd', value: { boolValue: true } },
  ])
})

test('otlp: a span encodes with nanosecond strings, its parent and an error status', () => {
  const b = encodeSpans(R, [{ traceId: 'a'.repeat(32), spanId: 'b'.repeat(16), parentSpanId: 'c'.repeat(16), name: 'select x', kind: 3, startMs: 1000.5, endMs: 1002, error: 'boom' }])
  const s = b.resourceSpans[0]!.scopeSpans[0]!.spans[0]!
  assert.equal(s.startTimeUnixNano, '1000500000')
  assert.equal(s.endTimeUnixNano, '1002000000')
  assert.equal(s.parentSpanId, 'c'.repeat(16))
  assert.deepEqual(s.status, { code: 2, message: 'boom' })
  assert.equal(b.resourceSpans[0]!.resource.attributes.find((a) => a.key === 'service.name')!.value.stringValue, 'iiraan')
})

test('otlp: metrics group by name into gauge, sum and histogram', () => {
  const b = encodeMetrics(R, [
    { kind: 'gauge', name: 'g', value: 2 },
    { kind: 'sum', name: 's', value: 5, startMs: 0, attrs: { a: 'x' } },
    { kind: 'histogram', name: 'h', startMs: 0, bounds: [1, 5], counts: [1, 0, 2], count: 3, sum: 20, min: 0.5, max: 9 },
  ], 2000)
  const m = b.resourceMetrics[0]!.scopeMetrics[0]!.metrics as Array<Record<string, any>>
  assert.deepEqual(m.map((x) => x.name), ['g', 's', 'h'])
  assert.equal(m[1]!.sum.aggregationTemporality, 2)
  assert.deepEqual(m[2]!.histogram.dataPoints[0].bucketCounts, ['1', '0', '2'])
  assert.equal(m[2]!.histogram.dataPoints[0].count, '3')
})

test('otlp: a log record carries severity and trace ids', () => {
  const b = encodeLogs(R, [{ timeMs: 1, level: 'error', body: 'x', traceId: 't', spanId: 's' }])
  const l = b.resourceLogs[0]!.scopeLogs[0]!.logRecords[0]!
  assert.equal(l.severityNumber, 17)
  assert.equal(l.severityText, 'ERROR')
  assert.equal(l.traceId, 't')
})

test('sender: a failing collector pauses sending, tells once, and recovers; it never throws', async () => {
  let t = 0
  let ok = false
  const calls: string[] = []
  const states: boolean[] = []
  const s = createSender({
    endpoint: 'http://c/api/default/', headers: { a: 'b' }, now: () => t, onState: (up) => states.push(up),
    fetchImpl: (async (url: string) => { calls.push(url); if (!ok) throw new Error('down'); return new Response('{}', { status: 200 }) }) as unknown as typeof fetch,
  })
  assert.equal(await s.send('traces', {}), false)
  assert.equal(await s.send('traces', {}), false) // paused: no second call
  assert.equal(calls.length, 1)
  assert.equal(calls[0], 'http://c/api/default/v1/traces')
  t += 6000; ok = true
  assert.equal(await s.send('logs', {}), true)
  assert.deepEqual(states, [false, true])
})

test('sender: a 5xx answer counts as a failure', async () => {
  const s = createSender({ endpoint: 'http://c', headers: {}, fetchImpl: (async () => new Response('no', { status: 503 })) as unknown as typeof fetch })
  assert.equal(await s.send('metrics', {}), false)
})

test('batcher: hands on in batches and drops the oldest beyond its bound', async () => {
  const seen: number[][] = []
  const b = createBatcher<number>(async (items) => { seen.push(items) }, { maxQueue: 5, batch: 100, schedule: false })
  for (let i = 0; i < 8; i++) b.push(i)
  assert.equal(b.dropped, 3)
  await b.flush()
  assert.deepEqual(seen, [[3, 4, 5, 6, 7]])
})

test('routeOf: few series, no names, no ids', () => {
  assert.equal(routeOf('/'), '/')
  assert.equal(routeOf('/king'), '/king')
  assert.equal(routeOf('/king/cyrus-the-great'), '/king/:x')
  assert.equal(routeOf('/u/some-reader/followers'), '/u/:x')
  assert.equal(routeOf('/assets/index-abc123.js'), '/assets')
  assert.equal(routeOf('/_server/abc?x=1'), '/_server')
  assert.equal(routeOf('/%D8%AA%D8%A7%D8%B1%DB%8C%D8%AE'), '/:x')
})

test('metric store: a runaway label set folds into one overflow series', () => {
  const m = createMetricStore(0)
  for (let i = 0; i < 700; i++) m.count('c', { id: String(i) })
  assert.ok(m.size <= 501)
})

test('describeSql: the operation and first table, never values', () => {
  assert.deepEqual(describeSql('  SELECT a FROM comments WHERE id = ?'), { op: 'select', table: 'comments' })
  assert.deepEqual(describeSql('INSERT INTO "sessions" (a) VALUES (?)'), { op: 'insert', table: 'sessions' })
  assert.deepEqual(describeSql('PRAGMA optimize'), { op: 'pragma' })
  assert.equal(describeSql('EXPLAIN x').op, 'other')
})

test('traced: with no hook it only runs; with one it times, and an error passes through untouched', async () => {
  setDbHook(null)
  assert.equal(await traced('sqlite', 'SELECT 1', async () => 7), 7)
  const events: string[] = []
  setDbHook((system, sql) => { events.push(`start ${system} ${sql}`); return (e) => events.push(e ? `fail ${(e as Error).message}` : 'end') })
  try {
    assert.equal(await traced('postgresql', 'SELECT 2', async () => 8), 8)
    await assert.rejects(traced('sqlite', 'SELECT 3', async () => { throw new Error('bad') }), /bad/)
    // a hook that itself throws can never break the query
    setDbHook(() => { throw new Error('hook') })
    assert.equal(await traced('sqlite', 'SELECT 4', async () => 9), 9)
  } finally { setDbHook(null) }
  assert.deepEqual(events, ['start postgresql SELECT 2', 'end', 'start sqlite SELECT 3', 'fail bad'])
})

function fixture(over: Partial<ReturnType<typeof readObsConfig>> = {}, random = () => 0.99) {
  const sent: Array<{ url: string; body: any; headers: Record<string, string> }> = []
  let t = 1_000_000
  const cfg = { ...readObsConfig({ OTEL_ENABLED: 'on', OTEL_EXPORTER_OTLP_ENDPOINT: 'http://c/api/default', OTEL_EXPORTER_OTLP_HEADERS: 'Authorization=Basic x' }), ...over }
  const tel = createTelemetry(cfg, {
    timers: false, now: () => t, random,
    fetchImpl: (async (url: string, init: RequestInit) => { sent.push({ url, body: JSON.parse(String(init.body)), headers: init.headers as Record<string, string> }); return new Response('{}') }) as unknown as typeof fetch,
  })
  return { tel, sent, advance: (ms: number) => { t += ms } }
}
const spansOf = (sent: ReturnType<typeof fixture>['sent']) => sent.filter((s) => s.url.endsWith('/v1/traces')).flatMap((s) => s.body.resourceSpans[0].scopeSpans[0].spans as any[])

test('telemetry: an unsampled fast request keeps no trace but is counted', async () => {
  const { tel, sent, advance } = fixture()
  const req = new Request('http://site/king/cyrus?secret=1')
  tel.begin(req); advance(20); tel.finish(req, 200)
  await tel.flush()
  assert.equal(spansOf(sent).length, 0)
  const c = tel.metrics.points().find((p) => p.name === 'http.server.requests')!
  assert.deepEqual(c.attrs, { 'http.request.method': 'GET', 'http.route': '/king/:x', 'http.response.status_class': '2xx' })
})

test('telemetry: a failed request keeps its whole trace, with the database child, and no query string', async () => {
  const { tel, sent, advance } = fixture()
  const req = new Request('http://site/king/cyrus?token=abc', { headers: { cookie: 'sid=1', 'x-forwarded-for': '1.2.3.4' } })
  tel.begin(req)
  const end = tel.dbHook('postgresql', 'SELECT * FROM comments WHERE id = ?')
  advance(30); end()
  advance(10)
  tel.fail(req, new Error('exploded for reader@example.com'))
  tel.finish(req, 500)
  await tel.flush()
  const spans = spansOf(sent)
  assert.equal(spans.length, 2)
  const root = spans.find((s) => !s.parentSpanId)!
  const child = spans.find((s) => s.parentSpanId)!
  assert.equal(child.parentSpanId, root.spanId)
  assert.equal(child.traceId, root.traceId)
  assert.equal(root.name, 'GET /king/:x')
  assert.equal(root.status.code, 2)
  const json = JSON.stringify(spans)
  assert.ok(!json.includes('token=abc') && !json.includes('1.2.3.4') && !json.includes('sid=1'), 'no query, cookie or address')
  assert.ok(!json.includes('reader@example.com'), 'an address in an error message is redacted')
  assert.equal(sent[0]!.headers.Authorization, 'Basic x')
})

test('telemetry: a sampled request and a slow one are kept; /healthz never has a span', async () => {
  const sampled = fixture({}, () => 0)
  const r1 = new Request('http://site/about'); sampled.tel.begin(r1); sampled.tel.finish(r1, 200)
  const h = new Request('http://site/healthz'); sampled.tel.begin(h); sampled.tel.finish(h, 200)
  await sampled.tel.flush()
  assert.deepEqual(spansOf(sampled.sent).map((s) => s.name), ['GET /about'])
  const slow = fixture()
  const r2 = new Request('http://site/about'); slow.tel.begin(r2); slow.advance(2000); slow.tel.finish(r2, 200)
  await slow.tel.flush()
  assert.equal(spansOf(slow.sent).length, 1)
  assert.equal(spansOf(slow.sent)[0]!.attributes.find((a: any) => a.key === 'iiraan.sampled_by').value.stringValue, 'slow')
})

test('telemetry: metrics export carries process gauges, request histogram and query histogram', async () => {
  const { tel, sent, advance } = fixture()
  const req = new Request('http://site/'); tel.begin(req)
  const end = tel.dbHook('sqlite', 'SELECT 1 FROM dynasties'); advance(4); end(new Error('x'))
  advance(10); tel.finish(req, 200)
  await tel.flushMetrics()
  const m = sent.find((s) => s.url.endsWith('/v1/metrics'))!.body.resourceMetrics[0].scopeMetrics[0].metrics as Array<{ name: string }>
  const names = m.map((x) => x.name)
  for (const n of ['process.memory.rss', 'process.cpu.time', 'http.server.duration', 'http.server.requests', 'db.client.duration', 'db.client.errors']) assert.ok(names.includes(n), n)
})

test('telemetry: log lines are forwarded with their fields, without the logger\'s own scope; stop() removes the hook', async () => {
  const { tel, sent } = fixture()
  const writes: string[] = []
  const keep = console.info; console.info = (l: string) => { writes.push(l) }
  try {
    tel.start()
    createLogger('comments').info('posted', { n: 3, nested: { a: 1 } })
    createLogger('observability').info('not forwarded')
    await tel.flush()
    await tel.stop()
    createLogger('comments').info('after stop')
  } finally { console.info = keep }
  const recs = sent.filter((s) => s.url.endsWith('/v1/logs')).flatMap((s) => s.body.resourceLogs[0].scopeLogs[0].logRecords as any[])
  const bodies = recs.map((r) => r.body.stringValue)
  assert.ok(bodies.includes('posted'))
  assert.ok(!bodies.includes('not forwarded') && !bodies.includes('after stop'))
  const posted = recs.find((r) => r.body.stringValue === 'posted')
  assert.equal(posted.attributes.find((a: any) => a.key === 'n').value.intValue, '3')
  assert.equal(posted.attributes.find((a: any) => a.key === 'nested').value.stringValue, '{"a":1}')
})
