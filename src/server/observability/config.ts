/* What turns the server's telemetry on and where it goes. Off unless OTEL_ENABLED=on, so a plain deploy, a test run
 * and the dev server send nothing. The names are OpenTelemetry's own where one exists. */

export interface ObsConfig {
  enabled: boolean
  /** base of the collector's OTLP/HTTP API, e.g. http://openobserve:5080/api/default */
  endpoint: string
  headers: Record<string, string>
  serviceName: string
  serviceVersion: string
  environment: string
  /** share of ordinary requests whose trace is kept (0..1); failed and slow requests are always kept */
  sampleRate: number
  /** a request or query slower than this (ms) is "slow": its trace is always kept and it is logged */
  slowMs: number
  metricsIntervalMs: number
}

export const DEFAULT_ENDPOINT = 'http://openobserve:5080/api/default'

/** "Authorization=Basic abc==,x-org=a" to an object; a value may hold "=" (base64 padding) */
export function parseHeaders(raw: string | undefined): Record<string, string> {
  const out: Record<string, string> = {}
  for (const part of (raw ?? '').split(',')) {
    const i = part.indexOf('=')
    if (i < 1) continue
    const k = part.slice(0, i).trim()
    const v = part.slice(i + 1).trim()
    if (k && v) out[k] = decodeURIComponent(v.replace(/\+/g, '%2B'))
  }
  return out
}

const num = (raw: string | undefined, fallback: number, min: number, max: number) => {
  const n = Number(raw)
  return raw !== undefined && raw !== '' && Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback
}

export function readObsConfig(env: Record<string, string | undefined> = process.env): ObsConfig {
  const on = /^(on|true|1|yes)$/i.test((env.OTEL_ENABLED ?? '').trim())
  return {
    enabled: on,
    endpoint: (env.OTEL_EXPORTER_OTLP_ENDPOINT ?? '').trim() || DEFAULT_ENDPOINT,
    headers: parseHeaders(env.OTEL_EXPORTER_OTLP_HEADERS),
    serviceName: (env.OTEL_SERVICE_NAME ?? '').trim() || 'iiraan',
    serviceVersion: (env.IMAGE_TAG ?? env.APP_VERSION ?? '').trim() || 'unknown',
    environment: (env.OTEL_ENVIRONMENT ?? env.NODE_ENV ?? '').trim() || 'production',
    sampleRate: num(env.OTEL_TRACES_SAMPLER_ARG, 0.1, 0, 1),
    slowMs: num(env.OTEL_SLOW_MS, 1500, 50, 60_000),
    metricsIntervalMs: num(env.OTEL_METRICS_INTERVAL_MS, 15_000, 5_000, 300_000),
  }
}
