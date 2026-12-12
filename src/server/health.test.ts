import assert from 'node:assert/strict'
import { test } from 'node:test'
import { healthResponse } from './health'
import { createLogger, type LogEntry } from './log'

const quiet = () => { const out: LogEntry[] = []; return { out, log: createLogger('health', { sink: (e) => { out.push(e) } }) } }

test('health: every check passing is a 200 that no cache keeps', async () => {
  const res = await healthResponse({ content: async () => 1, readers: async () => 1 })
  assert.equal(res.status, 200)
  assert.deepEqual(await res.json(), { ok: true })
  assert.equal(res.headers.get('cache-control'), 'private, no-store')
})

test('health: a failing check is a 503 that names the check, and the reason stays in the log', async () => {
  const { out, log } = quiet()
  const res = await healthResponse({ readers: async () => { throw new Error('SQLITE_CANTOPEN: /data/comments.db') }, content: async () => 1 }, { log })
  assert.equal(res.status, 503)
  const body = await res.text()
  assert.deepEqual(JSON.parse(body), { ok: false, failed: ['readers'] })
  assert.doesNotMatch(body, /SQLITE|comments\.db/)
  assert.equal(out.length, 1)
  assert.match(String(out[0].error), /SQLITE_CANTOPEN/)
})

test('health: a check that hangs counts as failed instead of hanging the monitor', async () => {
  const { log } = quiet()
  const res = await healthResponse({ slow: () => new Promise(() => undefined), sync: () => { throw new Error('x') } }, { timeoutMs: 20, log })
  assert.equal(res.status, 503)
  assert.deepEqual(await res.json(), { ok: false, failed: ['slow', 'sync'] })
})
