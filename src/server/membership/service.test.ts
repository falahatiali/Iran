import { test } from 'node:test'
import assert from 'node:assert/strict'
import { memoryStorage } from '../comments/storage/memory'
import type { SessionUser } from '../comments/service'
import { AppError } from '../comments/errors'
import { FAL } from '../../lib/gates'
import { membershipService } from './service'

async function setup() {
  const db = memoryStorage()
  let t = Date.UTC(2026, 11, 26)
  const svc = membershipService({ db, now: () => t })
  const u = await db.users.ensure('a@e2e.test', t)
  const reader = { id: u.id, staff: null } as unknown as SessionUser
  const admin = { id: u.id, staff: { role: 'admin', permissions: ['content.manage'], source: 'env' } } as unknown as SessionUser
  return { db, svc, reader, admin, tick: (ms: number) => { t += ms } }
}
const code = async (p: Promise<unknown>) => { try { await p; return 'ok' } catch (e) { return e instanceof AppError ? e.code : String(e) } }

test('doors follow their defaults until the admin switches one; the change is seen at once', async () => {
  const { svc, admin } = await setup()
  assert.deepEqual(await svc.gateStates(), { 'fal-diary': true, notebook: false, 'year-report': false })
  await svc.adminSetGate(admin, 'notebook', true)
  await svc.adminSetGate(admin, 'fal-diary', false)
  assert.deepEqual(await svc.gateStates(), { 'fal-diary': false, notebook: true, 'year-report': false })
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
