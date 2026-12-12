/* Medals on the account: worked out from the passport, kept at their highest grade, shown once, private to the reader.
 * Each case runs once per storage adapter. */
import assert from 'node:assert/strict'
import { eachDriver, registered, rejects, setup } from '../accounts/testkit'
import { medalShelves } from './shelves'

const stamp = (id: string, at: number) => ({ id, at })

eachDriver((it, driver) => {
  it('medals: nothing read, no medals; a dynasty page read is a bronze, and the call can be repeated', async () => {
    const t = await setup(driver)
    const { me } = await registered(t)
    assert.deepEqual((await t.s.syncMedals(me)).medals, [])
    await t.s.syncPassport(me, [stamp('dynasty:elam', t.now() - 1000)])
    const first = await t.s.syncMedals(me)
    assert.deepEqual(first.medals, [{ id: 'elam', grade: 1, at: t.now(), seen: false }])
    t.tick(5000)
    assert.deepEqual(await t.s.syncMedals(me), first, 'a second call changes nothing, not even the time')
  })

  it('medals: reading more raises the grade, which is then unseen again; it never goes down', async () => {
    const t = await setup(driver)
    const { me } = await registered(t)
    const ach = medalShelves().find((s) => s.dynasty === 'achaemenids')!
    await t.s.syncPassport(me, [stamp('dynasty:achaemenids', t.now() - 9000)])
    await t.s.syncMedals(me)
    await t.s.markMedalsSeen(me, ['achaemenids'])
    assert.equal((await t.s.syncMedals(me)).medals[0].seen, true)
    t.tick(1000)
    await t.s.syncPassport(me, ach.rulers.slice(0, 6).map((r, i) => stamp(`figure:${r}`, t.now() - 5000 + i)))
    const raised = (await t.s.syncMedals(me)).medals.find((m) => m.id === 'achaemenids')!
    assert.deepEqual([raised.grade, raised.seen, raised.at], [2, false, t.now()])
    assert.equal((await t.s.syncMedals(me)).medals.find((m) => m.id === 'achaemenids')!.grade, 2)
  })

  it('medals: marking seen ignores unknown ids and bad input, and needs an account', async () => {
    const t = await setup(driver)
    await rejects(t.s.syncMedals(null), 'unauthorized')
    await rejects(t.s.markMedalsSeen(null, []), 'unauthorized')
    const { me } = await registered(t)
    await rejects(t.s.markMedalsSeen(me, 'elam'), 'invalid_input')
    await t.s.syncPassport(me, [stamp('dynasty:medes', t.now())])
    await t.s.syncMedals(me)
    const r = await t.s.markMedalsSeen(me, ['nope', 7, 'medes', 'medes', { x: 1 }])
    assert.deepEqual(r.medals.map((m) => [m.id, m.seen]), [['medes', true]])
  })

  it('medals: two readers keep their own; the grand medal of Ferdowsi comes with every dynasty read', async () => {
    const t = await setup(driver)
    const a = await registered(t, 'a@example.com')
    const b = await registered(t, 'b@example.com')
    const all = medalShelves().map((s) => stamp(`dynasty:${s.dynasty}`, t.now() - 1000))
    await t.s.syncPassport(a.me, all)
    const ma = (await t.s.syncMedals(a.me)).medals
    assert.equal(ma.length, all.length + 1)
    assert.equal(ma.find((m) => m.id === 'grand-ferdowsi')?.grade, 3)
    assert.equal(ma.find((m) => m.id === 'grand-cyrus'), undefined)
    assert.deepEqual((await t.s.syncMedals(b.me)).medals, [])
  })
})
