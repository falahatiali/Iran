/* The signed-in reader's account: email change, sessions, deleting the account, profile settings. Each case runs once per storage adapter. */
import assert from 'node:assert/strict'
import { test as nodeTest } from 'node:test'
import { LIMITS } from '../comments/service'
import { sha256 } from '../comments/crypto'
import { deviceLabel } from './settings'
import { eachDriver, registered, rejects, setup } from './testkit'

eachDriver((test, driver) => {
test('change email: link at the new address, old address told; a taken address gets no link', async () => {
  const t = await setup(driver)
  const { me } = await registered(t)
  await registered(t, 'taken@example.com', 'another-long-pass')
  await rejects(t.s.requestEmailChange(me, 'new@example.com', 'wrong', t.req), 'current_password_required')
  const n = t.mailer.sent.length
  await t.s.requestEmailChange(me, 'taken@example.com', 'cypress-of-kashmar', t.req)
  assert.equal(t.mailer.sent.length, n + 1)
  assert.equal(t.mailer.sent.at(-1)!.to, 'taken@example.com')
  assert.equal(t.lastLink(), null)
  await t.s.requestEmailChange(me, 'new@example.com', 'cypress-of-kashmar', t.req)
  assert.equal(t.mailer.sent.at(-1)!.to, 'new@example.com')
  const r = await t.s.confirmEmailChange(t.lastLink())
  assert.equal(r.email, 'new@example.com')
  assert.equal(t.mailer.sent.at(-1)!.to, 'reader@example.com', 'the old address hears about it')
  assert.ok(await t.storage.users.findByEmail('new@example.com'))
})

test('sessions: listed with a device label, one or all others revoked', async () => {
  const t = await setup(driver)
  const { token, me } = await registered(t)
  const b = await t.s.loginPassword('reader@example.com', 'cypress-of-kashmar', t.req)
  await t.s.loginPassword('reader@example.com', 'cypress-of-kashmar', t.req)
  const { sessions } = await t.s.listSessions(me)
  assert.equal(sessions.length, 3)
  assert.equal(sessions.filter((x) => x.current).length, 1)
  assert.equal(sessions[0].device, 'Safari · iOS')
  const bId = sessions.find((x) => !x.current && x.id === sha256(b.token).slice(0, 16))!.id
  await t.s.revokeSession(me, bId)
  assert.equal(await t.s.sessionUser(b.token), null)
  await t.s.revokeSession(me, 'others')
  assert.equal((await t.s.listSessions(me)).sessions.length, 1)
  assert.ok(await t.s.sessionUser(token))
})

test('delete account: needs the password and the confirm word, removes everything', async () => {
  const t = await setup(driver)
  const { token, me } = await registered(t)
  const c = await t.s.createComment(me, { path: '/king/cyrus-ii', body: 'نظر من' }, t.req)
  await t.s.setFavorite(me, 'cyrus-ii', true)
  await rejects(t.s.deleteAccount(me, 'cypress-of-kashmar', 'no'), 'invalid_input')
  await rejects(t.s.deleteAccount(me, 'wrong', 'حذف'), 'current_password_required')
  await t.s.deleteAccount(me, 'cypress-of-kashmar', 'حذف')
  assert.equal(await t.s.sessionUser(token), null)
  assert.equal(await t.storage.users.findByEmail('reader@example.com'), null)
  assert.equal(await t.storage.comments.findById(c.id), null)
})

test('a code-only account without a password must have signed in minutes ago to delete itself', async () => {
  const t = await setup(driver)
  await t.s.requestCode('code@example.com', t.req)
  const code = /(\d{6})/.exec(t.mailer.sent.at(-1)!.text)![1]
  const v = await t.s.verifyCode('code@example.com', code, t.req)
  t.tick(LIMITS.freshLogin + 1)
  const me = (await t.s.sessionUser(v.token))!
  await rejects(t.s.deleteAccount(me, undefined, 'DELETE'), 'reauth_required')
})

test('profile settings validate: username rules and uniqueness, palette names only', async () => {
  const t = await setup(driver)
  const { me } = await registered(t)
  const { me: fan } = await registered(t, 'fan@example.com', 'fan-long-password', 'Fan Reader')
  assert.match(fan.username!, /^fan_reader/)
  await rejects(t.s.updateProfile(me, { username: 'admin' }), 'invalid_username')
  await rejects(t.s.updateProfile(me, { username: 'A!' }), 'invalid_username')
  await rejects(t.s.updateProfile(me, { username: fan.username }), 'username_taken')
  await rejects(t.s.updateProfile(me, { avatar: 'url(javascript:1)' }), 'invalid_input')
  const st = await t.s.updateProfile(me, { username: 'arash_1', bio: 'دوستدار تاریخ', avatar: 'turquoise', displayName: 'آرش' })
  assert.equal(st.username, 'arash_1'); assert.equal(st.avatar, 'turquoise')
})
})

nodeTest('device labels are short and say nothing more', () => {
  assert.equal(deviceLabel('Mozilla/5.0 (Windows NT 10.0) AppleWebKit Chrome/120 Safari/537'), 'Chrome · Windows')
  assert.equal(deviceLabel(null), 'دستگاه ناشناس')
})
