import assert from 'node:assert/strict'
import test from 'node:test'
import { z } from 'zod'
import { aiConfigProblems, readAiConfig } from './config'
import { createAiGateway, type AiLogEntry, type AiUseCase } from './gateway'
import { openAiCompatible } from './providers/openaiCompatible'
import { createAiClient, knownProviders } from './registry'
import { CircuitBreaker, withRetry } from './resilience'
import { extractJson } from './structured'
import { AiError, type AiClient, type AiRequest } from './types'
import { memoryStorage } from '../comments/storage/memory'
import { rateLimiter } from '../comments/rateLimit'

const ON = { AI_ENABLED: 'true', AI_BASE_URL: 'http://ai.test/v1', AI_API_KEY: 'sk-test-not-real', AI_MODEL: 'mock-1', AI_TIMEOUT_MS: '1000', AI_RETRIES: '2' }
const uc: AiUseCase<{ day: string }, { line: string; refs: string[] }> = {
  name: 'test', version: 1, format: 'json',
  schema: z.object({ line: z.string().min(1), refs: z.array(z.string()) }),
  cacheKey: (i) => i.day,
  messages: (i) => [{ role: 'user', content: `day ${i.day}` }],
  check: (v) => (v.refs.every((r) => r === 'e1') ? [] : ['unknown refs']),
}

/** a scripted provider: each call takes the next answer (a string, or an error to throw) */
function scripted(answers: (string | AiError | 'hang')[]) {
  const calls: AiRequest[] = []
  const client: AiClient = {
    provider: 'scripted',
    async complete(req) {
      calls.push(req)
      const a = answers[Math.min(calls.length - 1, answers.length - 1)]
      if (a === 'hang') return new Promise((_, reject) => req.signal?.addEventListener('abort', () => reject(new AiError('timeout', 'aborted'))))
      if (a instanceof AiError) throw a
      return { text: a, model: 'mock-1' }
    },
  }
  return { client, calls }
}

function gateway(client: AiClient, env: Record<string, string> = ON) {
  const db = memoryStorage()
  let t = 1_000_000
  const now = () => t
  const logs: AiLogEntry[] = []
  const g = createAiGateway({ config: readAiConfig(env), client, cache: db.aiCache, rl: rateLimiter(db.rateLimits, now), now, log: (e) => logs.push(e), wait: async () => undefined })
  return { g, logs, db, advance: (ms: number) => { t += ms } }
}
const who = { ipHash: 'ip1' }
const GOOD = JSON.stringify({ line: 'روایت', refs: ['e1'] })

test('config: off unless AI_ENABLED; base URL and model required; numbers clamped; no secret in problems', () => {
  assert.equal(readAiConfig({}).enabled, false)
  assert.deepEqual(aiConfigProblems(readAiConfig({ AI_ENABLED: '1', AI_API_KEY: 'secret' })), ['AI_BASE_URL', 'AI_MODEL'])
  const c = readAiConfig({ ...ON, AI_TIMEOUT_MS: '5', AI_MAX_TOKENS: 'x' })
  assert.equal(c.timeoutMs, 1000)
  assert.equal(c.maxTokens, 1400)
  assert.equal(c.baseUrl, 'http://ai.test/v1')
  assert.ok(knownProviders().includes('openai-compatible'))
  assert.throws(() => createAiClient(readAiConfig({ ...ON, AI_PROVIDER: 'nope' })), /unknown AI_PROVIDER/)
})

test('AI disabled or misconfigured: no call, a reason, the page goes on', async () => {
  const s = scripted([GOOD])
  const off = gateway(s.client, {})
  assert.equal(off.g.enabled, false)
  assert.deepEqual(await off.g.run(uc, { day: '01-01' }, who), { ok: false, reason: 'disabled' })
  const bad = gateway(s.client, { AI_ENABLED: 'true' })
  assert.deepEqual(await bad.g.run(uc, { day: '01-01' }, who), { ok: false, reason: 'misconfigured' })
  assert.equal(s.calls.length, 0)
})

test('success: validated, cached per key, the second read costs nothing; one log line each, without the key', async () => {
  const s = scripted([`Here you go:\n\`\`\`json\n${GOOD}\n\`\`\``])
  const { g, logs } = gateway(s.client)
  assert.deepEqual(await g.run(uc, { day: '07-16' }, who), { ok: true, value: { line: 'روایت', refs: ['e1'] }, cached: false })
  assert.deepEqual(await g.run(uc, { day: '07-16' }, who), { ok: true, value: { line: 'روایت', refs: ['e1'] }, cached: true })
  assert.equal(s.calls.length, 1)
  assert.equal(s.calls[0].format, 'json')
  assert.deepEqual(logs.map((l) => [l.ok, l.cached, l.useCase, l.provider]), [[true, false, 'test', 'scripted'], [true, true, 'test', 'scripted']])
  assert.ok(!JSON.stringify(logs).includes('sk-test'))
})

test('invalid JSON or an unknown ref: one repair round; still bad → invalid_output, nothing cached', async () => {
  const fixed = scripted(['not json at all', GOOD])
  assert.equal((await gateway(fixed.client).g.run(uc, { day: '01-02' }, who)).ok, true)
  assert.match(fixed.calls[1].messages.at(-1)!.content, /not valid/)
  const never = scripted([JSON.stringify({ line: 'x', refs: ['zz'] })])
  const n = gateway(never.client)
  assert.deepEqual(await n.g.run(uc, { day: '01-03' }, who), { ok: false, reason: 'invalid_output' })
  assert.equal(never.calls.length, 2)
  assert.equal(await n.db.aiCache.get('test:v1:mock-1:01-03', 0), null)
})

test('provider 5xx: retried with backoff, then a calm failure; a 400 is not retried', async () => {
  const s = scripted([new AiError('http', '503', 503)])
  assert.deepEqual(await gateway(s.client).g.run(uc, { day: '01-04' }, who), { ok: false, reason: 'http' })
  assert.equal(s.calls.length, 3)
  const flaky = scripted([new AiError('http', '502', 502), GOOD])
  assert.equal((await gateway(flaky.client).g.run(uc, { day: '01-05' }, who)).ok, true)
  const four = scripted([new AiError('http', '400', 400)])
  await gateway(four.client).g.run(uc, { day: '01-06' }, who)
  assert.equal(four.calls.length, 1)
})

test('a failure is not cached: asking again (the page\'s «دوباره امتحان کن») reaches the provider and can succeed', async () => {
  const s = scripted([new AiError('http', '503', 503), new AiError('http', '503', 503), new AiError('http', '503', 503), GOOD])
  const { g, db } = gateway(s.client)
  assert.deepEqual(await g.run(uc, { day: '01-07' }, who), { ok: false, reason: 'http' })
  assert.equal(await db.aiCache.get('test:v1:mock-1:01-07', 0), null)
  assert.deepEqual(await g.run(uc, { day: '01-07' }, who), { ok: true, value: { line: 'روایت', refs: ['e1'] }, cached: false })
  assert.equal(s.calls.length, 4)
  assert.equal((await g.run(uc, { day: '01-07' }, who) as { cached: boolean }).cached, true, 'the good answer is cached')
})

test('timeout: a provider that never answers is cut off at AI_TIMEOUT_MS', async () => {
  const s = scripted(['hang'])
  const t0 = Date.now()
  const r = await gateway(s.client, { ...ON, AI_RETRIES: '0' }).g.run(uc, { day: '01-07' }, who)
  assert.deepEqual(r, { ok: false, reason: 'timeout' })
  assert.ok(Date.now() - t0 < 3000)
  assert.equal(s.calls[0].signal?.aborted, true)
})

test('rate limits: per IP, then site-wide', async () => {
  const s = scripted([GOOD])
  const { g } = gateway(s.client, { ...ON, AI_RATE_PER_IP_HOUR: '2', AI_RATE_GLOBAL_HOUR: '3' })
  assert.equal((await g.run(uc, { day: 'a' }, who)).ok, true)
  assert.equal((await g.run(uc, { day: 'b' }, who)).ok, true)
  assert.deepEqual(await g.run(uc, { day: 'c' }, who), { ok: false, reason: 'rate_limited' })
  assert.equal((await g.run(uc, { day: 'a' }, who)).ok, true, 'a cached answer is not limited')
  assert.equal((await g.run(uc, { day: 'd' }, { ipHash: 'ip2' })).ok, true)
  assert.deepEqual(await g.run(uc, { day: 'e' }, { ipHash: 'ip3' }), { ok: false, reason: 'rate_limited' })
})

test('circuit breaker: opens after repeated outages, fails fast, closes after a good trial call', async () => {
  let t = 0
  const cb = new CircuitBreaker({ threshold: 2, cooldownMs: 1000, now: () => t })
  let fail = true
  const inner: AiClient = { provider: 'x', complete: async () => { if (fail) throw new AiError('network', 'down'); return { text: 'ok', model: 'm' } } }
  const c = cb.wrap(inner)
  const req = { messages: [], format: 'text' as const, maxTokens: 10 }
  await assert.rejects(c.complete(req))
  await assert.rejects(c.complete(req))
  assert.equal(cb.state, 'open')
  await assert.rejects(c.complete(req), (e: AiError) => e.kind === 'circuit_open')
  t = 1500
  fail = false
  assert.equal((await c.complete(req)).text, 'ok')
  assert.equal(cb.state, 'closed')
})

test('retry: only retriable errors', async () => {
  let n = 0
  const c = withRetry({ provider: 'x', complete: async () => { n++; throw new AiError('invalid_output', 'bad') } }, { retries: 3, wait: async () => undefined })
  await assert.rejects(c.complete({ messages: [], format: 'text', maxTokens: 1 }))
  assert.equal(n, 1)
})

test('OpenAI-compatible adapter: the request it sends and what it reads back', async () => {
  let seen: { url: string; init: RequestInit } | null = null
  const fake = (async (url: string, init: RequestInit) => {
    seen = { url, init }
    return new Response(JSON.stringify({ model: 'm-2', choices: [{ message: { content: '{"a":1}' } }], usage: { prompt_tokens: 5, completion_tokens: 3 } }), { status: 200 })
  }) as unknown as typeof fetch
  const c = openAiCompatible({ baseUrl: 'http://ai.test/v1', apiKey: 'sk-x', model: 'm-1', fetch: fake })
  const r = await c.complete({ messages: [{ role: 'user', content: 'hi' }], format: 'json', maxTokens: 50 })
  assert.deepEqual(r, { text: '{"a":1}', model: 'm-2', usage: { inputTokens: 5, outputTokens: 3 } })
  assert.equal(seen!.url, 'http://ai.test/v1/chat/completions')
  assert.equal((seen!.init.headers as Record<string, string>).authorization, 'Bearer sk-x')
  const body = JSON.parse(String(seen!.init.body))
  assert.deepEqual([body.model, body.max_tokens, body.response_format], ['m-1', 50, { type: 'json_object' }])

  const five = openAiCompatible({ baseUrl: 'http://ai.test', apiKey: '', model: 'm', fetch: (async () => new Response('oops', { status: 502 })) as unknown as typeof fetch })
  await assert.rejects(five.complete({ messages: [], format: 'text', maxTokens: 1 }), (e: AiError) => e.kind === 'http' && e.status === 502 && e.retriable)
  const net = openAiCompatible({ baseUrl: 'http://ai.test', apiKey: '', model: 'm', fetch: (async () => { throw new TypeError('fetch failed') }) as unknown as typeof fetch })
  await assert.rejects(net.complete({ messages: [], format: 'text', maxTokens: 1 }), (e: AiError) => e.kind === 'network')
  const empty = openAiCompatible({ baseUrl: 'http://ai.test', apiKey: '', model: 'm', fetch: (async () => new Response('{"choices":[]}')) as unknown as typeof fetch })
  await assert.rejects(empty.complete({ messages: [], format: 'text', maxTokens: 1 }), (e: AiError) => e.kind === 'invalid_output')
})

test('extractJson: fenced, wrapped in words, or nothing', () => {
  assert.deepEqual(extractJson('```json\n{"a":1}\n```'), { a: 1 })
  assert.deepEqual(extractJson('sure! {"a":2} hope it helps'), { a: 2 })
  assert.throws(() => extractJson('no'), /no JSON/)
})
