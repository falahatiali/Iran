import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildTelegramDataCheckString,
  readTelegramLoginConfig,
  signTelegramLogin,
  verifyTelegramLogin,
} from './auth'

const TOKEN = '123456789:AAH_test_bot_token_abcdefghijklmnopqrstuvwxyz'
const NOW = 1_750_000_000

function signedParams(fields: Record<string, string>, token = TOKEN): URLSearchParams {
  const dcs = buildTelegramDataCheckString(fields)
  const hash = signTelegramLogin(dcs, token)
  const p = new URLSearchParams(fields)
  p.set('hash', hash)
  return p
}

test('readTelegramLoginConfig requires both token and valid username', () => {
  assert.equal(readTelegramLoginConfig({}), null)
  assert.equal(readTelegramLoginConfig({ TELEGRAM_BOT_TOKEN: TOKEN }), null)
  assert.equal(readTelegramLoginConfig({ TELEGRAM_BOT_USERNAME: 'iiraan_bot' }), null)
  assert.equal(readTelegramLoginConfig({ TELEGRAM_BOT_TOKEN: 'bad', TELEGRAM_BOT_USERNAME: 'iiraan_bot' }), null)
  assert.equal(readTelegramLoginConfig({ TELEGRAM_BOT_TOKEN: TOKEN, TELEGRAM_BOT_USERNAME: '12' }), null)
  assert.deepEqual(
    readTelegramLoginConfig({ TELEGRAM_BOT_TOKEN: TOKEN, TELEGRAM_BOT_USERNAME: '@iiraan_bot' }),
    { botToken: TOKEN, botUsername: 'iiraan_bot' },
  )
})

test('verifyTelegramLogin accepts a valid signed payload and ignores extra routing params', () => {
  const p = signedParams({
    id: '424242',
    first_name: 'Kourosh',
    last_name: 'Kabir',
    username: 'kourosh_ir',
    photo_url: 'https://t.me/i/userpic/320/kourosh.jpg',
    auth_date: String(NOW - 30),
  })
  p.set('next', '/me')
  p.set('mode', 'link')

  const r = verifyTelegramLogin(p, TOKEN, { nowSec: NOW })
  assert.equal(r.ok, true)
  if (r.ok) {
    assert.equal(r.data.id, 424242)
    assert.equal(r.data.firstName, 'Kourosh')
    assert.equal(r.data.lastName, 'Kabir')
    assert.equal(r.data.username, 'kourosh_ir')
    assert.equal(r.data.photoUrl, 'https://t.me/i/userpic/320/kourosh.jpg')
  }
})

test('verifyTelegramLogin accepts plain object payloads and strips non-https photo_url', () => {
  const fields = {
    id: '9001',
    first_name: 'Dariush',
    photo_url: 'http://insecure.example/a.jpg',
    auth_date: String(NOW),
  }
  const hash = signTelegramLogin(buildTelegramDataCheckString(fields), TOKEN)
  const r = verifyTelegramLogin({ ...fields, id: 9001, auth_date: NOW, hash }, TOKEN, { nowSec: NOW })
  assert.equal(r.ok, true)
  if (r.ok) assert.equal(r.data.photoUrl, null)
})

test('verifyTelegramLogin rejects tampered data, wrong token, replay (stale), and future dates', () => {
  const good = signedParams({ id: '12', first_name: 'Ali', auth_date: String(NOW - 10) })
  const tampered = new URLSearchParams(good)
  tampered.set('first_name', 'Mallory')
  assert.deepEqual(verifyTelegramLogin(tampered, TOKEN, { nowSec: NOW }), { ok: false, reason: 'bad-hash' })

  assert.deepEqual(
    verifyTelegramLogin(good, '999999999:AAH_other_bot_token_abcdefghijklmnopqrstuvwxyz', { nowSec: NOW }),
    { ok: false, reason: 'bad-hash' },
  )

  const stale = signedParams({ id: '12', first_name: 'Ali', auth_date: String(NOW - 301) })
  assert.deepEqual(verifyTelegramLogin(stale, TOKEN, { nowSec: NOW }), { ok: false, reason: 'stale' })

  const future = signedParams({ id: '12', first_name: 'Ali', auth_date: String(NOW + 120) })
  assert.deepEqual(verifyTelegramLogin(future, TOKEN, { nowSec: NOW }), { ok: false, reason: 'future' })

  assert.deepEqual(verifyTelegramLogin(good, undefined, { nowSec: NOW }), { ok: false, reason: 'no-token' })
  assert.deepEqual(verifyTelegramLogin(new URLSearchParams({ id: '12', hash: 'short' }), TOKEN, { nowSec: NOW }), {
    ok: false,
    reason: 'malformed',
  })
})
