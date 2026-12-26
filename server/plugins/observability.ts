/* Starts the server's telemetry (src/server/observability/telemetry.ts) when OTEL_ENABLED=on: traces, metrics and log
 * lines go to the collector named in OTEL_EXPORTER_OTLP_ENDPOINT (docs/observability.md). With the switch off this
 * does nothing, and with it on a failure here or a collector that is down never touches a request. */
import { definePlugin } from 'nitro'
import { readObsConfig } from '../../src/server/observability/config'
import { createLogger } from '../../src/server/log'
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

export default definePlugin((nitroApp) => {
  const cfg = readObsConfig()
  if (!cfg.enabled) return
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
