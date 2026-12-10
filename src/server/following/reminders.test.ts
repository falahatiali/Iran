/* «یادآوری سالگردها»: switching it on and off from /following, and what the sender finds for one account on one day.
 * Each service case runs once per storage adapter. */
import assert from 'node:assert/strict'
import { test as plain } from 'node:test'
import { eachDriver, registered, rejects, setup } from '../accounts/testkit'
import { anniversaryIndex } from './anniversaries'
import { anniversariesOn, followedAnniversaries } from './reminders'

const ON = { RETENTION_NOTIFICATIONS: 'on' }
const MASHRUTEH_DAY = { y: 2026, m: 8, d: 5 }

eachDriver((test, driver) => {
  test('off on this server: not offered, and switching on is not_found', async () => {
    const t = await setup(driver)
    const { me } = await registered(t)
    assert.deepEqual(await t.s.anniversaryReminder(null), { available: false, signedIn: false, on: false })
    assert.deepEqual(await t.s.anniversaryReminder(me), { available: false, signedIn: true, on: false })
    await rejects(t.s.setAnniversaryReminder(me, true), 'not_found')
  })

  test('signed out: offered, never an error to read, and nothing can be switched on', async () => {
    const t = await setup(driver, ON)
    assert.deepEqual(await t.s.anniversaryReminder(null), { available: true, signedIn: false, on: false })
    await rejects(t.s.setAnniversaryReminder(null, true), 'unauthorized')
  })

  test('on and off for the account address, without a confirm mail; only a boolean switches it', async () => {
    const t = await setup(driver, ON)
    const { me } = await registered(t)
    const mails = t.mailer.sent.length
    assert.deepEqual(await t.s.setAnniversaryReminder(me, true), { available: true, signedIn: true, on: true })
    assert.equal(t.mailer.sent.length, mails, 'no confirm mail: the address is the verified account address')
    assert.ok(await t.storage.retention.find('anniversary', 'email', 'reader@example.com'))
    assert.deepEqual(await t.s.anniversaryReminder(me), { available: true, signedIn: true, on: true })
    await rejects(t.s.setAnniversaryReminder(me, 'yes'), 'invalid_input')
    assert.deepEqual(await t.s.setAnniversaryReminder(me, false), { available: true, signedIn: true, on: false })
    assert.equal(await t.storage.retention.find('anniversary', 'email', 'reader@example.com'), null)
  })

  test('an anniversary subscription cannot be made through the public opt-in', async () => {
    const t = await setup(driver, ON)
    await rejects(t.s.requestReminder({ kind: 'anniversary', email: 'a@b.test' }, t.req), 'invalid_input')
  })

  test("the sender's lookup: the account's followed anniversaries today, [] on a day with none, null once the account is gone", async () => {
    const t = await setup(driver, ON)
    const { me } = await registered(t)
    await t.s.setEntryFollow(me, 'event:mashruteh', true)
    const lookup = followedAnniversaries(t.storage, anniversaryIndex())
    const today = await lookup('reader@example.com', MASHRUTEH_DAY)
    assert.ok(today && today.length > 0)
    assert.ok(today.every((a) => a.m === 8 && a.d === 5))
    assert.deepEqual(await lookup('reader@example.com', { y: 2026, m: 8, d: 6 }), [])
    assert.equal(await lookup('nobody@example.com', MASHRUTEH_DAY), null)
  })
})

plain('anniversariesOn: only the day asked for, each once, oldest first', () => {
  const index = anniversaryIndex()
  const all = anniversariesOn(['event:mashruteh', 'event:mashruteh'], { m: 8, d: 5 }, index)
  assert.ok(all.length > 0)
  assert.equal(new Set(all.map((a) => a.id)).size, all.length)
  assert.deepEqual(all.map((a) => a.y), [...all.map((a) => a.y)].sort((a, b) => a - b))
  assert.deepEqual(anniversariesOn([], { m: 8, d: 5 }, index), [])
})
