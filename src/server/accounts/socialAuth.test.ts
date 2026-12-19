/* Social auth (Telegram Login Widget & GitHub OAuth): sign-in, merge by email, link, unlink, and lockout guard. */
import assert from 'node:assert/strict'
import { eachDriver, registered, rejects, setup } from './testkit'

const TG_USER = {
  id: 5512345,
  firstName: 'Kourosh',
  lastName: 'Kabir',
  username: 'kourosh_tg',
  photoUrl: 'https://t.me/i/userpic/320/k.jpg',
  authDate: 1_750_000_000,
}

const GH_USER = {
  id: '889900',
  username: 'cyrus_dev',
  name: 'Cyrus Developer',
  email: 'cyrus@example.com',
  avatarUrl: 'https://avatars.githubusercontent.com/u/889900',
}

eachDriver((test, driver) => {
  test('Telegram signs up a new reader, reuses the same account on repeat login, and blocks unlink if last method', async () => {
    const t = await setup(driver)
    const first = await t.s.loginWithTelegram(TG_USER, t.req)
    const me = await t.s.sessionUser(first.token)
    assert.equal(me?.displayName, 'Kourosh Kabir')
    assert.equal(me?.authMethod, 'telegram')

    const linked = await t.s.listSocialAccounts(me)
    assert.equal(linked.accounts.length, 1)
    assert.equal(linked.accounts[0].provider, 'telegram')
    assert.equal(linked.accounts[0].username, 'kourosh_tg')

    // Repeat login with updated username reuses the same user id
    const again = await t.s.loginWithTelegram({ ...TG_USER, username: 'kourosh_new' }, t.req)
    const meAgain = await t.s.sessionUser(again.token)
    assert.equal(meAgain?.id, me?.id)
    assert.equal((await t.s.listSocialAccounts(meAgain)).accounts[0].username, 'kourosh_new')

    // Cannot unlink Telegram when it is the only way in: no email, and a password alone signs nobody in
    await rejects(t.s.unlinkSocialAccount(meAgain, 'telegram'), 'cannot_unlink_last')
    await t.s.setPassword(meAgain!, 'StrongPass123!', undefined)
    await rejects(t.s.unlinkSocialAccount(await t.s.sessionUser(again.token), 'telegram'), 'cannot_unlink_last')

    // Once a real email is confirmed, unlinking succeeds
    await t.s.requestEmailChange(await t.s.sessionUser(again.token), 'kourosh@example.com', 'StrongPass123!', t.req)
    await t.s.confirmEmailChange(t.lastLink())
    const refreshed = await t.s.sessionUser(again.token)
    await t.s.unlinkSocialAccount(refreshed, 'telegram')
    assert.equal((await t.s.listSocialAccounts(refreshed)).accounts.length, 0)
  })

  test('Telegram linking attaches to an existing email account and refuses stealing from another user', async () => {
    const t = await setup(driver)
    const r1 = await registered(t, 'one@example.com')
    const u1 = await t.s.sessionUser(r1.token)
    const r2 = await registered(t, 'two@example.com')
    const u2 = await t.s.sessionUser(r2.token)

    await t.s.linkTelegram(u1, TG_USER)
    await rejects(t.s.linkTelegram(u2, TG_USER), 'already_linked')

    // Signing in via Telegram now signs into u1
    const tgSession = await t.s.loginWithTelegram(TG_USER, t.req)
    const me = await t.s.sessionUser(tgSession.token)
    assert.equal(me?.id, u1?.id)
  })

  test('GitHub merges with existing email account, blocks banned users, and supports link/unlink', async () => {
    const t = await setup(driver)
    const existing = await registered(t, 'cyrus@example.com')
    const before = await t.s.sessionUser(existing.token)

    const r = await t.s.loginWithGitHub(GH_USER, t.req)
    const me = await t.s.sessionUser(r.token)
    assert.equal(me?.id, before?.id)
    assert.equal(me?.authMethod, 'github')
    assert.equal((await t.s.listSocialAccounts(me)).accounts[0].provider, 'github')

    // Another user cannot link the same GitHub id
    const other = await registered(t, 'other@example.com')
    const uOther = await t.s.sessionUser(other.token)
    await rejects(t.s.linkGitHub(uOther, GH_USER), 'already_linked')

    // Unlink works because user has a real email
    await t.s.unlinkSocialAccount(me, 'github')
    assert.equal((await t.s.listSocialAccounts(me)).accounts.length, 0)

    // Blocked user is refused
    await t.storage.users.setBlocked(before!.id, true)
    await rejects(t.s.loginWithGitHub(GH_USER, t.req), 'blocked')
  })
})
