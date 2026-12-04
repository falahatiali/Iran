/* Sign-up, the verify link, resend, password rules, remember me, usernames. Each case runs once per storage adapter. */
import assert from 'node:assert/strict'
import { test as nodeTest } from 'node:test'
import { LIMITS } from '../comments/service'
import { sha256 } from '../comments/crypto'
import { usernameBase, validUsername } from './usernames'
import { eachDriver, registered, rejects, setup } from './testkit'

eachDriver((test, driver) => {
test('register sends one verify link; the account works only after it, then the password signs in', async () => {
  const t = await setup(driver)
  const r = await t.s.register({ email: ' Reader@Example.com ', password: 'cypress-of-kashmar', displayName: 'آرش' }, t.req)
  assert.deepEqual(r, { email: 'reader@example.com' })
  assert.equal(t.mailer.sent.length, 1)
  const mail = t.mailer.sent[0]
  assert.match(mail.subject, /تأیید/)
  assert.match(mail.html, /dir="rtl"/)
  assert.match(mail.text, /https:\/\/iiraan\.test\/account\/verify\?token=/)
  const user = (await t.storage.users.findByEmail('reader@example.com'))!
  assert.equal(user.emailVerifiedAt, null)
  assert.equal(user.passwordHash, null, 'an unconfirmed address never holds a password')
  await rejects(t.s.loginPassword('reader@example.com', 'cypress-of-kashmar', t.req), 'unverified')
  await rejects(t.s.loginPassword('reader@example.com', 'wrong-password-1', t.req), 'invalid_credentials')
  const link = t.lastLink()!
  const token = (await t.storage.tokens.findByHash(sha256(link)))!
  assert.ok(token, 'stored only by hash')
  assert.equal(await t.storage.tokens.findByHash(link), null)
  const v = await t.s.verifyEmailLink(link, t.req)
  const me = (await t.s.sessionUser(v.token))!
  assert.equal(me.email, 'reader@example.com'); assert.equal(me.displayName, 'آرش')
  assert.ok(me.username && !me.username.includes('reader@'), 'a handle, never the email')
  await rejects(t.s.verifyEmailLink(link, t.req), 'token_used')
  const login = await t.s.loginPassword('reader@example.com', 'cypress-of-kashmar', t.req)
  assert.ok(await t.s.sessionUser(login.token))
})

test('register answers the same for a taken address and mails its owner instead', async () => {
  const t = await setup(driver)
  await registered(t)
  const before = t.mailer.sent.length
  const r = await t.s.register({ email: 'reader@example.com', password: 'another-long-pass', displayName: 'x' }, t.req)
  assert.deepEqual(r, { email: 'reader@example.com' })
  assert.equal(t.mailer.sent.length, before + 1)
  assert.match(t.mailer.sent.at(-1)!.subject, /از پیش حساب/)
  assert.equal(t.lastLink(), null, 'no token for a taken address')
  const ok = await t.s.loginPassword('reader@example.com', 'cypress-of-kashmar', t.req)
  assert.ok(ok.token, 'the original password still works')
})

test('only the newest verify link works: a squatter cannot keep a stale link alive', async () => {
  const t = await setup(driver)
  await t.s.register({ email: 'v@example.com', password: 'squatter-password', displayName: 'x' }, t.req)
  const first = t.lastLink()!
  await t.s.register({ email: 'v@example.com', password: 'owner-password-9', displayName: 'owner' }, t.req)
  await rejects(t.s.verifyEmailLink(first, t.req), 'invalid_token')
  await t.s.verifyEmailLink(t.lastLink(), t.req)
  await rejects(t.s.loginPassword('v@example.com', 'squatter-password', t.req), 'invalid_credentials')
  assert.ok((await t.s.loginPassword('v@example.com', 'owner-password-9', t.req)).token)
})

test('weak, common, or email-like passwords are refused', async () => {
  const t = await setup(driver)
  for (const pw of ['short', '12345678', 'aaaaaaaaaa', 'reader@example.com', 'reader']) await rejects(t.s.register({ email: 'reader@example.com', password: pw.length < 8 ? pw : pw }, t.req), 'weak_password')
  await rejects(t.s.register({ email: 'not-an-email', password: 'long-enough-1' }, t.req), 'invalid_email')
})

test('resend verification works only for a pending account and is silent otherwise', async () => {
  const t = await setup(driver)
  assert.deepEqual(await t.s.resendVerification('nobody@example.com', t.req), { email: 'nobody@example.com' })
  assert.equal(t.mailer.sent.length, 0)
  await t.s.register({ email: 'p@example.com', password: 'pending-password' }, t.req)
  const old = t.lastLink()!
  await t.s.resendVerification('p@example.com', t.req)
  assert.notEqual(t.lastLink(), old)
  await rejects(t.s.verifyEmailLink(old, t.req), 'invalid_token')
  await t.s.verifyEmailLink(t.lastLink(), t.req)
  assert.ok((await t.s.loginPassword('p@example.com', 'pending-password', t.req)).token, 'the resent link keeps the chosen password')
})

test('link mails are capped per address; past the cap the answer is the same, and nothing is sent', async () => {
  const t = await setup(driver)
  await t.s.register({ email: 'p@example.com', password: 'pending-password' }, t.req)
  const start = t.mailer.sent.length
  for (let i = 0; i < 6; i++) assert.deepEqual(await t.s.resendVerification('p@example.com', t.req), { email: 'p@example.com' })
  assert.equal(t.mailer.sent.length - start, LIMITS.linkMailsPerEmailHour - 1, 'the register mail already used one')
})

test('remember me off: a short server-side session', async () => {
  const t = await setup(driver)
  await registered(t)
  const r = await t.s.loginPassword('reader@example.com', 'cypress-of-kashmar', t.req, false)
  assert.equal(r.persistent, false)
  assert.equal(r.expiresAt - t.now(), LIMITS.shortSessionTtl)
  t.tick(LIMITS.shortSessionTtl + 1)
  assert.equal(await t.s.sessionUser(r.token), null)
})
})

nodeTest('usernames: reserved and malformed handles are refused; non-Latin names get a neutral handle', () => {
  assert.equal(validUsername('Arash_99'), 'arash_99')
  for (const bad of ['ad', 'admin', 'me', '_x_y', 'a__b', 'bad-dash', 'x'.repeat(30), 42]) assert.equal(validUsername(bad), null, String(bad))
  assert.equal(usernameBase('آرش'), 'reader')
  assert.equal(usernameBase('Ali Falahati'), 'ali_falahati')
})
