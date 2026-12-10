/* The passport on the account: merge, clean, idempotence. Each case runs once per storage adapter. */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cleanStamps, PASSPORT } from './service'
import { eachDriver, registered, rejects, setup } from '../accounts/testkit'

eachDriver((it, driver) => {
  it('passport sync: the union of both sides comes back, oldest first; repeating it changes nothing', async () => {
    const t = await setup(driver)
    const { me } = await registered(t)
    const now = t.now()
    const first = await t.s.syncPassport(me, [{ id: 'dynasty:achaemenids', at: now - 5000 }, { id: 'figure:cyrus-ii', at: now - 4000 }])
    assert.deepEqual(first.stamps.map((s) => s.id), ['dynasty:achaemenids', 'figure:cyrus-ii'])
    // another device: one stamp in common (earned earlier there), one new
    const second = await t.s.syncPassport(me, [{ id: 'dynasty:achaemenids', at: now - 9000 }, { id: 'quiz', at: now - 1000 }])
    assert.deepEqual(second.stamps, [
      { id: 'dynasty:achaemenids', at: now - 9000 }, { id: 'figure:cyrus-ii', at: now - 4000 }, { id: 'quiz', at: now - 1000 },
    ])
    assert.deepEqual(await t.s.syncPassport(me, second.stamps), second, 'idempotent')
    assert.deepEqual(await t.s.syncPassport(me, []), second, 'an empty call just reads')
  })

  it('passport sync: only for a signed-in reader, and only with a list', async () => {
    const t = await setup(driver)
    await rejects(t.s.syncPassport(null, []), 'unauthorized')
    const { me } = await registered(t)
    await rejects(t.s.syncPassport(me, 'dynasty:elam'), 'invalid_input')
  })

  it('passport sync: two readers never see each other\'s stamps', async () => {
    const t = await setup(driver)
    const a = await registered(t, 'a@example.com')
    const b = await registered(t, 'b@example.com')
    await t.s.syncPassport(a.me, [{ id: 'dynasty:elam', at: t.now() }])
    assert.deepEqual((await t.s.syncPassport(b.me, [])).stamps, [])
  })
})

test('cleaning: unknown or malformed stamps are dropped, duplicates keep the earliest time, times are clamped', () => {
  const now = Date.UTC(2026, 11, 10)
  const got = cleanStamps([
    { id: 'dynasty:elam', at: now - 10 }, { id: 'dynasty:elam', at: now - 20 },
    { id: 'dynasty:atlantis', at: now }, { id: 'figure:nobody', at: now }, { id: '<img>', at: now }, null, 'quiz', 42,
    { id: 'today', at: now + 9e9 }, { id: 'birthday', at: 5 }, { id: 'quiz', at: 'soon' },
  ], now)
  assert.deepEqual(got, [
    { id: 'dynasty:elam', earnedAt: now - 20 }, { id: 'today', earnedAt: now }, { id: 'birthday', earnedAt: PASSPORT.epoch }, { id: 'quiz', earnedAt: now },
  ])
  assert.equal(cleanStamps(Array.from({ length: PASSPORT.batch + 100 }, () => ({ id: 'quiz', at: now })), now).length, 1)
})
