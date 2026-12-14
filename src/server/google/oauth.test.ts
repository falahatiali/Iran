import assert from 'node:assert/strict'
import { test } from 'node:test'
import { authorizeUrl, checkIdToken, decodeFlow, encodeFlow, exchangeCode, newFlow, pkceChallenge, readGoogleConfig } from './oauth'

const cfg = { clientId: 'cid.apps.googleusercontent.com', clientSecret: 's', redirectUri: 'https://iiraan.com/account/google/callback' }
const tok = (c: object) => `x.${Buffer.from(JSON.stringify(c)).toString('base64url')}.y`
const good = { iss: 'https://accounts.google.com', aud: cfg.clientId, exp: 2000, nonce: 'n', email: 'a@b.com', email_verified: true, name: ' Ali ' }

test('config needs both id and secret', () => {
  assert.equal(readGoogleConfig({ GOOGLE_CLIENT_ID: 'a' }, 'https://x.ir'), null)
  assert.equal(readGoogleConfig({ GOOGLE_CLIENT_ID: 'a', GOOGLE_CLIENT_SECRET: 'b' }, 'https://x.ir/')?.redirectUri, 'https://x.ir/account/google/callback')
})
test('authorize url carries state, nonce and an S256 challenge', () => {
  const f = newFlow(null)
  const u = new URL(authorizeUrl(cfg, f))
  assert.equal(u.searchParams.get('state'), f.state)
  assert.equal(u.searchParams.get('nonce'), f.nonce)
  assert.equal(u.searchParams.get('code_challenge'), pkceChallenge(f.verifier))
  assert.equal(u.searchParams.get('scope'), 'openid email profile')
})
test('flow cookie round-trips and rejects junk', () => {
  const f = newFlow('/me')
  assert.deepEqual(decodeFlow(encodeFlow(f)), f)
  assert.equal(decodeFlow('nonsense'), null)
  assert.equal(decodeFlow(undefined), null)
})
test('id token claims', () => {
  const ok = checkIdToken(tok(good), cfg, 'n', 1000)
  assert.ok(ok.ok && ok.profile.email === 'a@b.com' && ok.profile.name === 'Ali')
  const bad = (c: object, r: string) => assert.deepEqual(checkIdToken(tok({ ...good, ...c }), cfg, 'n', 1000), { ok: false, reason: r })
  bad({ iss: 'https://evil.com' }, 'issuer')
  bad({ aud: 'other' }, 'audience')
  bad({ exp: 999 }, 'expired')
  bad({ nonce: 'z' }, 'nonce')
  bad({ email_verified: false }, 'email-unverified')
  bad({ email: '' }, 'no-email')
  assert.deepEqual(checkIdToken('abc', cfg, 'n', 1000), { ok: false, reason: 'bad-token' })
})
test('exchange returns the id token or null', async () => {
  const f1 = (async () => new Response(JSON.stringify({ id_token: 'T' }))) as unknown as typeof fetch
  const f2 = (async () => new Response('no', { status: 400 })) as unknown as typeof fetch
  const f3 = (async () => { throw new Error('net') }) as unknown as typeof fetch
  assert.equal(await exchangeCode(cfg, 'c', 'v', f1), 'T')
  assert.equal(await exchangeCode(cfg, 'c', 'v', f2), null)
  assert.equal(await exchangeCode(cfg, 'c', 'v', f3), null)
})
