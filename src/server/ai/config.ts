/* AI settings, read from the server's environment only (never VITE_*: nothing here reaches the browser). */

export interface AiConfig {
  enabled: boolean
  provider: string
  baseUrl: string
  apiKey: string
  model: string
  timeoutMs: number
  maxTokens: number
  retries: number
  cacheTtlHours: number
  /** generations per IP per hour, and for the whole site per hour */
  perIpHour: number
  globalHour: number
}

const num = (v: string | undefined, def: number, min: number, max: number) => {
  const n = Number(v)
  return v != null && v.trim() !== '' && Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : def
}

export function readAiConfig(env: Record<string, string | undefined> = process.env): AiConfig {
  const on = /^(1|true|yes|on)$/i.test((env.AI_ENABLED ?? '').trim())
  return {
    enabled: on,
    provider: (env.AI_PROVIDER ?? 'openai-compatible').trim().toLowerCase() || 'openai-compatible',
    baseUrl: (env.AI_BASE_URL ?? '').trim().replace(/\/+$/, ''),
    apiKey: (env.AI_API_KEY ?? '').trim(),
    model: (env.AI_MODEL ?? '').trim(),
    timeoutMs: num(env.AI_TIMEOUT_MS, 20_000, 1000, 120_000),
    maxTokens: num(env.AI_MAX_TOKENS, 1400, 100, 8000),
    retries: num(env.AI_RETRIES, 1, 0, 4),
    cacheTtlHours: num(env.AI_CACHE_TTL_HOURS, 24 * 30, 0, 24 * 365),
    perIpHour: num(env.AI_RATE_PER_IP_HOUR, 20, 1, 10_000),
    globalHour: num(env.AI_RATE_GLOBAL_HOUR, 600, 1, 1_000_000),
  }
}

/** what is missing for the AI layer to run (empty when it can) */
export function aiConfigProblems(c: AiConfig): string[] {
  if (!c.enabled) return ['AI_ENABLED is off']
  const p: string[] = []
  if (!/^https?:\/\//.test(c.baseUrl)) p.push('AI_BASE_URL')
  if (!c.model) p.push('AI_MODEL')
  return p
}
