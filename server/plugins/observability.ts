/* Starts the server's telemetry (src/server/observability/telemetry.ts) when OTEL_ENABLED=on: traces, metrics and log
 * lines go to the collector named in OTEL_EXPORTER_OTLP_ENDPOINT (docs/observability.md). With the switch off this
 * does nothing, and with it on a failure here or a collector that is down never touches a request. */
import { definePlugin } from 'nitro'
import { readObsConfig } from '../../src/server/observability/config'
import { createLogger, onLog } from '../../src/server/log'
import { recordLine, recordRequest, setCollector } from '../../src/server/observability/live'
import { routeOf } from '../../src/server/observability/telemetry'
import type { MetricPoint } from '../../src/server/observability/otlp'
import type { PgQuerier } from '../../src/server/observability/pgStats'

/** Postgres' own numbers, when the readers' database is Postgres; the pool is the site's own (never a second connection set) */
async function postgresNumbers(): Promise<(() => Promise<MetricPoint[]>) | undefined> {
  try {
    const { readConnection } = await import('../../src/server/db/connection')
    if (readConnection().dialect !== 'pgsql') return undefined
    const { openReaders } = await import('../../src/server/db/readers')
    const { createPgStats } = await import('../../src/server/observability/pgStats')
    const pool = ((await openReaders()) as unknown as { pool?: PgQuerier }).pool
    if (!pool) return undefined
    const stats = createPgStats(pool, { startMs: Date.now() })
    return () => stats.collect()
  } catch (e) {
    createLogger('observability').warn('postgres numbers are off', { error: e instanceof Error ? e.message : String(e) })
    return undefined
  }
}

/** the minute-by-minute history for the admin's health charts (see health/samples.ts); on in production, HEALTH_SAMPLES=off stops it */
function startSampler() {
  const flag = (process.env.HEALTH_SAMPLES ?? '').trim().toLowerCase()
  if (flag === 'off' || (flag !== 'on' && process.env.NODE_ENV !== 'production')) return
  const log = createLogger('health')
  // a little after boot, so the first requests are not slowed by opening the database
  setTimeout(() => {
    void (async () => {
      try {
        const { openReaders } = await import('../../src/server/db/readers')
        const { createSampler } = await import('../../src/server/health/samples')
        const { gauges } = await import('../../src/server/health/collect')
        const sampler = createSampler(await openReaders(), gauges)
        const timer = setInterval(() => { void sampler.tick().catch((e) => log.warn('health sample not written', { error: e instanceof Error ? e.message : String(e) })) }, 60_000)
        timer.unref()
      } catch (e) { log.warn('health history is off', { error: e instanceof Error ? e.message : String(e) }) }
    })()
  }, 20_000).unref()
}

export default definePlugin((nitroApp) => {
  startSampler()
  // The numbers behind the admin's health page: always on, kept in memory, sent nowhere (see observability/live.ts)
  const started = new WeakMap<Request, number>()
  const quietly = (f: () => void) => { try { f() } catch { /* counting must not fail a request */ } }
  nitroApp.hooks.hook('request', (event) => quietly(() => {
    if (new URL(event.req.url).pathname !== '/healthz') started.set(event.req, performance.now())
  }))
  nitroApp.hooks.hook('response', (res, event) => quietly(() => {
    const t0 = started.get(event.req)
    if (t0 !== undefined) { started.delete(event.req); recordRequest(res.status, performance.now() - t0, Date.now(), routeOf(new URL(event.req.url).pathname)) }
  }))
  onLog((e) => quietly(() => { if (e.level === 'warn' || e.level === 'error') recordLine(e.level, e.scope, e.msg) }))

  const cfg = readObsConfig()
  if (!cfg.enabled) return
  setCollector({ on: true })
  const log = createLogger('observability')
  import('../../src/server/observability/telemetry').then(async ({ createTelemetry }) => {
    const t = createTelemetry(cfg, { extraMetrics: await postgresNumbers() })
    t.start()
    const safe = (f: () => void) => { try { f() } catch { /* telemetry must not fail a request */ } }
    nitroApp.hooks.hook('request', (event) => safe(() => { t.begin(event.req) }))
    nitroApp.hooks.hook('response', (res, event) => safe(() => t.finish(event.req, res.status)))
    nitroApp.hooks.hook('error', (error, ctx) => safe(() => t.fail(ctx.event?.req, error)))
    nitroApp.hooks.hook('close', async () => { await t.stop() })
  }).catch((e) => log.error('telemetry did not start', e))
})
