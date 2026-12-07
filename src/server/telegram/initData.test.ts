/* Known vectors: computed independently (Python's hmac/hashlib, the steps in the official docs) with throwaway
 * tokens that belong to no bot. If these fail, the TypeScript port drifted from the documented algorithm. */
import assert from 'node:assert/strict'
import test from 'node:test'
import { dataCheckString, isBotToken, signInitData, verifyInitData } from './initData'

const TOKEN_A = '123456789:AAFakeTokenForTestsOnly_abcdefghijk'
const VECTOR_A = 'query_id=AAHdF6IQAAAAAN0XohDhrOrc&user=%7B%22id%22%3A279058397%2C%22first_name%22%3A%22Vladislav%22%2C%22last_name%22%3A%22Kibenko%22%2C%22username%22%3A%22vdkfrost%22%2C%22language_code%22%3A%22ru%22%2C%22is_premium%22%3Atrue%2C%22allows_write_to_pm%22%3Atrue%2C%22photo_url%22%3A%22https%3A%2F%2Ft.me%2Fi%2Fuserpic%2F320%2Fx.svg%22%7D&auth_date=1733584787&start_param=festival-sadeh&signature=ZmFrZS1zaWduYXR1cmU&hash=3ca1ab4fdf03f3a5dd0e5f6c28cd0920a58ea2660916d844f8af60af4b94e67e'
const AUTH_A = 1733584787

const TOKEN_B = '7000000001:AAH-another_fake_token_for_unit_tests'
const VECTOR_B = 'user=%7B%22id%22%3A5000000001%2C%22first_name%22%3A%22%D8%B9%D9%84%DB%8C%22%2C%22username%22%3A%22iiraan_test%22%2C%22language_code%22%3A%22fa%22%7D&auth_date=1765100000&chat_type=private&chat_instance=-8240000000000000000&hash=b6a737d6f28dc323d65d4e888a6ca52c3af26df5a065761c3d69e3331e02840e'
const AUTH_B = 1765100000

test('known vector A: a valid launch, with the user, the start param and the (signed) signature field', () => {
  const r = verifyInitData(VECTOR_A, TOKEN_A, { nowSec: AUTH_A + 30 })
  assert.equal(r.ok, true)
  if (!r.ok) return
  assert.equal(r.data.authDate, AUTH_A)
  assert.equal(r.data.startParam, 'festival-sadeh')
  assert.deepEqual(r.data.user, { id: 279058397, firstName: 'Vladislav', lastName: 'Kibenko', username: 'vdkfrost', languageCode: 'ru', isPremium: true, photoUrl: 'https://t.me/i/userpic/320/x.svg' })
})

test('known vector B: a Persian name (UTF-8 in the data-check-string) and a chat type', () => {
  const r = verifyInitData(VECTOR_B, TOKEN_B, { nowSec: AUTH_B + 3600 })
  assert.equal(r.ok, true)
  if (r.ok) { assert.equal(r.data.user?.firstName, 'علی'); assert.equal(r.data.chatType, 'private'); assert.equal(r.data.startParam, undefined) }
})

test('the data-check-string drops only `hash`, sorts by key and joins with a line feed', () => {
  const p = new URLSearchParams('user=%7B%7D&auth_date=1&hash=ff&signature=s&query_id=q')
  assert.equal(dataCheckString(p), 'auth_date=1\nquery_id=q\nsignature=s\nuser={}')
})

test('another bot\'s token, a changed field, a removed field or a forged hash fail', () => {
  assert.deepEqual(verifyInitData(VECTOR_A, TOKEN_B, { nowSec: AUTH_A }), { ok: false, reason: 'bad-hash' })
  assert.deepEqual(verifyInitData(VECTOR_A.replace('festival-sadeh', 'festival-yalda'), TOKEN_A, { nowSec: AUTH_A }), { ok: false, reason: 'bad-hash' })
  assert.deepEqual(verifyInitData(VECTOR_A.replace('&signature=ZmFrZS1zaWduYXR1cmU', ''), TOKEN_A, { nowSec: AUTH_A }), { ok: false, reason: 'bad-hash' })
  assert.deepEqual(verifyInitData(VECTOR_A.replace(/hash=[0-9a-f]+/, `hash=${'0'.repeat(64)}`), TOKEN_A, { nowSec: AUTH_A }), { ok: false, reason: 'bad-hash' })
})

test('stale and future auth_date are refused, even with a valid hash', () => {
  assert.deepEqual(verifyInitData(VECTOR_A, TOKEN_A, { nowSec: AUTH_A + 24 * 3600 + 1 }), { ok: false, reason: 'stale' })
  assert.deepEqual(verifyInitData(VECTOR_A, TOKEN_A, { nowSec: AUTH_A + 301, maxAgeSec: 300 }), { ok: false, reason: 'stale' })
  assert.deepEqual(verifyInitData(VECTOR_A, TOKEN_A, { nowSec: AUTH_A - 3600 }), { ok: false, reason: 'future' })
})

test('missing data, a missing or malformed token, duplicate or malformed hashes are refused before any HMAC', () => {
  assert.deepEqual(verifyInitData('', TOKEN_A, { nowSec: AUTH_A }), { ok: false, reason: 'missing' })
  assert.deepEqual(verifyInitData(undefined, TOKEN_A, { nowSec: AUTH_A }), { ok: false, reason: 'missing' })
  assert.deepEqual(verifyInitData(VECTOR_A, '', { nowSec: AUTH_A }), { ok: false, reason: 'no-token' })
  assert.deepEqual(verifyInitData(VECTOR_A, undefined, { nowSec: AUTH_A }), { ok: false, reason: 'no-token' })
  assert.deepEqual(verifyInitData('auth_date=1&hash=xyz', TOKEN_A, { nowSec: 1 }), { ok: false, reason: 'malformed' })
  assert.deepEqual(verifyInitData(`${VECTOR_A}&hash=${'a'.repeat(64)}`, TOKEN_A, { nowSec: AUTH_A }), { ok: false, reason: 'malformed' })
  assert.deepEqual(verifyInitData('x'.repeat(9000), TOKEN_A, { nowSec: 1 }), { ok: false, reason: 'malformed' })
})

test('a correctly signed but malformed user is refused, and a non-https photo is dropped', () => {
  const sign = (fields: Record<string, string>) => {
    const p = new URLSearchParams(fields)
    p.set('hash', signInitData(dataCheckString(p), TOKEN_A))
    return p.toString()
  }
  assert.deepEqual(verifyInitData(sign({ auth_date: '100', user: '{"id":"1","first_name":"x"}' }), TOKEN_A, { nowSec: 100 }), { ok: false, reason: 'malformed' })
  assert.deepEqual(verifyInitData(sign({ auth_date: '100', user: 'not json' }), TOKEN_A, { nowSec: 100 }), { ok: false, reason: 'malformed' })
  const r = verifyInitData(sign({ auth_date: '100', user: '{"id":7,"first_name":"x","photo_url":"http://evil.example/p.jpg"}' }), TOKEN_A, { nowSec: 100 })
  assert.ok(r.ok && r.data.user?.photoUrl === undefined)
  const noUser = verifyInitData(sign({ auth_date: '100' }), TOKEN_A, { nowSec: 100 })
  assert.ok(noUser.ok && noUser.data.user === null)
})

test('bot token shape', () => {
  assert.equal(isBotToken(TOKEN_A), true)
  for (const t of ['', 'abc', '123:short', 'x:AAFakeTokenForTestsOnly_abcdefghijk', undefined]) assert.equal(isBotToken(t), false, String(t))
})
