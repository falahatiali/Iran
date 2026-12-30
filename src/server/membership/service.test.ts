import { test } from 'node:test'
import assert from 'node:assert/strict'
import { memoryStorage } from '../comments/storage/memory'
import type { SessionUser } from '../comments/service'
import { AppError } from '../comments/errors'
import { FAL } from '../../lib/gates'
import { noteId } from '../../lib/notebook/notebook'
import { buildIndex, NARRATOR } from '../../lib/narrator'
import { membershipService } from './service'

async function setup() {
  const db = memoryStorage()
  let t = Date.UTC(2026, 11, 26)
  const piece = (slug: string, release: string) => ({ slug, release, kicker: 'پروندهٔ هفته', title: slug, lead: 'پیش‌درآمد', sections: [{ title: 'بخش', paras: ['متن پرونده'] }], sources: [{ label: 'منبع' }], more: [] })
  const svc = membershipService({ db, now: () => t, narrator: buildIndex([{ href: '/king/cyrus-ii#death', page: 'کوروش بزرگ', heading: 'مرگ', text: 'کوروش در ۵۳۰ پ.م. در جنگ با مردمی در شمال‌شرق درگذشت.' }, { href: '/dynasty/medes', page: 'ماد', text: 'هگمتانه پایتخت مادها بود و دیوارهای هفت‌رنگ داشت.' }]), poll: { id: 'next-test', question: 'پروندهٔ بعدی؟', until: '2026-12-30', options: [{ id: 'a', label: 'الف', hint: '' }, { id: 'b', label: 'ب', hint: '' }] }, weekly: [piece('old', '2026-12-01'), piece('fresh', '2026-12-25'), piece('next', '2026-12-30')] })
  const u = await db.users.ensure('a@e2e.test', t)
  const reader = { id: u.id, staff: null } as unknown as SessionUser
  const admin = { id: u.id, staff: { role: 'admin', permissions: ['content.manage'], source: 'env' } } as unknown as SessionUser
  return { db, svc, reader, admin, tick: (ms: number) => { t += ms } }
}
const code = async (p: Promise<unknown>) => { try { await p; return 'ok' } catch (e) { return e instanceof AppError ? e.code : String(e) } }

test('doors follow their defaults until the admin switches one; the change is seen at once', async () => {
  const { svc, admin } = await setup()
  assert.deepEqual(await svc.gateStates(), { 'fal-diary': true, notebook: false, 'year-report': false, narrator: true, 'course-certificate': true, 'weekly-early': true })
  await svc.adminSetGate(admin, 'notebook', true)
  await svc.adminSetGate(admin, 'fal-diary', false)
  assert.deepEqual(await svc.gateStates(), { 'fal-diary': false, notebook: true, 'year-report': false, narrator: true, 'course-certificate': true, 'weekly-early': true })
  const list = (await svc.adminGates(admin)).gates
  assert.equal(list.find((g) => g.id === 'notebook')?.enabled, true)
  assert.ok(list.find((g) => g.id === 'notebook')?.updatedAt)
})

test('only the panel\'s content right may switch a door, and only a known door', async () => {
  const { svc, reader, admin } = await setup()
  assert.equal(await code(svc.adminSetGate(null, 'notebook', true)), 'unauthorized')
  assert.equal(await code(svc.adminSetGate(reader, 'notebook', true)), 'forbidden')
  assert.equal(await code(svc.adminGates(reader)), 'forbidden')
  assert.equal(await code(svc.adminSetGate(admin, 'nope', true)), 'invalid_input')
  assert.equal(await code(svc.adminSetGate(admin, 'notebook', 'yes')), 'invalid_input')
})

test('a member\'s fal goes into the diary, newest first; a guest has none; the day has a cap', async () => {
  const { svc, reader, tick } = await setup()
  assert.equal(await code(svc.logFal(null, 3)), 'unauthorized')
  assert.equal(await code(svc.falDiary(null)), 'unauthorized')
  assert.equal(await code(svc.logFal(reader, 0)), 'invalid_input')
  assert.equal(await code(svc.logFal(reader, 9999)), 'invalid_input')
  await svc.logFal(reader, 12); tick(1000); await svc.logFal(reader, 300)
  assert.deepEqual((await svc.falDiary(reader)).draws.map((d) => d.ghazal), [300, 12])
  for (let i = 0; i < FAL.perDay; i++) { tick(10); await svc.logFal(reader, 1 + i) }
  assert.equal((await svc.logFal(reader, 5)).saved, false)
  assert.equal((await svc.falDiary(reader)).draws.length, FAL.perDay)
})

test('the notebook joins the account: union, the later review wins, a removal travels, a guest has none', async () => {
  const { svc, reader, tick } = await setup()
  const T = Date.UTC(2026, 11, 26)
  const mk = (path: string, text: string, at: number, step = 0) => ({ id: noteId(path, text), path, title: 'صفحه', text, at, step, last: at })
  const a = mk('/king/cyrus-ii', 'جمله‌ای که از صفحهٔ نخست نگه داشته شد.', T - 5000)
  const b = mk('/dynasty/medes', 'جمله‌ای که از صفحهٔ دوم نگه داشته شد.', T - 4000)
  assert.equal(await code(svc.syncNotebook(null, { notes: [a], gone: {} })), 'unauthorized')
  assert.deepEqual((await svc.syncNotebook(reader, { notes: [a], gone: {} })).notes.map((n) => n.path), ['/king/cyrus-ii'])
  // a second browser brings its own note and gets both
  assert.deepEqual((await svc.syncNotebook(reader, { notes: [b], gone: {} })).notes.map((n) => n.path), ['/dynasty/medes', '/king/cyrus-ii'])
  // a forged note (id does not match its words) and a foreign path are dropped
  assert.equal((await svc.syncNotebook(reader, { notes: [{ ...a, id: 'forged' }, { ...b, path: '//evil.example' }], gone: {} })).notes.length, 2)
  // reviewed in one browser: the step travels
  tick(1000)
  assert.equal((await svc.syncNotebook(reader, { notes: [{ ...a, step: 1, last: T + 500 }], gone: {} })).notes.find((n) => n.id === a.id)?.step, 1)
  // removed in one browser: gone for the other, even if it still sends its old copy
  tick(1000)
  assert.deepEqual((await svc.syncNotebook(reader, { notes: [], gone: { [b.id]: T + 1500 } })).notes.map((n) => n.id), [a.id])
  assert.deepEqual((await svc.syncNotebook(reader, { notes: [b], gone: {} })).notes.map((n) => n.id), [a.id])
  // an empty call only reads
  assert.equal((await svc.syncNotebook(reader, {})).notes.length, 1)
})

test('journeys join the account: the copy set last wins, forged input is dropped, a guest has none', async () => {
  const { svc, reader } = await setup()
  const T = Date.UTC(2026, 11, 26)
  assert.equal(await code(svc.syncReplay(null, { journeys: {} })), 'unauthorized')
  assert.deepEqual((await svc.syncReplay(reader, { journeys: { safarnameh: { start: '2026-12-01', at: T - 5000 } } })).journeys, { safarnameh: { start: '2026-12-01', at: T - 5000 } })
  // an older copy from a second browser does not win; a newer one does
  assert.equal((await svc.syncReplay(reader, { journeys: { safarnameh: { start: '2026-11-01', at: T - 9000 } } })).journeys.safarnameh.start, '2026-12-01')
  assert.equal((await svc.syncReplay(reader, { journeys: { safarnameh: { start: '2026-12-09', at: T - 100 } } })).journeys.safarnameh.start, '2026-12-09')
  // a bad series id and an impossible day are dropped
  const r = await svc.syncReplay(reader, { journeys: { 'BAD id': { start: '2026-12-01', at: T - 1 }, x: { start: '2026-02-31', at: T - 1 } } })
  assert.deepEqual(Object.keys(r.journeys), ['safarnameh'])
  assert.deepEqual(Object.keys((await svc.syncReplay(reader, {})).journeys), ['safarnameh'])
})

test('the weekly piece: members read it in its first week, everyone after; a piece not yet released does not exist', async () => {
  const { svc, reader, admin } = await setup()
  assert.deepEqual((await svc.weeklyList()).pieces.map((p) => [p.slug, p.state]), [['fresh', 'early'], ['old', 'public']])
  // the shared answer: words only once public
  assert.equal((await svc.weeklyPiece('old')).body?.sections[0].paras[0], 'متن پرونده')
  assert.equal((await svc.weeklyPiece('fresh')).body, null)
  assert.equal((await svc.weeklyPiece('fresh')).piece.state, 'early')
  // early reading needs an account
  assert.equal(await code(svc.weeklyPiece('fresh', null)), 'unauthorized')
  assert.ok((await svc.weeklyPiece('fresh', reader)).body)
  for (const bad of ['next', 'nope', '../x', 7]) assert.equal(await code(svc.weeklyPiece(bad, reader)), 'not_found')
  // the admin opens the door: the first week is no longer members-only
  await svc.adminSetGate(admin, 'weekly-early', false)
  assert.ok((await svc.weeklyPiece('fresh')).body)
  assert.equal((await svc.weeklyList()).pieces[0].state, 'public')
})

test('the narrator reads the fitting passages to a member, keeps the question for the admin, and stops at the day\'s cap', async () => {
  const { svc, reader, admin, tick } = await setup()
  assert.equal(await code(svc.askNarrator(null, 'کوروش چگونه مرد؟')), 'unauthorized')
  for (const bad of ['', 'آه', 'x'.repeat(201), 5, null]) assert.equal(await code(svc.askNarrator(reader, bad)), 'invalid_input')
  const r = await svc.askNarrator(reader, 'کوروش چگونه مرد؟')
  assert.deepEqual(r.answers.map((a) => a.href), ['/king/cyrus-ii#death'])
  assert.equal(r.left, NARRATOR.perDay - 1)
  tick(1000)
  assert.deepEqual((await svc.askNarrator(reader, 'قیمت طلا امروز چند است')).answers, [])
  assert.equal(await code(svc.adminNarrator(reader)), 'forbidden')
  assert.deepEqual((await svc.adminNarrator(admin)).asks.map((a) => [a.question, a.hits, a.top]), [['قیمت طلا امروز چند است', 0, null], ['کوروش چگونه مرد؟', 1, '/king/cyrus-ii#death']])
  for (let i = 2; i < NARRATOR.perDay; i++) await svc.askNarrator(reader, 'پایتخت مادها کجا بود')
  assert.equal(await code(svc.askNarrator(reader, 'پایتخت مادها کجا بود')), 'too_many_requests')
  // the admin opens the door: a guest may ask, and nothing of theirs is kept
  await svc.adminSetGate(admin, 'narrator', false)
  const before = (await svc.adminNarrator(admin)).asks.length
  assert.equal((await svc.askNarrator(null, 'پایتخت مادها کجا بود')).answers[0].href, '/dynasty/medes')
  assert.equal((await svc.adminNarrator(admin)).asks.length, before)
})

test('an invitation counts once, for a young account with a proven address, never for oneself or an older guest', async () => {
  const { db, svc, reader, tick } = await setup()
  const DAY = 86_400_000
  tick(DAY)
  const t1 = Date.UTC(2026, 11, 27)
  const friend = await db.users.ensure('friend@e2e.test', t1)
  const asUser = (id: number) => ({ id, staff: null }) as unknown as SessionUser
  assert.equal(await code(svc.claimInvite(null, reader.id)), 'unauthorized')
  assert.equal((await svc.inviteInfo(String(reader.id))).memberNo, reader.id)
  assert.equal(await code(svc.inviteInfo('99999')), 'not_found')
  assert.equal(await code(svc.inviteInfo('abc')), 'not_found')
  // oneself, a missing host, and a host who joined later do not count
  assert.deepEqual(await svc.claimInvite(reader, reader.id), { counted: false })
  assert.deepEqual(await svc.claimInvite(asUser(friend.id), 99999), { counted: false })
  assert.deepEqual(await svc.claimInvite(reader, friend.id), { counted: false })
  // the friend counts once
  assert.deepEqual(await svc.claimInvite(asUser(friend.id), reader.id), { counted: true })
  assert.deepEqual(await svc.claimInvite(asUser(friend.id), reader.id), { counted: false })
  // ...but only shows once the address is proven
  assert.equal((await svc.myInvites(reader)).friends, 0)
  await db.users.markVerified(friend.id, t1)
  assert.deepEqual(await svc.myInvites(reader), { friends: 1, hostAt: 3 })
  // an account older than a week can no longer be claimed
  const late = await db.users.ensure('late@e2e.test', t1)
  tick(8 * DAY)
  assert.deepEqual(await svc.claimInvite(asUser(late.id), reader.id), { counted: false })
})

test('the course certificate: all seven days first, and its date never moves', async () => {
  const { svc, reader, tick } = await setup()
  assert.equal(await code(svc.finishCourse(null, [1, 2, 3, 4, 5, 6, 7])), 'unauthorized')
  assert.equal(await code(svc.finishCourse(reader, [1, 2, 3])), 'invalid_input')
  assert.equal(await code(svc.finishCourse(reader, 'all')), 'invalid_input')
  const first = await svc.finishCourse(reader, [7, 6, 5, 4, 3, 2, 1])
  assert.equal(first.memberNo, reader.id)
  tick(5 * 86_400_000)
  assert.equal((await svc.finishCourse(reader, [])).at, first.at)
})

test('the poll: a member votes once and may change it, everyone sees the count, and it closes on its day', async () => {
  const { db, svc, reader, tick } = await setup()
  const other = { id: (await db.users.ensure('v2@e2e.test', 1)).id, staff: null } as unknown as SessionUser
  assert.equal(await code(svc.votePoll(null, 'next-test', 'a')), 'unauthorized')
  for (const [p, o] of [['nope', 'a'], ['next-test', 'z'], ['next-test', 5]] as const) assert.equal(await code(svc.votePoll(reader, p, o)), 'invalid_input')
  assert.equal((await svc.myPollChoice(reader)).choice, null)
  await svc.votePoll(reader, 'next-test', 'a')
  await svc.votePoll(other, 'next-test', 'a')
  const r = await svc.votePoll(reader, 'next-test', 'b')
  assert.deepEqual(r.poll.options.map((o) => [o.id, o.votes]), [['a', 1], ['b', 1]])
  assert.equal(r.poll.total, 2)
  assert.equal((await svc.myPollChoice(reader)).choice, 'b')
  assert.equal((await svc.weeklyPoll()).poll?.open, true)
  tick(6 * 86_400_000)
  assert.equal((await svc.weeklyPoll()).poll?.open, false)
  assert.equal(await code(svc.votePoll(reader, 'next-test', 'a')), 'forbidden')
})
