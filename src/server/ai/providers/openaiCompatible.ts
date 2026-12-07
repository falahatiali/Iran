/* Adapter: any OpenAI-compatible Chat Completions endpoint (OpenAI, OmniRoute, OpenRouter, a local server).
 * POST {baseUrl}/chat/completions. The key goes only into the Authorization header and is never logged. */
import { AiError, type AiClient, type AiRequest, type AiResponse } from '../types'

export interface OpenAiCompatibleOptions { baseUrl: string; apiKey: string; model: string; fetch?: typeof fetch }

export function openAiCompatible(o: OpenAiCompatibleOptions): AiClient {
  const doFetch = o.fetch ?? fetch
  return {
    provider: 'openai-compatible',
    async complete(req: AiRequest): Promise<AiResponse> {
      const body: Record<string, unknown> = { model: o.model, messages: req.messages, max_tokens: req.maxTokens, temperature: req.temperature ?? 0.7 }
      if (req.format === 'json') body.response_format = { type: 'json_object' }
      let res: Response
      try {
        res = await doFetch(`${o.baseUrl}/chat/completions`, {
          method: 'POST',
          headers: { 'content-type': 'application/json', accept: 'application/json', ...(o.apiKey ? { authorization: `Bearer ${o.apiKey}` } : {}) },
          body: JSON.stringify(body),
          signal: req.signal,
        })
      } catch (e) {
        if (req.signal?.aborted) throw new AiError('timeout', 'the provider did not answer in time')
        throw new AiError('network', `network: ${(e as Error).name}`)
      }
      if (!res.ok) throw new AiError('http', `provider answered ${res.status}`, res.status)
      let data: { model?: string; choices?: { message?: { content?: unknown } }[]; usage?: { prompt_tokens?: number; completion_tokens?: number } }
      try { data = await res.json() } catch { throw new AiError('invalid_output', 'the provider answer is not JSON') }
      const text = data.choices?.[0]?.message?.content
      if (typeof text !== 'string' || !text.trim()) throw new AiError('invalid_output', 'the provider answer has no message')
      return { text, model: data.model ?? o.model, usage: { inputTokens: data.usage?.prompt_tokens, outputTokens: data.usage?.completion_tokens } }
    },
  }
}
