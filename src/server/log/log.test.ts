import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createLogger, describeError, onLog, parseLevel, type LogEntry } from './index'
import { redact, redactText, REDACTED } from './redact'

const collect = () => { const out: LogEntry[] = []; return { out, sink: (e: LogEntry) => { out.push(e) } } }
const at = () => new Date('2026-12-12T00:00:00Z')

test('log: one entry per call, with time, level, scope, message and fields', () => {
  const { out, sink } = collect()
  const log = createLogger('accounts', { sink, now: at, level: 'debug' })
  log.info('signed in', { userId: 7, method: 'code' })
  assert.deepEqual(out, [{ userId: 7, method: 'code', t: '2026-12-12T00:00:00.000Z', level: 'info', scope: 'accounts', msg: 'signed in' }])
})

test('log: a field can never replace the time, level, scope or message of its line', () => {
  const { out, sink } = collect()
  createLogger('a', { sink, now: at }).warn('real', { level: 'debug', scope: 'x', msg: 'fake', t: 'never' })
  assert.deepEqual(out[0], { t: '2026-12-12T00:00:00.000Z', level: 'warn', scope: 'a', msg: 'real' })
})

test('log: levels under the configured one are not written', () => {
  const { out, sink } = collect()
  const log = createLogger('a', { sink, level: 'warn' })
  log.debug('d'); log.info('i'); log.warn('w'); log.error('e')
  assert.deepEqual(out.map((e) => e.level), ['warn', 'error'])
})

test('log: LOG_LEVEL is read with a safe default', () => {
  assert.equal(parseLevel('DEBUG'), 'debug')
  assert.equal(parseLevel(' error '), 'error')
  assert.equal(parseLevel('loud'), 'info')
  assert.equal(parseLevel(undefined), 'info')
})

test('log: an error line carries the kind, message, code and a short stack, all redacted', () => {
  const { out, sink } = collect()
  const e = Object.assign(new TypeError('no mailbox for reader@example.com at 203.0.113.9'), { code: 'EENVELOPE' })
  createLogger('mail', { sink }).error('send failed', e, { transport: 'smtp' })
  const line = out[0]
  assert.equal(line.msg, 'send failed')
  assert.equal(line.transport, 'smtp')
  assert.equal(line.error, 'no mailbox for [email] at [ip]')
  assert.equal(line.errorName, 'TypeError')
  assert.equal(line.errorCode, 'EENVELOPE')
  assert.equal(typeof line.stack, 'string')
  assert.doesNotMatch(JSON.stringify(line), /reader@example\.com|203\.0\.113\.9/)
})

test('log: a thrown non-error is described too', () => {
  assert.deepEqual(describeError('boom for a@b.co'), { error: 'boom for [email]' })
})

test('redact: addresses, IPs, bearer headers and long tokens leave no trace in text', () => {
  const token = 'k3J9xQ2mVb7LpR4sT8uW1yZ6aC0dE5fGhIjKlMnOp'
  const text = redactText(`user ali@example.org from 198.51.100.24 and 2001:db8:85a3:0:0:8a2e:370:7334 sent Bearer abc.def.ghi with ${token}`)
  assert.equal(text, `user [email] from [ip] and [ip] sent Bearer ${REDACTED} with [token]`)
})

test('redact: a field named like a secret loses its value, wherever it sits', () => {
  const out = redact({ password: 'p', apiKey: 'k', code: '123456', ipHash: 'h', session: { id: 's' }, nested: { resetToken: 't', keep: 'yes', n: 3 }, errorCode: 'E1', useCase: 'daily' })
  assert.deepEqual(out, {
    password: REDACTED, apiKey: REDACTED, code: REDACTED, ipHash: REDACTED, session: REDACTED,
    nested: { resetToken: REDACTED, keep: 'yes', n: 3 }, errorCode: 'E1', useCase: 'daily',
  })
})

test('redact: long text is cut and deep objects stop', () => {
  assert.equal(redactText('ab '.repeat(2000)).length, 2001)
  assert.deepEqual(redact({ a: { b: { c: { d: { e: 1 } } } } }), { a: { b: { c: { d: '[…]' } } } })
})

test('log: a listener sees what the default sink writes, and can stop', () => {
  const seen: LogEntry[] = []
  const stop = onLog((e) => { seen.push(e) })
  const original = console.error
  console.error = () => undefined
  try {
    createLogger('t').error('one')
    stop()
    createLogger('t').error('two')
  } finally { console.error = original }
  assert.deepEqual(seen.map((e) => e.msg), ['one'])
})
