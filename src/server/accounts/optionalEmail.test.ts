/* A Telegram sign-in brings no email. The account works fully without one, the storage placeholder never
 * leaves the server or receives mail, and the reader can add a real email later through the usual link. */
import assert from 'node:assert/strict'
import { isPlaceholderEmail, realEmail } from '../../lib/accountEmail'
import { normalizeEmail } from '../comments/sanitize'
import { test } from 'node:test'
import { eachDriver, rejects, setup } from './testkit'

const TG = { id: 353194675, firstName: 'Ali', lastName: '', username: 'ali_tg', photoUrl: '', authDate: 1_750_000_000 }
const PLACEHOLDER = 'tg.353194675@telegram.iiraan.local'

eachDriver((it, driver) => {
  it('a Telegram sign-up has no email anywhere the reader or the panel can see, though the row keeps its placeholder', async () => {
    const t = await setup(driver)
    const { token } = await t.s.loginWithTelegram(TG, t.req)
    const me = (await t.s.sessionUser(token))!
    assert.equal(me.email, null)
    assert.equal((await t.storage.users.findById(me.id))!.email, PLACEHOLDER, 'storage keeps its unique key (existing live rows look the same)')
    assert.equal((await t.s.settings(me)).email, null)
    assert.ok(!JSON.stringify(await t.s.settings(me)).includes('iiraan.local'))
    assert.equal(t.mailer.sent.length, 0)
  })

  it('with no email, sessions renew and password and sign-out work and Telegram signs back in', async () => {
    const t = await setup(driver)
    const { token } = await t.s.loginWithTelegram(TG, t.req)
    t.tick(3 * 60 * 60 * 1000)
    const me = (await t.s.sessionUser(token))!
    assert.equal(me.sessionRenewed, true)
    assert.equal(me.email, null)
    await t.s.setPassword(me, 'StrongPass123!', undefined)
    await t.s.setPassword((await t.s.sessionUser(token))!, 'StrongerPass456!', 'StrongPass123!')
    assert.equal(t.mailer.sent.length, 0, 'no notice to a placeholder')
    await t.s.logout(token)
    assert.equal(await t.s.sessionUser(token), null)
    const again = await t.s.loginWithTelegram(TG, t.req)
    assert.equal((await t.s.sessionUser(again.token))!.id, me.id)
  })

  it('adding a first email goes through the confirm link and mails only the new address', async () => {
    const t = await setup(driver)
    const { token } = await t.s.loginWithTelegram(TG, t.req)
    const me = (await t.s.sessionUser(token))!
    const r = await t.s.requestEmailChange(me, 'Ali@Example.com', undefined, t.req)
    assert.equal(r.email, 'ali@example.com')
    assert.deepEqual(t.mailer.sent.map((m) => m.to), ['ali@example.com'])
    assert.equal((await t.s.sessionUser(token))!.email, null, 'nothing changes before the link is opened')
    assert.equal((await t.s.confirmEmailChange(t.lastLink())).email, 'ali@example.com')
    assert.ok(t.mailer.sent.every((m) => !isPlaceholderEmail(m.to)))
    const after = (await t.s.sessionUser(token))!
    assert.equal(after.email, 'ali@example.com')
    const again = await t.s.loginWithTelegram(TG, t.req)
    assert.equal((await t.s.sessionUser(again.token))!.id, me.id, 'Telegram still signs into the same account')
  })

  it('a placeholder is never accepted as input: no sign-in code and no email change to it', async () => {
    const t = await setup(driver)
    await t.s.loginWithTelegram(TG, t.req)
    await rejects(t.s.requestCode(PLACEHOLDER, t.req), 'invalid_email')
    const other = await t.s.loginWithTelegram({ ...TG, id: 7 }, t.req)
    await rejects(t.s.requestEmailChange(await t.s.sessionUser(other.token), PLACEHOLDER, undefined, t.req), 'invalid_email')
    assert.equal(t.mailer.sent.length, 0)
  })

  it('the last provider of an account with no email cannot be unlinked', async () => {
    const t = await setup(driver)
    const { token } = await t.s.loginWithTelegram(TG, t.req)
    await rejects(t.s.unlinkSocialAccount(await t.s.sessionUser(token), 'telegram'), 'cannot_unlink_last')
    assert.equal((await t.s.listSocialAccounts(await t.s.sessionUser(token))).accounts.length, 1)
  })
})

test('a placeholder is no address: realEmail hides it and normalizeEmail refuses it', () => {
  assert.equal(realEmail(PLACEHOLDER), null)
  assert.equal(realEmail('a@example.com'), 'a@example.com')
  assert.equal(normalizeEmail(PLACEHOLDER), null)
  assert.equal(normalizeEmail('x@github.iiraan.local'), null)
})
