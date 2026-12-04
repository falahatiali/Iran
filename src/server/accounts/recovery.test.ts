/* Forgot / reset password and changing it while signed in. Each case runs once per storage adapter. */
import assert from 'node:assert/strict'
import { LIMITS } from '../comments/service'
import { eachDriver, registered, rejects, setup } from './testkit'

eachDriver((test, driver) => {
test('forgot + reset: same answer for unknown emails, weak password keeps the link, old sessions end, link is single use', async () => {
  const t = await setup(driver)
  const { token: old } = await registered(t)
  const sent = t.mailer.sent.length
  assert.deepEqual(await t.s.forgotPassword('ghost@example.com', t.req), { email: 'ghost@example.com' })
  assert.equal(t.mailer.sent.length, sent, 'no mail for an unknown address')
  await t.s.forgotPassword('reader@example.com', t.req)
  const link = t.lastLink()!
  assert.match(t.mailer.sent.at(-1)!.text, /\/account\/reset\?token=/)
  await rejects(t.s.resetPassword(link, 'short', t.req), 'weak_password')
  const r = await t.s.resetPassword(link, 'a-brand-new-password', t.req)
  assert.equal(await t.s.sessionUser(old), null, 'every old session is gone')
  assert.ok(await t.s.sessionUser(r.token))
  assert.match(t.mailer.sent.at(-1)!.subject, /رمز عبور شما عوض شد/)
  await rejects(t.s.resetPassword(link, 'yet-another-password', t.req), 'token_used')
  await rejects(t.s.loginPassword('reader@example.com', 'cypress-of-kashmar', t.req), 'invalid_credentials')
  assert.ok((await t.s.loginPassword('reader@example.com', 'a-brand-new-password', t.req)).token)
})

test('forgot-password mails share the per-address link cap; past it the answer is the same and nothing is sent', async () => {
  const t = await setup(driver)
  await registered(t)
  const start = t.mailer.sent.length
  for (let i = 0; i < 6; i++) assert.deepEqual(await t.s.forgotPassword('reader@example.com', t.req), { email: 'reader@example.com' })
  assert.equal(t.mailer.sent.length - start, LIMITS.linkMailsPerEmailHour - 1, 'the register mail already used one')
})

test('reset links expire after 30 minutes; garbage tokens are rejected', async () => {
  const t = await setup(driver)
  await registered(t)
  await t.s.forgotPassword('reader@example.com', t.req)
  const link = t.lastLink()!
  t.tick(LIMITS.resetTtl + 1)
  await rejects(t.s.resetPassword(link, 'a-brand-new-password', t.req), 'expired')
  await rejects(t.s.resetPassword('nope', 'a-brand-new-password', t.req), 'invalid_token')
  await rejects(t.s.verifyEmailLink('x'.repeat(43), t.req), 'invalid_token')
})

test('change password needs the current one and signs out other devices', async () => {
  const t = await setup(driver)
  const { token } = await registered(t)
  const other = await t.s.loginPassword('reader@example.com', 'cypress-of-kashmar', t.req)
  t.tick(LIMITS.freshLogin + 1)
  const me = (await t.s.sessionUser(other.token))!
  await rejects(t.s.setPassword(me, 'new-password-123', 'wrong'), 'current_password_required')
  await t.s.setPassword(me, 'new-password-123', 'cypress-of-kashmar')
  assert.equal(await t.s.sessionUser(token), null)
  assert.ok(await t.s.sessionUser(other.token), 'this device stays signed in')
})
})
