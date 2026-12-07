/* Structured output: the model's text → a value that passed the use case's zod schema and its own checks (for
 * example: it cites only the ids it was given). One repair round: the model sees what was wrong and answers again. */
import type { z } from 'zod'
import { AiError, type AiClient, type AiFormat, type AiMessage } from './types'

/** The first JSON object in a reply (or a bare JSON list), tolerating ```json fences and words around it. */
export function extractJson(text: string): unknown {
  const fenced = /```(?:json)?\s*([\s\S]*?)```/i.exec(text)?.[1]
  const s = (fenced ?? text).trim()
  try { return JSON.parse(s) } catch { /* fall through */ }
  // the outermost container wins: whichever of { or [ opens first (so a bare list of objects stays a list)
  const a = s.indexOf('{'), c = s.indexOf('[')
  const tries: [number, number][] = []
  if (a >= 0) tries.push([a, s.lastIndexOf('}')])
  if (c >= 0) tries.push([c, s.lastIndexOf(']')])
  for (const [from, to] of tries.sort((x, y) => x[0] - y[0])) {
    if (to > from) { try { return JSON.parse(s.slice(from, to + 1)) } catch { /* next */ } }
  }
  throw new AiError('invalid_output', 'the reply holds no JSON object')
}

export interface StructuredSpec<T> {
  format: AiFormat
  schema: z.ZodType<T>
  /** problems the schema cannot see (unknown ids, empty text); empty when the value is fine */
  check?: (value: T) => string[]
  /** repair rounds after a bad answer (default 1) */
  repairs?: number
}

export async function generateStructured<T>(client: AiClient, messages: AiMessage[], spec: StructuredSpec<T>, o: { maxTokens: number; temperature?: number }): Promise<{ value: T; model: string; repaired: boolean }> {
  let convo = messages
  const rounds = 1 + (spec.repairs ?? 1)
  let last = 'no answer'
  for (let i = 0; i < rounds; i++) {
    const r = await client.complete({ messages: convo, format: spec.format, maxTokens: o.maxTokens, temperature: o.temperature })
    let problems: string[]
    let value: T | undefined
    try {
      const raw = spec.format === 'json' ? extractJson(r.text) : r.text.trim()
      const parsed = spec.schema.safeParse(raw)
      if (parsed.success) { value = parsed.data; problems = spec.check?.(parsed.data) ?? [] } else problems = parsed.error.issues.slice(0, 8).map((x) => `${x.path.join('.') || '(root)'}: ${x.message}`)
    } catch (e) { problems = [(e as Error).message] }
    if (value !== undefined && !problems.length) return { value, model: r.model, repaired: i > 0 }
    last = problems.join('; ')
    convo = [...messages, { role: 'assistant', content: r.text.slice(0, 6000) }, { role: 'user', content: `The answer was not valid: ${last}. Answer again with only the corrected JSON, following every rule.` }]
  }
  throw new AiError('invalid_output', `invalid after repair: ${last.slice(0, 300)}`)
}
