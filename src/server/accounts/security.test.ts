/* Security properties of accounts, stated as an attacker would probe them — run once per storage adapter. */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test as nodeTest } from 'node:test'
import { createStorage } from '../comments/storage'
import { createService, LIMITS } from '../comments/service'
import { memoryMailer } from '../comments/mailer'
import { readConfig } from '../comments/config'
import { AppError } from '../comments/errors'
import { sha256 } from '../comments/crypto'
import { DRIVERS, pgTestEnv } from './testkit'

const MIN = 60_000
const HOUR = 60 * MIN

for (const driver of DRIVERS) {
const test = (name: string, fn: () => void | Promise<void>) => nodeTest(`[${driver}] security: ${name}`, fn)

async function setup() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ih-sec-'))
  const storage = await (driver === 'pgsql' ? createStorage({ driver, env: pgTestEnv() }) : createStorage({ driver, url: `file:${path.join(dir, 'c.db')}` }))
  const mailer = memoryMailer()
  let clock = Date.UTC(2026, 11, 4, 12)
  const config = readConfig({ NODE_ENV: 'test', ADMIN_EMAILS: 'admin@example.com', VITE_SITE_URL: 'https://iiraan.test' })
  const s = await createService({ storage, mailer, config, now: () => clock })
  let n = 0
  const req = (ip = '203.0.113.9') => ({ ip, userAgent: 'Mozilla/5.0 Chrome/120 Linux' + n++ })
  const lastLink = () => { const m = /token=([A-Za-z0-9_%-]+)/.exec(mailer.sent.at(-1)?.text ?? ''); return m ? decodeURIComponent(m[1]) : null }
  return { s, storage, mailer, req, lastLink, tick: (ms: number) => { clock += ms } }
}
type T = Awaited<ReturnType<typeof setup>>
const code = async (p: Promise<unknown>): Promise<string> => {
  try { await p; return 'ok' } catch (e) { if (e instanceof AppError) return e.code; throw e }
}
async function account(t: T, email = 'reader@example.com', password = 'cypress-of-kashmar') {
  await t.s.register({ email, password, displayName: 'آرش' }, t.req())
  const v = await t.s.verifyEmailLink(t.lastLink(), t.req())
  return { token: v.token, me: (await t.s.sessionUser(v.token))! }
}

test('login does not tell an unknown address from a wrong password', async () => {
  const t = await setup()
  await account(t)
  assert.equal(await code(t.s.loginPassword('ghost@example.com', 'whatever-pass-1', t.req())), 'invalid_credentials')
  assert.equal(await code(t.s.loginPassword('reader@example.com', 'whatever-pass-1', t.req())), 'invalid_credentials')
  // a pending (unverified) address with a wrong password looks the same as both
  await t.s.register({ email: 'pending@example.com', password: 'pending-password' }, t.req())
  assert.equal(await code(t.s.loginPassword('pending@example.com', 'whatever-pass-1', t.req())), 'invalid_credentials')
})

test('register, resend and forgot answer identically for known, pending and unknown addresses', async () => {
  const t = await setup()
  await account(t)
  await t.s.register({ email: 'pending@example.com', password: 'pending-password' }, t.req())
  for (const email of ['reader@example.com', 'pending@example.com', 'ghost@example.com']) {
    assert.deepEqual(await t.s.resendVerification(email, t.req()), { email })
    assert.deepEqual(await t.s.forgotPassword(email, t.req()), { email })
    assert.deepEqual(await t.s.register({ email, password: 'another-long-pass' }, t.req()), { email })
  }
})

test('password lockout: five misses lock the address even for the right password, then it reopens', async () => {
  const t = await setup()
  await account(t)
  for (let i = 0; i < LIMITS.passwordFailsPerEmail15m; i++) assert.equal(await code(t.s.loginPassword('reader@example.com', `wrong-guess-${i}x`, t.req(`198.51.100.${i}`))), 'invalid_credentials')
  assert.equal(await code(t.s.loginPassword('reader@example.com', 'cypress-of-kashmar', t.req('192.0.2.1'))), 'too_many_attempts')
  t.tick(15 * MIN + 1)
  assert.equal(await code(t.s.loginPassword('reader@example.com', 'cypress-of-kashmar', t.req('192.0.2.1'))), 'ok')
})

test('password spraying from one IP is capped across addresses', async () => {
  const t = await setup()
  let last = ''
  for (let i = 0; i <= LIMITS.passwordFailsPerIpHour; i++) last = await code(t.s.loginPassword(`u${i}@example.com`, 'spray-password-1', t.req('198.51.100.7')))
  assert.equal(last, 'too_many_attempts')
})

test('registrations per IP are capped', async () => {
  const t = await setup()
  const results: string[] = []
  for (let i = 0; i <= LIMITS.registersPerIpHour; i++) results.push(await code(t.s.register({ email: `bulk${i}@example.com`, password: 'bulk-password-1' }, t.req('198.51.100.9'))))
  assert.equal(results.at(-1), 'too_many_requests')
  t.tick(HOUR + 1)
  assert.equal(await code(t.s.register({ email: 'later@example.com', password: 'bulk-password-1' }, t.req('198.51.100.9'))), 'ok')
})

test('verify links expire after 48 hours and cannot be replayed', async () => {
  const t = await setup()
  await t.s.register({ email: 'late@example.com', password: 'late-password-1' }, t.req())
  const link = t.lastLink()!
  t.tick(LIMITS.verifyTtl + 1)
  assert.equal(await code(t.s.verifyEmailLink(link, t.req())), 'expired')
  await t.s.resendVerification('late@example.com', t.req())
  const fresh = t.lastLink()!
  assert.equal(await code(t.s.verifyEmailLink(fresh, t.req())), 'ok')
  assert.equal(await code(t.s.verifyEmailLink(fresh, t.req())), 'token_used')
})

test('a token of one kind cannot be used for another', async () => {
  const t = await setup()
  await account(t)
  await t.s.forgotPassword('reader@example.com', t.req())
  const reset = t.lastLink()!
  assert.equal(await code(t.s.verifyEmailLink(reset, t.req())), 'invalid_token')
  assert.equal(await code(t.s.confirmEmailChange(reset)), 'invalid_token')
})

test('a reset link dies when the account changes email first', async () => {
  const t = await setup()
  const { me } = await account(t)
  await t.s.forgotPassword('reader@example.com', t.req())
  const reset = t.lastLink()!
  await t.s.requestEmailChange(me, 'moved@example.com', 'cypress-of-kashmar', t.req())
  await t.s.confirmEmailChange(t.lastLink())
  assert.notEqual(await code(t.s.resetPassword(reset, 'a-brand-new-password', t.req())), 'ok')
})

test('email change links expire after 24 hours', async () => {
  const t = await setup()
  const { me } = await account(t)
  await t.s.requestEmailChange(me, 'new@example.com', 'cypress-of-kashmar', t.req())
  const link = t.lastLink()!
  t.tick(LIMITS.emailChangeTtl + 1)
  assert.equal(await code(t.s.confirmEmailChange(link)), 'expired')
})

test('tokens and sessions are stored only as hashes', async () => {
  const t = await setup()
  const { token } = await account(t)
  assert.equal(await t.storage.sessions.findByIdHash(token), null, 'the raw cookie value is not a key')
  assert.ok(await t.storage.sessions.findByIdHash(sha256(token)))
  await t.s.forgotPassword('reader@example.com', t.req())
  const link = t.lastLink()!
  assert.equal(await t.storage.tokens.findByHash(link), null)
  const u = (await t.storage.users.findByEmail('reader@example.com'))!
  assert.match(u.passwordHash ?? '', /^scrypt\$/)
  assert.ok(!(u.passwordHash ?? '').includes('cypress-of-kashmar'))
})

test('comment edit, delete and like need a session; strangers and moderators cannot edit a reader\u2019s words', async () => {
  const t = await setup()
  const { me } = await account(t)
  const { me: other } = await account(t, 'other@example.com', 'other-long-pass')
  const admin = await account(t, 'admin@example.com', 'admin-long-pass')
  const c = await t.s.createComment(me, { path: '/king/cyrus-ii', body: 'نظر من' }, t.req())
  assert.equal(await code(t.s.editComment(null, c.id, 'x y')), 'unauthorized')
  assert.equal(await code(t.s.deleteOwnComment(null, c.id)), 'unauthorized')
  assert.equal(await code(t.s.toggleLike(null, c.id)), 'unauthorized')
  assert.equal(await code(t.s.editComment(other, c.id, 'دست‌کاری')), 'not_found')
  assert.equal(await code(t.s.editComment(admin.me, c.id, 'دست‌کاری')), 'not_found')
  assert.equal(await code(t.s.deleteOwnComment(other, c.id)), 'not_found')
  assert.equal(await code(t.s.toggleLike(other, c.id)), 'not_found', 'a pending comment cannot be liked or probed')
  assert.equal(await code(t.s.editComment(me, 'drop table', 'x y')), 'not_found', 'a malformed id is just another missing comment')
  assert.equal((await t.storage.comments.findById(c.id))!.body, 'نظر من')
})

test('edited text is sanitized like a new comment', async () => {
  const t = await setup()
  const { me } = await account(t)
  const c = await t.s.createComment(me, { path: '/', body: 'سلام دوستان' }, t.req())
  await t.s.editComment(me, c.id, 'سلام\u202e<script>alert(1)</script>\u0000 دوستان')
  const body = (await t.storage.comments.findById(c.id))!.body
  assert.ok(!body.includes('\u202e') && !body.includes('\u0000'), 'bidi override and control characters are stripped')
  assert.ok(body.includes('<script>'), 'kept as text; React renders it as text, never HTML')
  assert.equal(await code(t.s.editComment(me, c.id, 'x'.repeat(LIMITS.bodyMax + 1))), 'too_long')
})

test('a public profile never carries an email, and a private one shows only the name', async () => {
  const t = await setup()
  const { me } = await account(t)
  const { me: viewer } = await account(t, 'viewer@example.com', 'viewer-long-pass')
  const pub = await t.s.profile(viewer, me.username!)
  assert.ok(!JSON.stringify(pub).includes('@example.com'))
  const own = await t.s.profile(me, me.username!)
  assert.ok(!JSON.stringify(own).includes('@example.com'), 'not even to its owner')
  await t.s.updateProfile(me, { profilePublic: false })
  const priv = (await t.s.profile(viewer, me.username!)).profile
  assert.equal(priv.isPrivate, true)
  assert.deepEqual([priv.favorites.length, priv.comments.length, priv.recentReading.length, priv.badges.length], [0, 0, 0, 0])
  // following a private profile is a request: nothing opens until its owner says yes
  assert.deepEqual(await t.s.setFollow(viewer, me.username!, true), { on: false, requested: true, followers: 0 })
  const waiting = (await t.s.profile(viewer, me.username!)).profile
  assert.deepEqual([waiting.isPrivate, waiting.bio, waiting.standing, waiting.devoted.length], [true, null, null, 0])
  assert.equal(await code(t.s.people(viewer, { username: me.username!, dir: 'followers' })), 'not_found')
  assert.equal(await code(t.s.agoraFeed(viewer, { scope: 'liked', by: me.username! })), 'not_found')
})

test('reading sync refuses foreign shapes and keeps nothing it cannot validate', async () => {
  const t = await setup()
  const { me } = await account(t)
  assert.equal(await code(t.s.syncReading(me, 'nope')), 'invalid_input')
  const r = await t.s.syncReading(me, [
    { key: '../../etc/passwd', path: '/king/cyrus-ii', title: 'x', percent: 50 },
    { key: 'king/cyrus-ii', path: 'javascript:alert(1)', title: 'x', percent: 50 },
    { key: 'king/cyrus-ii', path: '/king/cyrus-ii', title: '<b>کوروش</b>', percent: 900, updatedAt: 9e15 },
  ])
  assert.equal(r.items.length, 1)
  assert.equal(r.items[0].percent, 100)
  assert.ok(r.items[0].updatedAt <= Date.UTC(2026, 11, 4, 12) + 1, 'a time in the future is clamped')
  assert.equal(await code(t.s.syncReading(null, [])), 'unauthorized')
})
}
