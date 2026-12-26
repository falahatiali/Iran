/* A small OTLP/HTTP+JSON sender (https://opentelemetry.io/docs/specs/otlp/#otlphttp): spans, metrics and log records
 * go to a collector such as OpenObserve in the JSON encoding. It is written out here, not taken from the
 * OpenTelemetry SDK, to keep the server's dependency list and memory small. Nothing in this file throws to its
 * caller: a collector that is down costs a few dropped records and a pause, never a failed request. */

export type AttrValue = string | number | boolean | undefined | null
export type Attrs = Record<string, AttrValue>

interface KeyValue { key: string; value: { stringValue?: string; intValue?: string; doubleValue?: number; boolValue?: boolean } }

export function toAttributes(attrs: Attrs | undefined): KeyValue[] {
  const out: KeyValue[] = []
  for (const [key, v] of Object.entries(attrs ?? {})) {
    if (v === undefined || v === null) continue
    if (typeof v === 'string') out.push({ key, value: { stringValue: v } })
    else if (typeof v === 'boolean') out.push({ key, value: { boolValue: v } })
    else if (Number.isFinite(v)) out.push(Number.isInteger(v) ? { key, value: { intValue: String(v) } } : { key, value: { doubleValue: v } })
  }
  return out
}

const nano = (ms: number) => (BigInt(Math.round(ms * 1000)) * 1000n).toString()

export interface Resource { serviceName: string; serviceVersion?: string; environment?: string; instance?: string }
const resourceOf = (r: Resource) => ({
  attributes: toAttributes({
    'service.name': r.serviceName,
    'service.version': r.serviceVersion,
    'deployment.environment': r.environment,
    'service.instance.id': r.instance,
    'telemetry.sdk.name': 'iiraan-otlp-json',
    'telemetry.sdk.language': 'nodejs',
  }),
})
const SCOPE = { name: 'iiraan.observability' }

export interface SpanData {
  traceId: string
  spanId: string
  parentSpanId?: string
  name: string
  /** 2 server, 3 client, 1 internal */
  kind: 1 | 2 | 3
  startMs: number
  endMs: number
  attributes?: Attrs
  error?: string
}

export function encodeSpans(r: Resource, spans: SpanData[]) {
  return {
    resourceSpans: [{
      resource: resourceOf(r),
      scopeSpans: [{
        scope: SCOPE,
        spans: spans.map((s) => ({
          traceId: s.traceId, spanId: s.spanId, ...(s.parentSpanId ? { parentSpanId: s.parentSpanId } : {}),
          name: s.name, kind: s.kind,
          startTimeUnixNano: nano(s.startMs), endTimeUnixNano: nano(s.endMs),
          attributes: toAttributes(s.attributes),
          status: s.error ? { code: 2, message: s.error } : { code: 0 },
        })),
      }],
    }],
  }
}

export type MetricPoint =
  | { kind: 'gauge'; name: string; unit?: string; description?: string; attrs?: Attrs; value: number }
  | { kind: 'sum'; name: string; unit?: string; description?: string; attrs?: Attrs; value: number; startMs: number }
  | { kind: 'histogram'; name: string; unit?: string; description?: string; attrs?: Attrs; startMs: number; bounds: number[]; counts: number[]; count: number; sum: number; min?: number; max?: number }

export function encodeMetrics(r: Resource, points: MetricPoint[], nowMs: number) {
  const byName = new Map<string, MetricPoint[]>()
  for (const p of points) byName.set(p.name, [...(byName.get(p.name) ?? []), p])
  const metrics = [...byName.entries()].map(([name, ps]) => {
    const first = ps[0]!
    const base = { name, unit: first.unit ?? '', description: first.description ?? '' }
    const time = nano(nowMs)
    if (first.kind === 'gauge') {
      return { ...base, gauge: { dataPoints: ps.map((p) => ({ attributes: toAttributes(p.attrs), timeUnixNano: time, asDouble: (p as { value: number }).value })) } }
    }
    if (first.kind === 'sum') {
      return { ...base, sum: { aggregationTemporality: 2, isMonotonic: true, dataPoints: ps.map((p) => { const s = p as Extract<MetricPoint, { kind: 'sum' }>; return { attributes: toAttributes(s.attrs), startTimeUnixNano: nano(s.startMs), timeUnixNano: time, asDouble: s.value } }) } }
    }
    return {
      ...base,
      histogram: {
        aggregationTemporality: 2,
        dataPoints: ps.map((p) => {
          const h = p as Extract<MetricPoint, { kind: 'histogram' }>
          return {
            attributes: toAttributes(h.attrs), startTimeUnixNano: nano(h.startMs), timeUnixNano: time,
            count: String(h.count), sum: h.sum, bucketCounts: h.counts.map(String), explicitBounds: h.bounds,
            ...(h.min !== undefined ? { min: h.min } : {}), ...(h.max !== undefined ? { max: h.max } : {}),
          }
        }),
      },
    }
  })
  return { resourceMetrics: [{ resource: resourceOf(r), scopeMetrics: [{ scope: SCOPE, metrics }] }] }
}

export interface LogData { timeMs: number; level: 'debug' | 'info' | 'warn' | 'error'; body: string; attributes?: Attrs; traceId?: string; spanId?: string }
const SEVERITY = { debug: [5, 'DEBUG'], info: [9, 'INFO'], warn: [13, 'WARN'], error: [17, 'ERROR'] } as const

export function encodeLogs(r: Resource, logs: LogData[]) {
  return {
    resourceLogs: [{
      resource: resourceOf(r),
      scopeLogs: [{
        scope: SCOPE,
        logRecords: logs.map((l) => ({
          timeUnixNano: nano(l.timeMs), observedTimeUnixNano: nano(l.timeMs),
          severityNumber: SEVERITY[l.level][0], severityText: SEVERITY[l.level][1],
          body: { stringValue: l.body }, attributes: toAttributes(l.attributes),
          ...(l.traceId ? { traceId: l.traceId } : {}), ...(l.spanId ? { spanId: l.spanId } : {}),
        })),
      }],
    }],
  }
}

export interface SenderOptions {
  endpoint: string
  headers: Record<string, string>
  timeoutMs?: number
  fetchImpl?: typeof fetch
  now?: () => number
  /** called once when the collector starts failing, and once when it answers again */
  onState?: (up: boolean, detail?: string) => void
}

/** POSTs JSON to `<endpoint>/v1/<signal>`. After a failure it stays quiet for a while (growing to 5 minutes) so a
 * dead collector is not hammered; what arrives in that time is dropped by the caller's queue. */
export function createSender(o: SenderOptions) {
  const doFetch = o.fetchImpl ?? fetch
  const now = o.now ?? Date.now
  const base = o.endpoint.replace(/\/+$/, '')
  let pauseUntil = 0
  let failures = 0
  let up = true
  return {
    get paused() { return now() < pauseUntil },
    async send(signal: 'traces' | 'metrics' | 'logs', body: unknown): Promise<boolean> {
      if (now() < pauseUntil) return false
      try {
        const res = await doFetch(`${base}/v1/${signal}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...o.headers },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(o.timeoutMs ?? 5000),
        })
        if (!res.ok) throw new Error(`collector answered ${res.status}`)
        await res.arrayBuffer().catch(() => undefined)
        failures = 0
        if (!up) { up = true; o.onState?.(true) }
        return true
      } catch (e) {
        failures++
        pauseUntil = now() + Math.min(300_000, 5_000 * 2 ** Math.min(failures - 1, 6))
        if (up) { up = false; o.onState?.(false, e instanceof Error ? e.message : String(e)) }
        return false
      }
    },
  }
}

/** A bounded queue that hands its items on in batches. Over `maxQueue` the oldest are dropped (counted). */
export function createBatcher<T>(flush: (items: T[]) => Promise<unknown>, o: { maxQueue?: number; batch?: number; intervalMs?: number; schedule?: boolean } = {}) {
  const maxQueue = o.maxQueue ?? 2000
  const batch = o.batch ?? 200
  let queue: T[] = []
  let dropped = 0
  let busy = false
  async function drain() {
    if (busy) return
    busy = true
    try {
      while (queue.length) {
        const items = queue.splice(0, batch)
        try { await flush(items) } catch { /* the sender already swallows; nothing may escape */ }
      }
    } finally { busy = false }
  }
  const timer = o.schedule === false ? null : setInterval(() => { void drain() }, o.intervalMs ?? 5000)
  timer?.unref?.()
  return {
    push(item: T) {
      queue.push(item)
      if (queue.length > maxQueue) { dropped += queue.length - maxQueue; queue = queue.slice(-maxQueue) }
      if (queue.length >= batch) void drain()
    },
    flush: drain,
    get size() { return queue.length },
    get dropped() { return dropped },
    stop() { if (timer) clearInterval(timer) },
  }
}
