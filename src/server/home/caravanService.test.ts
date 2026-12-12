/* The caravan's journey on the account: merge without loss, cleaning, idempotence. Each case runs once per storage adapter. */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { EMPTY_CARAVAN, type CaravanState } from '../../lib/home/caravan'
import { eachDriver, registered, rejects, setup } from '../accounts/testkit'
import { CARAVAN_SYNC, cleanCaravan } from './caravanService'

const phone: CaravanState = { ...EMPTY_CARAVAN, path: 'kings', pathAt: 100, startedOn: '2026-01-03', firstStop: { answeredOn: '2026-01-03', correct: false },
  fire: { v: 1, days: ['2026-01-03', '2026-01-05'] }, opened: ['/king/darius-i'], camp: 2 }
const laptop: CaravanState = { ...EMPTY_CARAVAN, path: 'roots', pathAt: 200, startedOn: '2026-01-01', firstStop: { answeredOn: '2026-01-01', correct: true },
  fire: { v: 1, days: ['2026-01-01', '2026-01-05'] }, opened: ['/province/fars'], camp: 1 }

eachDriver((it, driver) => {
  it('caravan sync: the journey of both devices comes back merged; repeating it changes nothing', async () => {
    const t = await setup(driver)
    const { me } = await registered(t)
    assert.deepEqual((await t.s.syncCaravan(me, phone)).state.fire.days, ['2026-01-03', '2026-01-05'])
    const both = (await t.s.syncCaravan(me, laptop)).state
    assert.deepEqual(both.fire.days, ['2026-01-01', '2026-01-03', '2026-01-05'])
    assert.equal(both.path, 'roots', 'the path chosen later')
    assert.equal(both.camp, 1)
    assert.equal(both.startedOn, '2026-01-01')
    assert.deepEqual([...both.opened].sort(), ['/king/darius-i', '/province/fars'])
    assert.deepEqual((await t.s.syncCaravan(me, both)).state, both, 'idempotent')
    assert.deepEqual((await t.s.syncCaravan(me, EMPTY_CARAVAN)).state, both, 'a new device with nothing takes the account\'s journey')
    // the first device comes back with its old copy: it gets the merged journey, and the later path stands
    assert.deepEqual((await t.s.syncCaravan(me, phone)).state, both)
  })

  it('caravan sync: only for a signed-in reader, only with a journey, and an empty one leaves no row', async () => {
    const t = await setup(driver)
    await rejects(t.s.syncCaravan(null, EMPTY_CARAVAN), 'unauthorized')
    const { me } = await registered(t)
    await rejects(t.s.syncCaravan(me, 'kings'), 'invalid_input')
    await rejects(t.s.syncCaravan(me, [phone]), 'invalid_input')
    await rejects(t.s.syncCaravan(me, { ...phone, opened: Array.from({ length: 3000 }, (_, i) => `/king/${i}-${'x'.repeat(20)}`) }), 'invalid_input')
    assert.deepEqual((await t.s.syncCaravan(me, EMPTY_CARAVAN)).state, EMPTY_CARAVAN)
    assert.equal(await t.storage.caravan.get(me.id), null)
  })

  it('caravan sync: two readers never see each other\'s journey, and it goes with the account', async () => {
    const t = await setup(driver)
    const a = await registered(t, 'a@example.com')
    const b = await registered(t, 'b@example.com')
    await t.s.syncCaravan(a.me, phone)
    assert.deepEqual((await t.s.syncCaravan(b.me, EMPTY_CARAVAN)).state, EMPTY_CARAVAN)
    assert.notEqual(await t.storage.caravan.get(a.me.id), null)
    await t.storage.users.delete(a.me.id)
    assert.equal(await t.storage.caravan.get(a.me.id), null)
  })
})

test('cleaning: an unknown path, malformed days and days after tomorrow are dropped; a time in the future is pulled back', () => {
  const now = Date.UTC(2026, 11, 10, 12)
  const c = cleanCaravan({ path: 'pirates', pathAt: 5, startedOn: '2031-01-01', firstStop: { answeredOn: '2026-12-09', correct: 1 },
    fire: { days: ['2026-12-09', '2026-12-11', '2026-12-12', '2099-01-01', 'yesterday', 7], dimmedOn: '2099-01-01' }, lastVisit: '2026-12-08', opened: ['/x', 'javascript:1'], camp: 2.9 }, now)
  assert.equal(c.path, null)
  assert.equal(c.pathAt, 0)
  assert.equal(c.startedOn, null)
  assert.deepEqual(c.firstStop, { answeredOn: '2026-12-09', correct: true })
  assert.deepEqual(c.fire, { v: 1, days: ['2026-12-09', '2026-12-11'] }, 'tomorrow (a reader east of UTC) is kept, later days are not')
  assert.equal(c.lastVisit, '2026-12-08')
  assert.deepEqual(c.opened, ['/x'])
  assert.equal(c.camp, 2)
  assert.equal(cleanCaravan({ path: 'kings', pathAt: now + 9e9 }, now).pathAt, now)
  assert.ok(CARAVAN_SYNC.maxChars > JSON.stringify({ ...EMPTY_CARAVAN, fire: { v: 1, days: Array(400).fill('2026-12-10') }, opened: Array(100).fill('/king/khosrow-ii-parviz') }).length)
})
