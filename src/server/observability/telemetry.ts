/* The server's telemetry: one span per request (with a child span per database statement), request and query
 * metrics, process gauges and the log lines, sent to a collector over OTLP/HTTP+JSON (./otlp.ts).
 *
 * Privacy: a span or metric never carries an IP, a cookie, a header, a query string, a user id or a statement's
 * values (the SQL only ever holds `?`). The path is the URL's path, run through the log's redaction. This is the
 * server's own health view; who read what stays in the journey log of the admin panel.
 *
 * Cost: failed requests and slow ones keep their whole trace; the rest are sampled (OTEL_TRACES_SAMPLER_ARG, 10 %).
 * Every queue is bounded, and a collector that is down only pauses the sending. Nothing here can fail a request. */
import { AsyncLocalStorage } from 'node:async_hooks'
import { randomBytes } from 'node:crypto'
import { monitorEventLoopDelay } from 'node:perf_hooks'
import type { ObsConfig } from './config'
import { describeSql, setDbHook, type DbHook } from './db'
import { createBatcher, createSender, encodeLogs, encodeMetrics, encodeSpans, type Attrs, type LogData, type MetricPoint, type Resource, type SpanData } from './otlp'
import { createLogger, onLog, type LogEntry } from '../log'
import { setCollector } from './live'
import { redactText } from '../log/redact'

const SKIP_SPANS = new Set(['/healthz'])
const HTTP_BOUNDS = [5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10000]
const DB_BOUNDS = [1, 2, 5, 10, 25, 50, 100, 250, 500, 1000, 5000]
const MAX_SERIES = 500
const MAX_CHILD_SPANS = 60

/** `/king/<name>?x=1` to `/king/:x`: the first segment and a placeholder, so the series stay few and no name or id leaks */
export function routeOf(pathname: string): string {
  const segs = pathname.split('?')[0]!.split('/').filter(Boolean)
  if (!segs.length) return '/'
  const first = segs[0]!
  if (first === '_server' || first === '_serverFn') return '/_server'
  if (/^(assets|_build|fonts|media|images|og)$/.test(first)) return `/${first}`
  if (/^[a-z][a-z0-9-]{0,30}$/i.test(first) === false) return '/:x'
  return segs.length > 1 ? `/${first}/:x` : `/${first}`
}

export interface RequestCtx {
  traceId: string
  spanId: string
  startMs: number
  route: string
  path: string
  method: string
  sampled: boolean
  spans: SpanData[]
  error?: string
}

type Counter = { kind: 'sum'; name: string; attrs: Attrs; value: number }
type Hist = { kind: 'histogram'; name: string; attrs: Attrs; bounds: number[]; counts: number[]; count: number; sum: number; min: number; max: number }

export function createMetricStore(startMs: number) {
  const series = new Map<string, Counter | Hist>()
  const slot = <T extends Counter | Hist>(name: string, attrs: Attrs, make: (a: Attrs) => T): T => {
    let key = name + JSON.stringify(attrs)
    let s = series.get(key) as T | undefined
    if (!s) {
      if (series.size >= MAX_SERIES) { attrs = { overflow: true }; key = name + JSON.stringify(attrs); s = series.get(key) as T | undefined }
      if (!s) { s = make(attrs); series.set(key, s) }
    }
    return s
  }
  return {
    count(name: string, attrs: Attrs, inc = 1) { slot<Counter>(name, attrs, (a) => ({ kind: 'sum', name, attrs: a, value: 0 })).value += inc },
    observe(name: string, attrs: Attrs, value: number, bounds: number[]) {
      const h = slot<Hist>(name, attrs, (a) => ({ kind: 'histogram', name, attrs: a, bounds, counts: new Array(bounds.length + 1).fill(0) as number[], count: 0, sum: 0, min: Infinity, max: -Infinity }))
      let i = 0
      while (i < h.bounds.length && value > h.bounds[i]!) i++
      h.counts[i]!++; h.count++; h.sum += value; h.min = Math.min(h.min, value); h.max = Math.max(h.max, value)
    },
    points(): MetricPoint[] {
      return [...series.values()].map((s): MetricPoint => s.kind === 'sum'
        ? { kind: 'sum', name: s.name, attrs: s.attrs, value: s.value, startMs, unit: '{request}' }
        : { kind: 'histogram', name: s.name, attrs: s.attrs, startMs, bounds: s.bounds, counts: [...s.counts], count: s.count, sum: s.sum, min: s.min, max: s.max, unit: 'ms' })
    },
    get size() { return series.size },
  }
}

export interface TelemetryDeps {
  fetchImpl?: typeof fetch
  now?: () => number
  random?: () => number
  /** tests turn the timers off and call flush() themselves */
  timers?: boolean
  /** more metrics to send with each export (Postgres' own numbers); it must never throw */
  extraMetrics?: () => Promise<MetricPoint[]>
}

const hex = (bytes: number) => randomBytes(bytes).toString('hex')

export function createTelemetry(cfg: ObsConfig, deps: TelemetryDeps = {}) {
  const now = deps.now ?? Date.now
  const random = deps.random ?? Math.random
  const log = createLogger('observability')
  const resource: Resource = { serviceName: cfg.serviceName, serviceVersion: cfg.serviceVersion, environment: cfg.environment, instance: hex(4) }
  const startMs = now()
  const als = new AsyncLocalStorage<RequestCtx>()
  const metrics = createMetricStore(startMs)
  const sender = createSender({
    endpoint: cfg.endpoint, headers: cfg.headers, fetchImpl: deps.fetchImpl, now,
    onState: (up, detail) => { setCollector({ up, detail: up ? undefined : redactText(detail ?? '').slice(0, 160) }); if (up) log.info('collector answers again'); else log.warn('collector is not answering; telemetry is paused and dropped for now', { detail: redactText(detail ?? '') }) },
  })
  const timers = deps.timers !== false
  const spanQueue = createBatcher<SpanData>((items) => sender.send('traces', encodeSpans(resource, items)), { schedule: timers })
  const logQueue = createBatcher<LogData>((items) => sender.send('logs', encodeLogs(resource, items)), { schedule: timers, maxQueue: 3000 })
  const requests = new WeakMap<object, RequestCtx>()
  const loopDelay = monitorEventLoopDelay({ resolution: 20 })
  let lastCpu = process.cpuUsage()
  let lastCpuAt = now()
  const cpuTotal = { user: 0, system: 0 }

  const exportSpans = (spans: SpanData[]) => { for (const s of spans) spanQueue.push(s) }

  function begin(req: Request): RequestCtx | null {
    let path = '/'
    try { path = new URL(req.url, 'http://localhost').pathname } catch { /* a malformed URL is counted as "/" */ }
    const ctx: RequestCtx = {
      traceId: hex(16), spanId: hex(8), startMs: now(), route: routeOf(path), path: redactText(path).slice(0, 200), method: req.method,
      sampled: random() < cfg.sampleRate, spans: [],
    }
    requests.set(req, ctx)
    als.enterWith(ctx)
    return ctx
  }

  function finish(req: Request, status: number) {
    const ctx = requests.get(req)
    if (!ctx) return
    requests.delete(req)
    const end = now()
    const ms = end - ctx.startMs
    const cls = `${Math.floor(status / 100)}xx`
    const attrs = { 'http.request.method': ctx.method, 'http.route': ctx.route, 'http.response.status_class': cls }
    metrics.count('http.server.requests', attrs)
    metrics.observe('http.server.duration', attrs, ms, HTTP_BOUNDS)
    if (status >= 500 || ctx.error) metrics.count('http.server.errors', { 'http.route': ctx.route })
    if (SKIP_SPANS.has(ctx.path)) return
    const failed = status >= 500 || !!ctx.error
    const slow = ms >= cfg.slowMs
    if (!(ctx.sampled || failed || slow)) return
    exportSpans([
      {
        traceId: ctx.traceId, spanId: ctx.spanId, name: `${ctx.method} ${ctx.route}`, kind: 2, startMs: ctx.startMs, endMs: end,
        attributes: { 'http.request.method': ctx.method, 'http.route': ctx.route, 'url.path': ctx.path, 'http.response.status_code': status, 'iiraan.slow': slow, 'iiraan.sampled_by': failed ? 'error' : slow ? 'slow' : 'rate' },
        ...(failed ? { error: ctx.error ?? `HTTP ${status}` } : {}),
      },
      ...ctx.spans,
    ])
  }

  function fail(req: Request | undefined, error: unknown) {
    const ctx = req ? requests.get(req) : undefined
    if (ctx) ctx.error = redactText(error instanceof Error ? error.message : String(error)).slice(0, 300)
  }

  const dbHook: DbHook = (system, sql) => {
    const t0 = now()
    const ctx = als.getStore()
    const { op, table } = describeSql(sql)
    return (error) => {
      const t1 = now()
      const ms = t1 - t0
      metrics.observe('db.client.duration', { 'db.system': system, 'db.operation': op, ...(table ? { 'db.sql.table': table } : {}) }, ms, DB_BOUNDS)
      if (error) metrics.count('db.client.errors', { 'db.system': system, 'db.operation': op })
      const slow = ms >= Math.min(cfg.slowMs, 500)
      const span: SpanData = {
        traceId: ctx?.traceId ?? hex(16), spanId: hex(8), ...(ctx ? { parentSpanId: ctx.spanId } : {}), kind: 3,
        name: table ? `${op} ${table}` : op, startMs: t0, endMs: t1,
        attributes: { 'db.system': system, 'db.operation': op, 'db.sql.table': table, 'db.statement': redactText(sql.replace(/\s+/g, ' ').trim()).slice(0, 240), 'iiraan.slow': slow },
        ...(error ? { error: redactText(error instanceof Error ? error.message : String(error)).slice(0, 200) } : {}),
      }
      if (ctx) { if (ctx.spans.length < MAX_CHILD_SPANS) ctx.spans.push(span) } else if (slow || error) exportSpans([span]) // work with no request: kept only when it matters
      if (slow) log.warn('slow database statement', { 'db.system': system, op, table, ms })
    }
  }

  function forwardLog(e: LogEntry) {
    if (e.scope === 'observability') return
    const { t, level, scope, msg, ...rest } = e
    const ctx = als.getStore()
    const attributes: Attrs = { 'log.scope': scope }
    for (const [k, v] of Object.entries(rest).slice(0, 30)) {
      attributes[k] = typeof v === 'string' ? v.slice(0, 1000) : typeof v === 'number' || typeof v === 'boolean' ? v : v == null ? undefined : JSON.stringify(v).slice(0, 500)
    }
    logQueue.push({ timeMs: Date.parse(t) || now(), level, body: msg, attributes, ...(ctx ? { traceId: ctx.traceId, spanId: ctx.spanId } : {}) })
  }

  function processPoints(): MetricPoint[] {
    const m = process.memoryUsage()
    const cpu = process.cpuUsage()
    cpuTotal.user += (cpu.user - lastCpu.user) / 1e6
    cpuTotal.system += (cpu.system - lastCpu.system) / 1e6
    lastCpu = cpu; lastCpuAt = now()
    const g = (name: string, value: number, unit: string, attrs?: Attrs): MetricPoint => ({ kind: 'gauge', name, value, unit, attrs })
    const out: MetricPoint[] = [
      g('process.memory.rss', m.rss, 'By'), g('process.memory.heap_used', m.heapUsed, 'By'), g('process.memory.heap_total', m.heapTotal, 'By'), g('process.memory.external', m.external, 'By'),
      g('process.uptime', process.uptime(), 's'),
      { kind: 'sum', name: 'process.cpu.time', unit: 's', attrs: { 'cpu.mode': 'user' }, value: cpuTotal.user, startMs },
      { kind: 'sum', name: 'process.cpu.time', unit: 's', attrs: { 'cpu.mode': 'system' }, value: cpuTotal.system, startMs },
      g('iiraan.telemetry.queue', spanQueue.size + logQueue.size, '{record}'),
      { kind: 'sum', name: 'iiraan.telemetry.dropped', unit: '{record}', value: spanQueue.dropped + logQueue.dropped, startMs },
    ]
    if (loopDelay.count > 0) {
      out.push(g('nodejs.eventloop.delay.p50', loopDelay.percentile(50) / 1e6, 'ms'), g('nodejs.eventloop.delay.p99', loopDelay.percentile(99) / 1e6, 'ms'), g('nodejs.eventloop.delay.max', loopDelay.max / 1e6, 'ms'))
      loopDelay.reset()
    }
    return out
  }

  async function flushMetrics() {
    let extra: MetricPoint[] = []
    try { extra = (await deps.extraMetrics?.()) ?? [] } catch { /* the extra numbers are optional */ }
    await sender.send('metrics', encodeMetrics(resource, [...processPoints(), ...metrics.points(), ...extra], now()))
  }

  let metricsTimer: NodeJS.Timeout | null = null
  let stopLog: (() => void) | null = null
  function start() {
    loopDelay.enable()
    setDbHook(dbHook)
    stopLog = onLog(forwardLog)
    if (timers) { metricsTimer = setInterval(() => { void flushMetrics() }, cfg.metricsIntervalMs); metricsTimer.unref?.() }
    log.info('telemetry on', { endpoint: new URL(cfg.endpoint, 'http://x').origin, sampleRate: cfg.sampleRate, slowMs: cfg.slowMs })
  }
  async function stop() {
    setDbHook(null); stopLog?.(); stopLog = null
    if (metricsTimer) clearInterval(metricsTimer)
    loopDelay.disable()
    spanQueue.stop(); logQueue.stop()
    await Promise.race([Promise.all([spanQueue.flush(), logQueue.flush(), flushMetrics()]), new Promise((r) => setTimeout(r, 3000).unref?.())])
  }

  return {
    start, stop, begin, finish, fail, flushMetrics, dbHook, metrics,
    flush: async () => { await Promise.all([spanQueue.flush(), logQueue.flush()]) },
    currentTrace: () => als.getStore(),
    /** for tests and the admin */
    stats: () => ({ queued: spanQueue.size + logQueue.size, dropped: spanQueue.dropped + logQueue.dropped, paused: sender.paused, series: metrics.size, lastCpuAt }),
  }
}

export type Telemetry = ReturnType<typeof createTelemetry>
