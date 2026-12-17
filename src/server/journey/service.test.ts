/* «مسیر خواننده»: what is logged, what is not, and what the reader and the admin are told. Once per storage adapter. */
import assert from 'node:assert/strict'
import { test as plain } from 'node:test'
import { eachDriver, registered, rejects, setup, type T } from '../accounts/testkit'
import { journeyPath, streakOf, tehranDay } from './service'
import { nextStep, optedOut, skipPath, VISIT_IDLE } from '../../lib/journeyClient'

const MIN = 60_000
const V1 = 'aaaaaaaaaaaaaaaaaaaaaaaa', V2 = 'bbbbbbbbbbbbbbbbbbbbbbbb', V3 = 'cccccccccccccccccccccccc'

/** one visit: the pages in order, each read for `ms`, the last one left too */
async function walk(t: T, who: Parameters<T['s']['logView']>[0], v: string, pages: string[], ms = 20_000) {
  for (let n = 0; n < pages.length; n++) {
    await t.s.logView(who, { v, n, p: pages[n], r: n ? pages[n - 1] : undefined, d: 'mobile', h: n ? undefined : 'www.google.com', e: n ? { n: n - 1, ms, sc: 80, t: `عنوان ${pages[n - 1]}` } : undefined }, t.req)
    t.tick(ms)
  }
  await t.s.logLeave(who, { v, n: pages.length - 1, ms, sc: 40, p: pages.at(-1), t: `عنوان ${pages.at(-1)}` }, t.req)
}

plain('journeyPath: the path alone, never a query, the admin or the account pages', () => {
  assert.equal(journeyPath('/king/cyrus-ii?utm=x#top'), '/king/cyrus-ii')
  assert.equal(journeyPath('/king/cyrus-ii/'), '/king/cyrus-ii')
  assert.equal(journeyPath('/'), '/')
  assert.equal(journeyPath('/library/%D8%AD%D8%A7%D9%81%D8%B8'), '/library/حافظ')
  for (const bad of ['/admin', '/admin/users', '/account/login', '/me', 'king', '//evil.example', '/a b', '/<script>', '/_serverFn/x', 5, null, `/${'a'.repeat(300)}`]) assert.equal(journeyPath(bad), null, String(bad))
})

plain('the browser: opt-outs, skipped pages, and when a visit is a new one', () => {
  assert.equal(optedOut({ doNotTrack: '1' }, null), true)
  assert.equal(optedOut({ globalPrivacyControl: true }, null), true)
  assert.equal(optedOut({}, JSON.stringify({ choice: 'denied', date: '2026-01-01' })), true)
  assert.equal(optedOut({}, JSON.stringify({ choice: 'granted', date: '2026-01-01' })), false)
  assert.equal(optedOut({}, null), false)
  assert.equal(skipPath('/admin/pages'), true); assert.equal(skipPath('/account/login'), true); assert.equal(skipPath('/king/x'), false)
  const a = nextStep(null, 1000, () => V1)
  assert.deepEqual([a.seq, a.prev, a.visit.id], [0, null, V1])
  const b = nextStep({ ...a.visit, prev: '/' }, 2000, () => V2)
  assert.deepEqual([b.seq, b.prev, b.visit.id], [1, '/', V1])
  const c = nextStep({ ...b.visit, prev: '/x' }, 2000 + VISIT_IDLE + 1, () => V2)
  assert.deepEqual([c.seq, c.prev, c.visit.id], [0, null, V2], 'a long quiet begins a new visit')
})

plain('streak and the Tehran day', () => {
  assert.equal(tehranDay(Date.UTC(2026, 11, 4, 21)), '2026-12-05', 'half past midnight in Tehran')
  assert.equal(streakOf(['2026-12-02', '2026-12-03', '2026-12-04'], '2026-12-04'), 3)
  assert.equal(streakOf(['2026-12-02', '2026-12-03'], '2026-12-04'), 2, 'yesterday still holds it')
  assert.equal(streakOf(['2026-12-01'], '2026-12-04'), 0)
})

eachDriver((test, driver) => {
test('a visit is logged page by page: time, scroll, entry, next page and exit', async () => {
  const t = await setup(driver)
  const admin = (await registered(t, 'admin@example.com', 'admin-long-pass')).me
  await walk(t, null, V1, ['/', '/king/cyrus-ii', '/dynasty/achaemenid'])
  await walk(t, null, V2, ['/king/cyrus-ii'])
  t.tick(40 * MIN)
  const o = (await t.s.adminOverview(admin, { days: 7 }))
  assert.equal(o.now.views, 4); assert.equal(o.now.visits, 2); assert.equal(o.now.bounces, 1); assert.equal(o.now.readers, 0)
  assert.equal(o.now.ms, 80_000)
  const cyrus = o.top.find((p) => p.path === '/king/cyrus-ii')!
  assert.deepEqual([cyrus.views, cyrus.visits, cyrus.entries, cyrus.exits, cyrus.exitRate], [2, 2, 1, 1, 50])
  assert.equal(cyrus.title, 'عنوان /king/cyrus-ii', 'the name the page showed')
  assert.ok(o.flows.some((f) => f.from === '/' && f.to === '/king/cyrus-ii' && f.count === 1))
  assert.deepEqual(o.devices.map((d) => [d.label, d.count]), [['گوشی', 2]], 'counted once per visit')
  assert.deepEqual(o.sources.map((d) => [d.label, d.count]), [['google.com', 2]])
  assert.equal(o.recent.length, 2)
  assert.equal(o.recent.find((v) => v.id === V1)!.pages, 3)

  const page = await t.s.adminPage(admin, { path: '/king/cyrus-ii', days: 7 })
  assert.equal(page.page!.views, 2)
  assert.deepEqual(page.from.map((x) => [x.path, x.count]).sort(), [['/', 1], [null, 1]].sort())
  assert.deepEqual(page.to.map((x) => [x.path, x.count]).sort(), [['/dynasty/achaemenid', 1], [null, 1]].sort())

  const pages = await t.s.adminPages(admin, { days: 7, sort: 'exitRate' })
  assert.equal(pages.total, 3)
  assert.equal((await t.s.adminPages(admin, { days: 7, search: 'cyrus' })).items.length, 1)

  const visit = await t.s.adminVisit(admin, { id: V1 })
  assert.deepEqual(visit.steps.map((s) => s.path), ['/', '/king/cyrus-ii', '/dynasty/achaemenid'])
  assert.deepEqual(visit.steps.map((s) => s.ms), [20_000, 20_000, 20_000])
  assert.equal(visit.steps[2].scroll, 40); assert.equal(visit.steps[0].first, true); assert.equal(visit.steps[2].last, true)
  assert.equal((await t.s.adminVisits(admin, { who: 'readers' })).items.length, 0)
  assert.equal((await t.s.adminVisits(admin, { who: 'guests' })).items.length, 2)
})

test('what is never kept: bad pings, the same page twice, a reader who turned the path off', async () => {
  const t = await setup(driver)
  const admin = (await registered(t, 'admin@example.com', 'admin-long-pass')).me
  const { me, token } = await registered(t)
  for (const bad of [{ v: 'short', n: 0, p: '/' }, { v: V1, n: -1, p: '/' }, { v: V1, n: 4000, p: '/' }, { v: V1, n: 0, p: '/admin/users' }, { v: V1, n: 0, p: 'x' }, null, 'x']) {
    assert.deepEqual(await t.s.logView(null, bad, t.req), { kept: false })
  }
  await t.s.logView(me, { v: V1, n: 0, p: '/king/cyrus-ii' }, t.req)
  await t.s.logView(me, { v: V1, n: 0, p: '/king/cyrus-ii' }, t.req)
  await t.s.logLeave(me, { v: V1, n: 0, ms: 99 * 3600_000, sc: 500 }, t.req)
  await t.s.logLeave(me, { v: V1, n: 0, ms: 5, sc: 1 }, t.req)
  const mine = await t.s.myJourney(me)
  assert.equal(mine.totals.views, 1, 'a repeat of the same step is one row')
  assert.equal(mine.totals.ms, 30 * MIN, 'time is capped, and a later smaller number does not shrink it')
  assert.equal(mine.top[0].scroll, 100)
  await t.s.updateProfile(me, { journeyOff: true })
  const off = (await t.s.sessionUser(token))!
  assert.deepEqual(await t.s.logView(off, { v: V2, n: 0, p: '/dynasty/achaemenid' }, t.req), { kept: false })
  assert.equal((await t.s.myJourney(off)).on, false)
  assert.equal((await t.s.myJourney(off)).totals.views, 1)
  await t.s.clearMyJourney(off)
  assert.equal((await t.s.myJourney(off)).totals.views, 0)
  assert.equal((await t.s.adminOverview(admin, {})).now.views, 0)
  await rejects(t.s.myJourney(null), 'unauthorized')
  await rejects(t.s.adminOverview(me, {}), 'forbidden')
  await rejects(t.s.adminReader(me, { id: 1 }), 'forbidden')
  await rejects(t.s.adminVisits(null, {}), 'unauthorized')
})

test('the reader’s own road: totals, days, devotion, the next step, and the admin’s view of it', async () => {
  const t = await setup(driver)
  const admin = (await registered(t, 'admin@example.com', 'admin-long-pass')).me
  const { me } = await registered(t)
  // other readers went from Cyrus to Cambyses
  await walk(t, null, V1, ['/king/cyrus-ii', '/king/cambyses-ii'])
  await walk(t, null, V2, ['/king/cyrus-ii', '/king/cambyses-ii'])
  // this reader comes back to Cyrus on three different days; the first visit begins before signing in
  await t.s.logView(null, { v: V3, n: 0, p: '/' }, t.req)
  await t.s.logView(me, { v: V3, n: 1, p: '/king/cyrus-ii', r: '/', e: { n: 0, ms: 4000, sc: 30 } }, t.req)
  for (const [i, v] of ['dddddddddddddddddddddddd', 'eeeeeeeeeeeeeeeeeeeeeeee'].entries()) {
    t.tick(24 * 3600_000)
    await walk(t, me, v, ['/king/cyrus-ii'], 60_000 * (i + 1))
  }
  const j = await t.s.myJourney(me)
  assert.equal(j.on, true)
  assert.equal(j.totals.views, 4, 'the page opened before signing in joined the account')
  assert.equal(j.totals.visits, 3); assert.equal(j.totals.days, 3); assert.equal(j.streak, 3)
  assert.equal(j.top[0].path, '/king/cyrus-ii'); assert.equal(j.top[0].views, 3); assert.equal(j.top[0].days, 3)
  assert.deepEqual(j.devoted.map((p) => p.path), ['/king/cyrus-ii'])
  assert.deepEqual(j.next.map((n) => n.path), ['/king/cambyses-ii'], 'where others went next, and this reader has not been')
  assert.equal(j.standing.lines.find((l) => l.key === 'days')!.count, 3)
  assert.equal(j.standing.points, 6)
  assert.equal(j.days.length, 3)
  const steps = await t.s.myJourneySteps(me, {})
  assert.equal(steps.steps.length, 4); assert.equal(steps.next, null)
  assert.equal(steps.steps[0].path, '/king/cyrus-ii', 'newest first')

  const r = await t.s.adminReader(admin, { id: me.id })
  assert.equal(r.user.email, 'reader@example.com'); assert.equal(r.totals.views, 4)
  const figures = r.coverage.find((c) => c.id === 'figures')!
  assert.equal(figures.seen, 1); assert.ok(figures.total > 1)
  assert.ok(!figures.missing.some((m) => m.path === '/king/cyrus-ii'))
  assert.equal(r.visits.length, 3)
  assert.equal((await t.s.adminReaderSteps(admin, { id: me.id })).steps.length, 4)
  const o = await t.s.adminOverview(admin, { days: 7 })
  assert.equal(o.now.readers, 1); assert.equal(o.active[0].id, me.id)
  assert.equal(o.people.total, 2)
  await rejects(t.s.adminReader(admin, { id: 999 }), 'not_found')

  // the account goes, and its road with it
  await t.storage.users.delete(me.id)
  assert.equal((await t.s.adminOverview(admin, { days: 7 })).now.views, 4, 'the guests’ pages stay')
})

test('old rows are forgotten by housekeeping', async () => {
  const t = await setup(driver)
  const admin = (await registered(t, 'admin@example.com', 'admin-long-pass')).me
  await walk(t, null, V1, ['/'])
  t.tick(401 * 24 * 3600_000)
  await walk(t, null, V2, ['/king/cyrus-ii'])
  await t.s.housekeeping()
  assert.equal((await t.s.adminVisit(admin, { id: V1 })).visit, null)
  assert.ok((await t.s.adminVisit(admin, { id: V2 })).visit)
})
})
