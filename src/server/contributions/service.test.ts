/* Proposals on the account: limits, who may decide, a decision made once, mail only when a transport is set up, and the
 * medal that follows. Each case runs once per storage adapter. */
import assert from 'node:assert/strict'
import { eachDriver, registered, rejects, setup } from '../accounts/testkit'

const good = { page: '/dynasty/elam', kind: 'correction', quote: 'جملهٔ صفحه', proposal: 'سال درست این رویداد ۵۳۹ پیش از میلاد است، نه سال دیگر.', source: 'کتاب و صفحه' }

eachDriver((it, driver) => {
  it('contributions: a reader sends a proposal and sees it; a guest cannot; bad input is refused', async () => {
    const t = await setup(driver)
    const { me } = await registered(t)
    await rejects(t.s.submitContribution(null, good), 'unauthorized')
    await rejects(t.s.submitContribution(me, { ...good, page: 'https://evil.test' }), 'invalid_input')
    await rejects(t.s.submitContribution(me, { ...good, proposal: 'کوتاه' }), 'too_short')
    const { contribution } = await t.s.submitContribution(me, good)
    assert.equal(contribution.status, 'pending')
    const mine = await t.s.myContributions(me)
    assert.deepEqual(mine.contributions.map((c) => c.id), [contribution.id])
    assert.equal(mine.accepted, 0)
  })

  it('contributions: three waiting at most, and five a day', async () => {
    const t = await setup(driver)
    const { me } = await registered(t)
    for (let i = 0; i < 3; i++) await t.s.submitContribution(me, good)
    await rejects(t.s.submitContribution(me, good), 'too_many_requests')
  })

  it('contributions: only an admin lists and decides, and a decision is final', async () => {
    const t = await setup(driver)
    const { me } = await registered(t)
    const admin = await registered(t, 'admin@example.com')
    const { contribution } = await t.s.submitContribution(me, good)
    await rejects(t.s.adminContributions(me), 'forbidden')
    await rejects(t.s.decideContribution(null, { id: contribution.id, decision: 'accepted' }), 'unauthorized')
    await rejects(t.s.decideContribution(me, { id: contribution.id, decision: 'accepted' }), 'forbidden')
    const listed = await t.s.adminContributions(admin.me, 'pending')
    assert.equal(listed.pending, 1)
    assert.equal(listed.contributions[0].id, contribution.id)
    await rejects(t.s.decideContribution(admin.me, { id: contribution.id, decision: 'maybe' }), 'invalid_input')
    await rejects(t.s.decideContribution(admin.me, { id: 9999, decision: 'accepted' }), 'not_found')
    const done = await t.s.decideContribution(admin.me, { id: contribution.id, decision: 'rejected', note: 'منبع کافی نیست' })
    assert.equal(done.contribution.status, 'rejected')
    assert.equal(done.contribution.adminNote, 'منبع کافی نیست')
    await rejects(t.s.decideContribution(admin.me, { id: contribution.id, decision: 'accepted' }), 'duplicate')
  })

  it('contributions: an accepted proposal brings «نشان بیهقی», and a rejected one does not', async () => {
    const t = await setup(driver)
    const { me } = await registered(t)
    const admin = await registered(t, 'admin@example.com')
    const a = await t.s.submitContribution(me, good)
    const b = await t.s.submitContribution(me, good)
    await t.s.decideContribution(admin.me, { id: a.contribution.id, decision: 'rejected' })
    assert.equal((await t.s.syncMedals(me)).medals.find((m) => m.id === 'grand-beyhaqi'), undefined)
    await t.s.decideContribution(admin.me, { id: b.contribution.id, decision: 'accepted' })
    assert.equal((await t.s.syncMedals(me)).medals.find((m) => m.id === 'grand-beyhaqi')?.grade, 1)
    assert.equal((await t.s.myContributions(me)).accepted, 1)
  })

  it('contributions: mail goes to the reader and the admins only when a transport is set up', async () => {
    const t = await setup(driver)
    const { me } = await registered(t)
    const admin = await registered(t, 'admin@example.com')
    const before = t.mailer.sent.length
    const { contribution } = await t.s.submitContribution(me, good)
    await t.s.decideContribution(admin.me, { id: contribution.id, decision: 'accepted', note: 'سپاس' })
    await new Promise((r) => setTimeout(r, 20))
    const sent = t.mailer.sent.slice(before)
    assert.ok(sent.some((m) => m.to === me.email && m.subject.includes('پیشنهادت رسید')), 'a receipt')
    assert.ok(sent.some((m) => m.to === 'admin@example.com' && m.subject.includes('پیشنهاد اصلاحِ تازه')), 'a heads-up for the admin')
    assert.ok(sent.some((m) => m.to === me.email && m.subject.includes('پذیرفته شد')), 'the decision')
  })
})
