/* Providers by name (AI_PROVIDER). A new provider is one adapter and one line here. */
import type { AiConfig } from './config'
import { openAiCompatible } from './providers/openaiCompatible'
import { AiError, type AiClient } from './types'

type Factory = (c: AiConfig, f?: typeof fetch) => AiClient

const PROVIDERS: Record<string, Factory> = {
  'openai-compatible': (c, f) => openAiCompatible({ baseUrl: c.baseUrl, apiKey: c.apiKey, model: c.model, fetch: f }),
}
// common names for the same wire protocol
PROVIDERS.openai = PROVIDERS['openai-compatible']
PROVIDERS.omniroute = PROVIDERS['openai-compatible']

export const knownProviders = () => Object.keys(PROVIDERS)

export function createAiClient(c: AiConfig, f?: typeof fetch): AiClient {
  const make = PROVIDERS[c.provider]
  if (!make) throw new AiError('misconfigured', `unknown AI_PROVIDER "${c.provider}"`)
  return make(c, f)
}
