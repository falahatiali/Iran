/* Sign in with Google: one person, one account. A verified Google email signs in the account that already has
 * that email (made by password or code), or makes a new one; a blocked reader stays out. */
import assert from 'node:assert/strict'
import { eachDriver, registered, rejects, setup } from './testkit'

eachDriver((test, driver) => {
  test('a new reader is signed up and signed in, and gets Google\'s name', async () => {
    const t = await setup(driver)
    const r = await t.s.loginWithGoogle('New.Reader@Example.com', 'Dariush Kabir', t.req)
    const me = await t.s.sessionUser(r.token)
    assert.equal(me?.email, 'new.reader@example.com')
    assert.equal(me?.displayName, 'Dariush Kabir')
    assert.equal(me?.authMethod, 'google')
  })

  test('an existing password account with that email is the same account, and keeps its name', async () => {
    const t = await setup(driver)
    const first = await registered(t, 'reader@example.com')
    const before = await t.s.sessionUser(first.token)
    const r = await t.s.loginWithGoogle('reader@example.com', 'Someone Else', t.req)
    const me = await t.s.sessionUser(r.token)
    assert.equal(me?.id, before?.id)
    assert.equal(me?.displayName, before?.displayName)
    assert.equal(me?.hasPassword, true)
  })

  test('a blocked reader cannot get in this way either', async () => {
    const t = await setup(driver)
    const first = await registered(t, 'reader@example.com')
    const u = await t.s.sessionUser(first.token)
    await t.storage.users.setBlocked(u!.id, true)
    await rejects(t.s.loginWithGoogle('reader@example.com', null, t.req), 'blocked')
  })

  test('a malformed email is refused', async () => {
    const t = await setup(driver)
    await rejects(t.s.loginWithGoogle('not-an-email', null, t.req), 'invalid_email')
  })
})
