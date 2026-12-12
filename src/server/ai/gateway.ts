/* The one door every AI feature goes through: is AI on, a cached answer, the per-IP and site-wide limits, the
 * resilient client (timeout → retry → circuit breaker), structured output, the cache write and one log line per call.
 * A use case only says what to ask and what a valid answer is; it never sees transport, keys or limits. */
import type { AiMessage } from './types'
import { AiError, type AiClient, type AiErrorKind } from './types'
import { aiConfigProblems, type AiConfig } from './config'
import { createAiClient } from './registry'
import { CircuitBreaker, withRetry, withTimeout } from './resilience'
import { generateStructured, type StructuredSpec } from './structured'
import type { AiCacheRepository } from '../comments/storage/types'
import type { RateLimiter } from '../comments/rateLimit'
import { createLogger } from '../log'

export interface AiUseCase<I, T> extends Omit<StructuredSpec<T>, 'check'> {
  /** problems the schema cannot see, given the input (for example: ids that were not supplied) */
  check?(value: T, input: I): string[]
  /** stable name, for logs, the cache and limits */
  name: string
  /** bump to drop every cached answer of this use case */
  version: number
  /** inputs that give the same answer share a key; null: do not cache */
  cacheKey(input: I): string | null
  messages(input: I): AiMessage[]
  temperature?: number
  /** answer length for this use case; by default AI_MAX_TOKENS */
  maxTokens?: number
}

export type AiOutcome<T> = { ok: true; value: T; cached: boolean } | { ok: false; reason: AiErrorKind }

export interface AiLogEntry { evt: 'ai'; useCase: string; provider: string; model: string; ok: boolean; cached: boolean; ms: number; error?: AiErrorKind; repaired?: boolean }

export interface AiGatewayDeps {
  config: AiConfig
  /** the provider adapter; by default the one AI_PROVIDER names */
  client?: AiClient
  cache?: AiCacheRepository | null
  rl?: RateLimiter | null
  now?: () => number
  log?: (e: AiLogEntry) => void
  /** retry backoff wait (tests pass an instant one) */
  wait?: (ms: number) => Promise<void>
}

const HOUR = 3600_000
const aiLog = createLogger('ai')
const defaultLog = ({ evt: _evt, ...e }: AiLogEntry) => (e.ok ? aiLog.info('call', e) : aiLog.warn('call failed', e))

export function createAiGateway(d: AiGatewayDeps) {
  const { config } = d
  const now = d.now ?? Date.now
  const log = d.log ?? defaultLog
  const problems = aiConfigProblems(config)
  let client: AiClient | null = null
  if (!problems.length) {
    try {
      const base = d.client ?? createAiClient(config)
      const breaker = new CircuitBreaker({ threshold: 4, cooldownMs: 60_000, now })
      // the breaker sees whole calls (after the retries), the timeout bounds each attempt
      client = breaker.wrap(withRetry(withTimeout(base, config.timeoutMs), { retries: config.retries, wait: d.wait }))
    } catch { client = null }
  }
  const provider = client?.provider ?? config.provider

  return {
    /** on: configured and enabled. A page shows the AI section only then. */
    get enabled() { return client != null },

    async run<I, T>(uc: AiUseCase<I, T>, input: I, who: { ipHash: string }): Promise<AiOutcome<T>> {
      const started = now()
      const done = (ok: boolean, extra: Partial<AiLogEntry>) => log({ evt: 'ai', useCase: uc.name, provider, model: config.model, ok, cached: false, ms: now() - started, ...extra })
      if (!client) return { ok: false, reason: config.enabled ? 'misconfigured' : 'disabled' }
      const key = uc.cacheKey(input)
      const cacheKey = key ? `${uc.name}:v${uc.version}:${config.model}:${key}` : null
      if (cacheKey && d.cache) {
        try {
          const hit = await d.cache.get(cacheKey, now())
          if (hit) {
            const parsed = uc.schema.safeParse(JSON.parse(hit))
            if (parsed.success) { done(true, { cached: true }); return { ok: true, value: parsed.data, cached: true } }
          }
        } catch { /* a broken cache entry is a miss */ }
      }
      if (d.rl) {
        const ip = `ai:${uc.name}:ip:${who.ipHash}`, all = `ai:${uc.name}:all`
        if (await d.rl.exceeded(ip, config.perIpHour, HOUR) || await d.rl.exceeded(all, config.globalHour, HOUR)) {
          done(false, { error: 'rate_limited' })
          return { ok: false, reason: 'rate_limited' }
        }
        await d.rl.hit(ip, all)
      }
      try {
        const r = await generateStructured(client, uc.messages(input), { ...uc, check: uc.check ? (v: T) => uc.check!(v, input) : undefined }, { maxTokens: uc.maxTokens ?? config.maxTokens, temperature: uc.temperature })
        if (cacheKey && d.cache && config.cacheTtlHours > 0) {
          await d.cache.put({ key: cacheKey, useCase: uc.name, value: JSON.stringify(r.value), createdAt: now(), expiresAt: now() + config.cacheTtlHours * HOUR }).catch(() => undefined)
        }
        done(true, { repaired: r.repaired })
        return { ok: true, value: r.value, cached: false }
      } catch (e) {
        const reason: AiErrorKind = e instanceof AiError ? e.kind : 'network'
        done(false, { error: reason })
        return { ok: false, reason }
      }
    },
  }
}
export type AiGateway = ReturnType<typeof createAiGateway>
