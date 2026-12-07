/* The AI layer's port. Features (use cases) talk to an AiClient; adapters (./providers) speak a provider's wire
 * protocol; ./gateway.ts adds what every call needs (timeouts, retries, a circuit breaker, limits, cache, logs).
 * A provider is chosen by configuration (./registry.ts), so adding one never touches a feature. */

export type AiFormat = 'json' | 'text'

export interface AiMessage { role: 'system' | 'user' | 'assistant'; content: string }

export interface AiRequest {
  messages: AiMessage[]
  format: AiFormat
  maxTokens: number
  temperature?: number
  signal?: AbortSignal
}

export interface AiResponse { text: string; model: string; usage?: { inputTokens?: number; outputTokens?: number } }

/** The port: one completion. Adapters throw AiError. */
export interface AiClient {
  readonly provider: string
  complete(req: AiRequest): Promise<AiResponse>
}

export type AiErrorKind = 'disabled' | 'misconfigured' | 'timeout' | 'network' | 'http' | 'invalid_output' | 'circuit_open' | 'rate_limited'

export class AiError extends Error {
  constructor(readonly kind: AiErrorKind, message: string, readonly status?: number) {
    super(message)
    this.name = 'AiError'
  }
  /** worth another try: the provider or the network may recover */
  get retriable() {
    return this.kind === 'timeout' || this.kind === 'network' || (this.kind === 'http' && (this.status === 429 || (this.status ?? 0) >= 500))
  }
}
