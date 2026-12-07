/* Timeouts, retries with backoff and a circuit breaker, as decorators over the AiClient port. */
import { AiError, type AiClient, type AiRequest } from './types'

/** Abort a call that takes longer than `ms`. */
export function withTimeout(client: AiClient, ms: number): AiClient {
  return {
    provider: client.provider,
    async complete(req) {
      const ctrl = new AbortController()
      const outer = req.signal
      const onAbort = () => ctrl.abort()
      outer?.addEventListener('abort', onAbort)
      let timer: ReturnType<typeof setTimeout> | undefined
      const timeout = new Promise<never>((_, reject) => { timer = setTimeout(() => { ctrl.abort(); reject(new AiError('timeout', `no answer in ${ms} ms`)) }, ms) })
      try {
        return await Promise.race([client.complete({ ...req, signal: ctrl.signal }), timeout])
      } finally {
        clearTimeout(timer)
        outer?.removeEventListener('abort', onAbort)
      }
    },
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** Try again on a retriable failure (timeout, network, 429, 5xx), with exponential backoff and jitter. */
export function withRetry(client: AiClient, o: { retries: number; baseMs?: number; wait?: (ms: number) => Promise<void> }): AiClient {
  const wait = o.wait ?? sleep
  return {
    provider: client.provider,
    async complete(req: AiRequest) {
      for (let attempt = 0; ; attempt++) {
        try {
          return await client.complete(req)
        } catch (e) {
          const err = e instanceof AiError ? e : new AiError('network', (e as Error)?.message ?? 'failed')
          if (!err.retriable || attempt >= o.retries || req.signal?.aborted) throw err
          await wait((o.baseMs ?? 400) * 2 ** attempt * (0.75 + Math.random() * 0.5))
        }
      }
    },
  }
}

/** After `threshold` failures in a row the circuit opens: calls fail fast for `cooldownMs`, then one trial call
 * decides whether it closes again. Shared per process, so a dead provider is not hammered by every visitor. */
export class CircuitBreaker {
  private failures = 0
  private openedAt: number | null = null
  constructor(private readonly o: { threshold: number; cooldownMs: number; now?: () => number }) {}
  private now() { return this.o.now?.() ?? Date.now() }
  get state(): 'closed' | 'open' | 'half_open' {
    if (this.openedAt == null) return 'closed'
    return this.now() - this.openedAt >= this.o.cooldownMs ? 'half_open' : 'open'
  }
  wrap(client: AiClient): AiClient {
    return {
      provider: client.provider,
      complete: async (req) => {
        if (this.state === 'open') throw new AiError('circuit_open', 'the AI provider failed repeatedly; resting')
        try {
          const r = await client.complete(req)
          this.failures = 0
          this.openedAt = null
          return r
        } catch (e) {
          // a bad answer is the model's fault, not an outage
          if (!(e instanceof AiError && e.kind === 'invalid_output')) {
            this.failures++
            if (this.state === 'half_open' || this.failures >= this.o.threshold) this.openedAt = this.now()
          }
          throw e
        }
      },
    }
  }
}
