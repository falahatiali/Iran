/* A signed-in reader stays signed in: sessions are long and slide with use, they survive a restart of the server
 * (with or without AUTH_SECRET), and only the reader's own sign-out, a password reset or change, a revoke, or a
 * block ends one. Each case runs once per storage adapter; the restart case needs a file, so it runs on sqlite. */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test as nodeTest } from 'node:test'
import { createStorage } from '../comments/storage'
import { createService, LIMITS } from '../comments/service'
import { memoryMailer } from '../comments/mailer'
import { readConfig } from '../comments/config'
import { eachDriver, registered, setup } from './testkit'

const DAY = 24 * 3600_000

eachDriver((test, driver) => {
  test('a session lasts 400 days, the most a browser keeps a cookie', async () => {
    const t = await setup(driver)
    const r = await t.s.loginPassword((await registered(t)).me.email, 'cypress-of-kashmar', t.req)
    assert.equal(LIMITS.sessionTtl, 400 * DAY)
    assert.equal(r.expiresAt - t.now(), 400 * DAY)
    assert.equal(r.persistent, true)
  })

  test('a reader who stays away for a year (long past the old 180 days and the old one day) is still signed in', async () => {
    const t = await setup(driver)
    const { token } = await registered(t)
    t.tick(180 * DAY + 1)
    assert.ok(await t.s.sessionUser(token), 'past the old 180-day lifetime')
    t.tick(200 * DAY)
    assert.ok(await t.s.sessionUser(token), 'a year and more on, as long as it was used within 400 days')
  })

  test('use slides the expiry forward: weekly visits for three years never sign the reader out', async () => {
    const t = await setup(driver)
    const { token } = await registered(t)
    for (let week = 0; week < 156; week++) {
      t.tick(7 * DAY)
      assert.ok(await t.s.sessionUser(token), `week ${week}`)
    }
  })

  test('a used session is extended (and flags that the browser needs a fresh cookie), at most once an hour', async () => {
    const t = await setup(driver)
    const { token } = await registered(t)
    t.tick(10 * 60_000)
    const soon = (await t.s.sessionUser(token))!
    assert.equal(soon.sessionRenewed, false)
    t.tick(2 * 3600_000)
    const later = (await t.s.sessionUser(token))!
    assert.equal(later.sessionRenewed, true)
    assert.equal(later.sessionExpiresAt, t.now() + LIMITS.sessionTtl)
  })

  test('only an idle 400 days ends a session', async () => {
    const t = await setup(driver)
    const { token } = await registered(t)
    t.tick(400 * DAY + 1)
    assert.equal(await t.s.sessionUser(token), null)
  })

  test('an old short session ("remember me" was off) becomes a long one on its next use', async () => {
    const t = await setup(driver)
    const { me, token } = await registered(t)
    const { sha256 } = await import('../comments/crypto')
    await t.storage.sessions.create({
      idHash: sha256('legacy-token'), userId: me.id, authMethod: 'password', createdAt: t.now(), expiresAt: t.now() + DAY, lastSeenAt: t.now(),
      deviceId: null, userAgent: null, ipHash: null, persistent: false,
    })
    t.tick(3600_000)
    const u = (await t.s.sessionUser('legacy-token'))!
    assert.equal(u.sessionRenewed, true)
    assert.equal((await t.storage.sessions.findByIdHash(sha256('legacy-token')))!.persistent, true)
    t.tick(30 * DAY)
    assert.ok(await t.s.sessionUser('legacy-token'))
    assert.ok(await t.s.sessionUser(token))
  })

  test('signing out ends that session and only that one', async () => {
    const t = await setup(driver)
    const { me, token } = await registered(t)
    const other = await t.s.loginPassword(me.email, 'cypress-of-kashmar', t.req)
    await t.s.logout(token)
    assert.equal(await t.s.sessionUser(token), null)
    assert.ok(await t.s.sessionUser(other.token))
  })

  test('a password reset ends every old session and signs in anew; a password change keeps only the current one', async () => {
    const t = await setup(driver)
    const { me, token } = await registered(t)
    const second = await t.s.loginPassword(me.email, 'cypress-of-kashmar', t.req)
    await t.s.setPassword((await t.s.sessionUser(second.token))!, 'a-brand-new-passphrase-9', 'cypress-of-kashmar')
    assert.equal(await t.s.sessionUser(token), null, 'the other session ended with the change')
    assert.ok(await t.s.sessionUser(second.token), 'the one that changed it stays')
    await t.s.forgotPassword(me.email, t.req)
    const r = await t.s.resetPassword(t.lastLink(), 'yet-another-passphrase-77', t.req)
    assert.equal(await t.s.sessionUser(second.token), null, 'a reset ends every session')
    assert.ok(await t.s.sessionUser(r.token), 'and signs this browser in')
  })
})

nodeTest('sessions survive a restart of the server, with no AUTH_SECRET set (the secret lives in the database)', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ih-restart-'))
  const url = `file:${path.join(dir, 'c.db')}`
  const env = { NODE_ENV: 'production', VITE_SITE_URL: 'https://iiraan.test', MAIL_TRANSPORT: 'console' } // no AUTH_SECRET
  let clock = Date.UTC(2026, 11, 4, 12)
  const mailer = memoryMailer()
  const boot = async () => createService({ storage: await createStorage({ driver: 'sqlite', url }), mailer, config: readConfig(env), now: () => clock })
  const req = { ip: '203.0.113.9', userAgent: 'test' }

  const first = await boot()
  await first.register({ email: 'a@example.com', password: 'cypress-of-kashmar' }, req)
  const link = mailer.sent.at(-1)?.text.match(/token=([A-Za-z0-9_%-]+)/)?.[1]
  assert.ok(link, 'a verify link was mailed')
  const { token } = await first.verifyEmailLink(decodeURIComponent(link), req)

  clock += 3 * DAY // a deploy three days later: a new process, a new service, the same database file
  const second = await boot()
  assert.ok(await second.sessionUser(token), 'the session is still good after the restart')
  clock += 250 * DAY
  const third = await boot()
  assert.ok(await third.sessionUser(token), 'and after many restarts and months')
})
