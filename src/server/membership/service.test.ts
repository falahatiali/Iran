import { test } from 'node:test'
import assert from 'node:assert/strict'
import { memoryStorage } from '../comments/storage/memory'
import type { SessionUser } from '../comments/service'
import { AppError } from '../comments/errors'
import { FAL } from '../../lib/gates'
import { noteId } from '../../lib/notebook/notebook'
import { membershipService } from './service'

async function setup() {
  const db = memoryStorage()
  let t = Date.UTC(2026, 11, 26)
  const piece = (slug: string, release: string) => ({ slug, release, kicker: 'پروندهٔ هفته', title: slug, lead: 'پیش‌درآمد', sections: [{ title: 'بخش', paras: ['متن پرونده'] }], sources: [{ label: 'منبع' }], more: [] })
  const svc = membershipService({ db, now: () => t, weekly: [piece('old', '2026-12-01'), piece('fresh', '2026-12-25'), piece('next', '2026-12-30')] })
  const u = await db.users.ensure('a@e2e.test', t)
  const reader = { id: u.id, staff: null } as unknown as SessionUser
  const admin = { id: u.id, staff: { role: 'admin', permissions: ['content.manage'], source: 'env' } } as unknown as SessionUser
  return { db, svc, reader, admin, tick: (ms: number) => { t += ms } }
}
const code = async (p: Promise<unknown>) => { try { await p; return 'ok' } catch (e) { return e instanceof AppError ? e.code : String(e) } }

test('doors follow their defaults until the admin switches one; the change is seen at once', async () => {
  const { svc, admin } = await setup()
  assert.deepEqual(await svc.gateStates(), { 'fal-diary': true, notebook: false, 'year-report': false, 'weekly-early': true })
  await svc.adminSetGate(admin, 'notebook', true)
  await svc.adminSetGate(admin, 'fal-diary', false)
  assert.deepEqual(await svc.gateStates(), { 'fal-diary': false, notebook: true, 'year-report': false, 'weekly-early': true })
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
