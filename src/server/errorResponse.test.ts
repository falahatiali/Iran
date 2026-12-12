import assert from 'node:assert/strict'
import { test } from 'node:test'
import { errorResponse, errorStatus, publicErrorText } from './errorResponse'
import { createLogger, type LogEntry } from './log'

const httpError = (status: number, message: string, extra: object = {}) => Object.assign(new Error(message), { name: 'HTTPError', status, ...extra })
const capture = () => { const out: LogEntry[] = []; return { out, log: createLogger('http', { sink: (e) => { out.push(e) } }) } }

test('error response: a thrown error is a 500 with a fixed text, never its own message', async () => {
  const { out, log } = capture()
  const res = errorResponse(new Error('SQLITE_ERROR: no such table: users at /app/.output/server/chunk.mjs'), { method: 'GET', url: '/account?token=abc#x' }, log)
  assert.equal(res.status, 500)
  assert.equal(await res.text(), 'Server Error')
  assert.equal(res.headers.get('cache-control'), 'no-store')
  assert.match(res.headers.get('content-type') ?? '', /^text\/plain/)
  // the details are in the log, with the path but not the query string
  assert.equal(out.length, 1)
  assert.equal(out[0].level, 'error')
  assert.equal(out[0].path, '/account')
  assert.equal(out[0].status, 500)
  assert.match(String(out[0].error), /no such table/)
})

test('error response: a deliberate HTTP error keeps its status, with the standard text, and is not logged as a failure', async () => {
  const { out, log } = capture()
  const res = errorResponse(httpError(400, 'Malformed URI sequence in "/%E0%A4%A"'), { method: 'GET', url: '/%E0%A4%A' }, log)
  assert.equal(res.status, 400)
  assert.equal(await res.text(), 'Bad Request')
  assert.equal(out.length, 0)
  assert.equal(await errorResponse(httpError(404, 'Cannot find any route matching /x'), {}, log).text(), 'Not Found')
})

test('error response: an unhandled error wrapped by the framework, or an odd status, is a 500', () => {
  assert.equal(errorStatus(httpError(418, 'x', { unhandled: true })), 500)
  assert.equal(errorStatus(httpError(200, 'x')), 500)
  assert.equal(errorStatus(Object.assign(new Error('x'), { status: 404 })), 500)
  assert.equal(errorStatus(null), 500)
  assert.equal(errorStatus('boom'), 500)
  assert.equal(errorStatus(httpError(503, 'x')), 503)
})

test('error response: every status has a text that says nothing about the server', () => {
  assert.equal(publicErrorText(429), 'Too Many Requests')
  assert.equal(publicErrorText(418), 'Request Error')
  assert.equal(publicErrorText(502), 'Server Error')
})
