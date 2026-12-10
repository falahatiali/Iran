import { test } from 'node:test'
import assert from 'node:assert/strict'
import { tokenSigner, type Claim } from './tokens'

const signer = tokenSigner('s'.repeat(48))
const confirm: Claim = { use: 'confirm', kind: 'birthday', email: 'a@b.test', m: 5, d: 17, expiresAt: 1_000 }
const stop: Claim = { use: 'unsubscribe', kind: 'daily', channel: 'telegram', address: '424242' }

test('a sealed claim opens to itself', () => {
  assert.deepEqual(signer.open(signer.seal(confirm)), confirm)
  assert.deepEqual(signer.open(signer.seal(stop)), stop)
  assert.match(signer.seal(stop), /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/, 'URL-safe as it is')
})

test('a token signed with another secret, edited, or malformed opens to null', () => {
  const t = signer.seal(confirm)
  assert.equal(tokenSigner('t'.repeat(48)).open(t), null)
  const [body, sig] = t.split('.')
  const forged = Buffer.from(JSON.stringify({ u: 'c', k: 'birthday', a: 'victim@b.test', m: 5, d: 17, x: 1_000 })).toString('base64url')
  assert.equal(signer.open(`${forged}.${sig}`), null)
  for (const bad of [undefined, 42, '', body, `${t}.x`, `${body}.`, 'x'.repeat(700)]) assert.equal(signer.open(bad), null)
})

test('a correctly signed claim with an impossible shape still opens to null', () => {
  // a birthday on a day no year has, and a daily digest that carries a day
  for (const claim of [
    { use: 'confirm', kind: 'birthday', email: 'a@b.test', m: 7, d: 31, expiresAt: 1 },
    { use: 'confirm', kind: 'daily', email: 'a@b.test', m: 1, d: 1, expiresAt: 1 },
    // «سالگردها» is never confirmed by mail: it belongs to a signed-in account
    { use: 'confirm', kind: 'anniversary', email: 'a@b.test', m: null, d: null, expiresAt: 1 },
  ] as unknown as Claim[]) assert.equal(signer.open(signer.seal(claim)), null)
})
