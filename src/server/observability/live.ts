/* What the site knows about itself in the last hour, kept in memory for the admin's «سلامت سامانه» page: requests,
 * server errors and slow answers per minute, the slowest-answer figure, and the last few warnings and errors. It needs
 * no collector, so the page works when OpenObserve is down or never installed.
 *
 * Stored under a global symbol so every bundled chunk of the server shares one store. Nothing here holds a path, a
 * query string, an address, a cookie or a user: a request is only counted and timed; a log line is already redacted
 * by the logger. Small and bounded: 60 minute buckets and 12 lines. */
/** per route group (see routeOf): requests, total ms, slowest ms */
export type RouteStat = [n: number, ms: number, max: number]
export interface Minute { t: number; requests: number; errors: number; slow: number; ms: number; hist: number[]; routes: Record<string, RouteStat> }
export interface LiveLine { at: number; level: 'warn' | 'error'; scope: string; msg: string }
export interface LiveCollector { on: boolean; up: boolean; since: number; detail?: string }
export interface Live {
  startedAt: number
  minutes: Minute[]
  lines: LiveLine[]
  collector: LiveCollector
}

/** answer-time edges in ms; an answer is counted in the first bucket whose edge it does not pass */
export const EDGES = [50, 100, 250, 500, 1000, 1500, 3000, 10_000, Infinity] as const
export const SLOW_MS = 1500
const MINUTE = 60_000
const KEEP = 60
const LINES = 12
const KEY = Symbol.for('iiraan.live')

export function live(): Live {
  const g = globalThis as unknown as Record<symbol, Live | undefined>
  return (g[KEY] ??= { startedAt: Date.now(), minutes: [], lines: [], collector: { on: false, up: true, since: Date.now() } })
}

const ROUTES_PER_MINUTE = 40

export function recordRequest(status: number, ms: number, at = Date.now(), route?: string) {
  const l = live()
  const t = Math.floor(at / MINUTE) * MINUTE
  let m = l.minutes[l.minutes.length - 1]
  if (!m || m.t !== t) {
    m = { t, requests: 0, errors: 0, slow: 0, ms: 0, hist: EDGES.map(() => 0), routes: {} }
    l.minutes.push(m)
    while (l.minutes.length > KEEP) l.minutes.shift()
  }
  m.requests++
  m.ms += ms
  if (status >= 500) m.errors++
  if (ms >= SLOW_MS) m.slow++
  m.hist[EDGES.findIndex((e) => ms <= e)]!++
  if (route) {
    const r = m.routes[route] ?? (Object.keys(m.routes).length < ROUTES_PER_MINUTE ? (m.routes[route] = [0, 0, 0]) : null)
    if (r) { r[0]++; r[1] += ms; if (ms > r[2]) r[2] = ms }
  }
}

export interface RouteRow { route: string; requests: number; avgMs: number; maxMs: number }
/** the route groups of the last `windowMin` minutes, busiest and slowest */
export function routeTable(windowMin = 60, at = Date.now()): { busiest: RouteRow[]; slowest: RouteRow[] } {
  const from = at - windowMin * MINUTE
  const sum = new Map<string, RouteStat>()
  for (const m of live().minutes) {
    if (m.t + MINUTE <= from) continue
    for (const [k, v] of Object.entries(m.routes)) {
      const a = sum.get(k) ?? [0, 0, 0]
      a[0] += v[0]; a[1] += v[1]; a[2] = Math.max(a[2], v[2])
      sum.set(k, a)
    }
  }
  const rows = [...sum].map(([route, [requests, ms, maxMs]]) => ({ route, requests, avgMs: Math.round(ms / requests), maxMs: Math.round(maxMs) }))
  return {
    busiest: rows.slice().sort((a, b) => b.requests - a.requests).slice(0, 8),
    // a route needs a few requests before its average means anything
    slowest: rows.filter((r) => r.requests >= 3).sort((a, b) => b.avgMs - a.avgMs).slice(0, 8),
  }
}

export function recordLine(level: 'warn' | 'error', scope: string, msg: string, at = Date.now()) {
  const l = live()
  l.lines.push({ at, level, scope, msg: msg.slice(0, 200) })
  while (l.lines.length > LINES) l.lines.shift()
}

export function setCollector(patch: Partial<LiveCollector>) {
  const c = live().collector
  const wasUp = c.up
  Object.assign(c, patch)
  if (patch.up !== undefined && patch.up !== wasUp) c.since = Date.now()
}

/** a percentile read from the answer-time buckets, placed inside its bucket (a straight line between the two edges) */
export function percentile(hist: number[], total: number, q: number): number | null {
  if (!total) return null
  const want = total * q
  let seen = 0
  for (let i = 0; i < hist.length; i++) {
    const n = hist[i]!
    if (n > 0 && seen + n >= want) {
      const lo = i === 0 ? 0 : EDGES[i - 1]!
      const hi = Number.isFinite(EDGES[i]) ? EDGES[i]! : SLOW_MS * 2
      return Math.round(lo + ((want - seen) / n) * (hi - lo))
    }
    seen += n
  }
  return null
}

export interface Summary { windowMin: number; requests: number; errors: number; slow: number; avgMs: number | null; p95Ms: number | null; perMinute: { t: number; requests: number; errors: number }[] }

/** the last `windowMin` minutes as one figure (a 95th percentile read from the buckets: an upper bound, to the edge) */
export function summarize(windowMin = 15, at = Date.now()): Summary {
  const from = at - windowMin * MINUTE
  const ms = live().minutes.filter((m) => m.t + MINUTE > from)
  const requests = ms.reduce((a, m) => a + m.requests, 0)
  const hist = EDGES.map((_, i) => ms.reduce((a, m) => a + (m.hist[i] ?? 0), 0))
  const p95 = requests ? percentile(hist, requests, 0.95) : null
  return {
    windowMin, requests,
    errors: ms.reduce((a, m) => a + m.errors, 0), slow: ms.reduce((a, m) => a + m.slow, 0),
    avgMs: requests ? Math.round(ms.reduce((a, m) => a + m.ms, 0) / requests) : null, p95Ms: p95,
    perMinute: ms.map((m) => ({ t: m.t, requests: m.requests, errors: m.errors })),
  }
}
