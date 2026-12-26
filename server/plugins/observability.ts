/* Starts the server's telemetry (src/server/observability/telemetry.ts) when OTEL_ENABLED=on: traces, metrics and log
 * lines go to the collector named in OTEL_EXPORTER_OTLP_ENDPOINT (docs/observability.md). With the switch off this
 * does nothing, and with it on a failure here or a collector that is down never touches a request. */
import { definePlugin } from 'nitro'
import { readObsConfig } from '../../src/server/observability/config'
import { createLogger } from '../../src/server/log'

export default definePlugin((nitroApp) => {
  const cfg = readObsConfig()
  if (!cfg.enabled) return
  const log = createLogger('observability')
  import('../../src/server/observability/telemetry').then(({ createTelemetry }) => {
    const t = createTelemetry(cfg)
    t.start()
    const safe = (f: () => void) => { try { f() } catch { /* telemetry must not fail a request */ } }
    nitroApp.hooks.hook('request', (event) => safe(() => { t.begin(event.req) }))
    nitroApp.hooks.hook('response', (res, event) => safe(() => t.finish(event.req, res.status)))
    nitroApp.hooks.hook('error', (error, ctx) => safe(() => t.fail(ctx.event?.req, error)))
    nitroApp.hooks.hook('close', async () => { await t.stop() })
  }).catch((e) => log.error('telemetry did not start', e))
})
