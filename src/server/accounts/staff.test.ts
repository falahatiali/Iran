/* The panel's team: roles, rights, the one super admin, the audit log, and the dashboard's counts. */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { createClient } from '@libsql/client'
import { eachDriver, registered, rejects, setup } from './testkit'
import { mayManage, resolveStaff } from './staff'
import { readConfig } from '../comments/config'
import { createService } from '../comments/service'
import { memoryMailer } from '../comments/mailer'
import { createStorage } from '../comments/storage'
import { migrate, openStore } from '../comments/storage/sqlite/client'
import { SuperAdminProtected } from '../comments/storage/staffTypes'
import { PERMISSIONS, can, type Staff } from '../../lib/staff'

const DAY = 86_400_000
const PW = 'cypress-of-kashmar'

test('config: the super admin is SUPER_ADMIN_EMAIL, else the first ADMIN_EMAILS address, and is always an admin email', () => {
  const a = readConfig({ ADMIN_EMAILS: 'First@Example.com, second@example.com' })
  assert.equal(a.superAdminEmail, 'first@example.com')
  const b = readConfig({ ADMIN_EMAILS: 'first@example.com', SUPER_ADMIN_EMAIL: 'boss@example.com' })
  assert.equal(b.superAdminEmail, 'boss@example.com')
  assert.ok(b.adminEmails.has('boss@example.com') && b.adminEmails.has('first@example.com'))
  assert.equal(readConfig({}).superAdminEmail, null)
})

test('resolveStaff: the bootstrap email always wins; a panel row outranks the list; `user` takes a listed admin back', () => {
  const config = readConfig({ ADMIN_EMAILS: 'boss@example.com, listed@example.com' })
  const row = (role: 'admin' | 'moderator' | 'user' | 'super_admin') => ({ userId: 1, role, permissions: ['moderation.manage' as const], grantedBy: null, grantedAt: 1, updatedAt: 1 })
  assert.deepEqual(resolveStaff('boss@example.com', row('user'), config), { role: 'super_admin', permissions: [...PERMISSIONS], source: 'bootstrap' })
  assert.equal(resolveStaff('listed@example.com', null, config)?.role, 'admin')
  assert.equal(resolveStaff('listed@example.com', row('user'), config), null)
  assert.deepEqual(resolveStaff('reader@example.com', row('moderator'), config), { role: 'moderator', permissions: ['moderation.manage'], source: 'panel' })
  // a super_admin row left by an old bootstrap email is no longer the super admin
  assert.equal(resolveStaff('old@example.com', row('super_admin'), config), null)
  assert.equal(resolveStaff('reader@example.com', null, config), null)
})

test('mayManage: never the super admin; admins only by the super admin; users.manage is needed', () => {
  const s = (role: Staff['role'], permissions: Staff['permissions'] = [...PERMISSIONS]): Staff => ({ role, permissions, source: 'panel' })
  assert.equal(mayManage(s('super_admin'), s('super_admin')), false)
  assert.equal(mayManage(s('admin'), s('super_admin')), false)
  assert.equal(mayManage(s('admin'), s('admin')), false)
  assert.equal(mayManage(s('super_admin'), s('admin')), true)
  assert.equal(mayManage(s('admin'), s('moderator')), true)
  assert.equal(mayManage(s('admin', ['users.view']), s('moderator')), false)
  assert.equal(mayManage(s('moderator', ['users.manage']), null), false)
  assert.equal(can(s('super_admin', []), 'system.view'), true)
})

eachDriver((test, driver) => {
  test('the bootstrap admin signs in as the one super admin, and the database records it', async () => {
    const t = await setup(driver)
    const boss = await registered(t, 'admin@example.com', PW, 'مدیر ارشد')
    assert.equal(boss.me.staff?.role, 'super_admin')
    assert.equal(boss.me.isAdmin, true)
    assert.equal((await t.storage.staff.superAdmin())?.userId, boss.me.id)
    const reader = await registered(t, 'reader@example.com', PW, 'آرش')
    assert.equal(reader.me.staff, null)
    assert.equal(reader.me.isAdmin, false)
    assert.equal(t.s.toMe(reader.me)?.staff, null)
    assert.equal(t.s.toMe(boss.me)?.staff?.role, 'super_admin')
  })

  test('only the super admin makes or unmakes an admin; nobody touches the super admin', async () => {
    const t = await setup(driver)
    const boss = await registered(t, 'admin@example.com', PW, 'مدیر ارشد')
    const ali = await registered(t, 'ali@example.com', PW, 'علی')
    const sara = await registered(t, 'sara@example.com', PW, 'سارا')
    const bob = await registered(t, 'bob@example.com', PW, 'بابک')

    await rejects(t.s.adminSetRole(ali.me, sara.me.id, 'admin'), 'forbidden')
    await t.s.adminSetRole(boss.me, ali.me.id, 'admin')
    const aliNow = (await t.s.sessionUser(ali.token))!
    assert.equal(aliNow.staff?.role, 'admin')
    assert.equal(aliNow.isAdmin, true)

    // an admin cannot make another admin, cannot touch an admin, and cannot touch the super admin
    await rejects(t.s.adminSetRole(aliNow, sara.me.id, 'admin'), 'forbidden')
    await t.s.adminSetRole(boss.me, bob.me.id, 'admin')
    await rejects(t.s.adminSetRole(aliNow, bob.me.id, 'user'), 'forbidden')
    await rejects(t.s.adminSetRole(aliNow, boss.me.id, 'user'), 'forbidden')
    await rejects(t.s.adminSetRole(aliNow, boss.me.id, 'moderator'), 'forbidden')
    await rejects(t.s.adminUpdateUser(aliNow, boss.me.id, { blocked: true }), 'forbidden')
    await rejects(t.s.adminUpdateUser(aliNow, boss.me.id, { displayName: 'دیگر' }), 'forbidden')
    await rejects(t.s.setBlocked(aliNow, boss.me.id, true), 'forbidden')
    await rejects(t.s.setBlocked(aliNow, bob.me.id, true), 'forbidden')

    // nobody, the super admin included, can make a second super admin or change their own role
    await rejects(t.s.adminSetRole(boss.me, sara.me.id, 'super_admin'), 'forbidden')
    await rejects(t.s.adminSetRole(boss.me, boss.me.id, 'admin'), 'forbidden')
    await rejects(t.s.adminSetRole(boss.me, boss.me.id, 'user'), 'forbidden')
    await rejects(t.s.adminUpdateUser(boss.me, boss.me.id, { blocked: true }), 'forbidden')
    await rejects(t.s.adminSetRole(aliNow, aliNow.id, 'moderator'), 'forbidden')
    assert.equal((await t.storage.staff.list()).filter((r) => r.role === 'super_admin').length, 1)

    // an admin hands out lower roles, with no more rights than they hold
    await t.s.adminSetRole(aliNow, sara.me.id, 'moderator')
    assert.equal((await t.s.sessionUser(sara.token))!.staff?.role, 'moderator')
    await t.s.adminSetRole(boss.me, ali.me.id, 'admin', ['users.view', 'users.manage'])
    const narrowAli = (await t.s.sessionUser(ali.token))!
    await rejects(t.s.adminSetRole(narrowAli, sara.me.id, 'editor', ['content.manage']), 'forbidden')
    await t.s.adminSetRole(narrowAli, sara.me.id, 'editor', ['users.view'])

    // the super admin takes the admin role back
    await t.s.adminSetRole(boss.me, ali.me.id, 'user')
    const plain = (await t.s.sessionUser(ali.token))!
    assert.equal(plain.staff, null)
    assert.equal(plain.isAdmin, false)
    await rejects(t.s.listRegisteredUsers(plain, {}), 'forbidden')
  })

  test('rights decide the doors: a moderator reviews comments but sees no reports and edits no one', async () => {
    const t = await setup(driver)
    const boss = await registered(t, 'admin@example.com', PW, 'مدیر ارشد')
    const mod = await registered(t, 'mod@example.com', PW, 'ناظر')
    const reader = await registered(t, 'reader@example.com', PW, 'آرش')
    await t.s.adminSetRole(boss.me, mod.me.id, 'moderator')
    const m = (await t.s.sessionUser(mod.token))!
    assert.equal(m.isAdmin, false)
    await t.s.adminList(m, {})
    await t.s.listRegisteredUsers(m, {})
    await rejects(t.s.adminInsights(m, {}), 'forbidden')
    await rejects(t.s.adminAudit(m, {}), 'forbidden')
    await rejects(t.s.adminUpdateUser(m, reader.me.id, { displayName: 'دیگر' }), 'forbidden')
    await rejects(t.s.adminSetRole(m, reader.me.id, 'editor'), 'forbidden')
    // the moderator may still block a reader (it is part of moderation), never a member above them
    await t.s.setBlocked(m, reader.me.id, true)
    await rejects(t.s.setBlocked(m, boss.me.id, true), 'forbidden')
  })

  test('editing a reader: clean values, no collisions, email only by the super admin, every change in the audit log', async () => {
    const t = await setup(driver)
    const boss = await registered(t, 'admin@example.com', PW, 'مدیر ارشد')
    const ali = await registered(t, 'ali@example.com', PW, 'علی')
    const sara = await registered(t, 'sara@example.com', PW, 'سارا')
    await t.s.adminSetRole(boss.me, ali.me.id, 'admin')
    const admin = (await t.s.sessionUser(ali.token))!

    await rejects(t.s.adminUpdateUser(admin, sara.me.id, { displayName: '   ' }), 'invalid_name')
    await rejects(t.s.adminUpdateUser(admin, sara.me.id, { username: 'a b' }), 'invalid_username')
    await rejects(t.s.adminUpdateUser(admin, sara.me.id, { username: admin.username }), 'username_taken')
    await rejects(t.s.adminUpdateUser(admin, sara.me.id, { bio: 'x'.repeat(400) }), 'too_long')
    await rejects(t.s.adminUpdateUser(admin, sara.me.id, { email: 'new@example.com' }), 'forbidden')
    await rejects(t.s.adminUpdateUser(admin, 999_999, { displayName: 'کسی' }), 'not_found')

    const r = await t.s.adminUpdateUser(admin, sara.me.id, { displayName: 'سارا رستمی', username: 'sara_r', bio: 'خوانندهٔ شاهنامه', profilePublic: false })
    assert.deepEqual(r.changed.sort(), ['bio', 'displayName', 'profilePublic', 'username'])
    const d = await t.s.adminUserDetail(admin, sara.me.id)
    assert.equal(d.user.displayName, 'سارا رستمی')
    assert.equal(d.user.username, 'sara_r')
    assert.equal(d.user.profilePublic, false)
    assert.equal(d.may.email, false)
    assert.deepEqual(d.may.roles, ['moderator', 'editor', 'user'])
    assert.equal('passwordHash' in d.user, false)

    await rejects(t.s.adminUpdateUser(boss.me, sara.me.id, { email: 'ali@example.com' }), 'duplicate')
    await rejects(t.s.adminUpdateUser(boss.me, sara.me.id, { email: 'admin@example.com' }), 'forbidden')
    await rejects(t.s.adminUpdateUser(boss.me, sara.me.id, { email: 'not-an-email' }), 'invalid_email')
    await t.s.adminUpdateUser(boss.me, sara.me.id, { email: 'sara.new@example.com' })
    assert.equal(await t.s.sessionUser(sara.token), null, 'a moved address signs the reader out')

    await t.s.adminUpdateUser(admin, sara.me.id, { blocked: true })
    assert.equal((await t.s.adminUserDetail(admin, sara.me.id)).user.blocked, true)

    const log = (await t.s.adminAudit(boss.me, { target: sara.me.id })).items
    assert.deepEqual(log.map((e) => e.action), ['user.update', 'user.update', 'user.update'])
    assert.equal(log[0].actor?.id, ali.me.id)
    assert.equal(log[0].detail?.blocked, true)
    assert.equal(log[1].detail?.email, true, 'the audit says the address changed, not what it is')
    assert.ok(!JSON.stringify(log).includes('sara.new@example.com'))
  })

  test('the team: the super admin first, listed admins, panel roles; a taken-back listed admin is gone', async () => {
    const t = await setup(driver)
    const boss = await registered(t, 'admin@example.com', PW, 'مدیر ارشد')
    const mod = await registered(t, 'mod@example.com', PW, 'ناظر')
    await t.s.adminSetRole(boss.me, mod.me.id, 'moderator')
    const team = await t.s.adminTeam(boss.me)
    assert.deepEqual(team.members.map((m) => [m.email, m.role, m.source]), [['admin@example.com', 'super_admin', 'bootstrap'], ['mod@example.com', 'moderator', 'panel']])
    assert.equal(team.superPending, false)
    assert.deepEqual(team.members[0].may.roles, [], 'the super admin is protected, even from themselves')
    assert.equal(team.members[1].grantedBy, 'مدیر ارشد')
  })

  test('a new bootstrap email moves the super admin role; the old holder keeps only what the list gives', async () => {
    const t = await setup(driver)
    const boss = await registered(t, 'admin@example.com', PW, 'مدیر ارشد')
    const heir = await registered(t, 'heir@example.com', PW, 'جانشین')
    assert.equal((await t.storage.staff.superAdmin())?.userId, boss.me.id)
    const config = readConfig({ NODE_ENV: 'test', ADMIN_EMAILS: 'heir@example.com', VITE_SITE_URL: 'https://iiraan.test' })
    const s2 = await createService({ storage: t.storage, mailer: memoryMailer(), config, now: t.now })
    assert.equal((await s2.sessionUser(heir.token))?.staff?.role, 'super_admin')
    assert.equal((await t.storage.staff.superAdmin())?.userId, heir.me.id)
    assert.equal((await t.storage.staff.list()).filter((r) => r.role === 'super_admin').length, 1)
    assert.equal((await s2.sessionUser(boss.token))?.staff, null)
  })

  test('storage refuses a second super admin and any write to the one there is', async () => {
    const t = await setup(driver)
    const boss = await registered(t, 'admin@example.com', PW, 'مدیر ارشد')
    const other = await registered(t, 'other@example.com', PW, 'دیگری')
    const row = { userId: other.me.id, role: 'super_admin' as const, permissions: [], grantedBy: null, grantedAt: 1, updatedAt: 1 }
    await assert.rejects(t.storage.staff.put(row), SuperAdminProtected)
    await assert.rejects(t.storage.staff.put({ ...row, userId: boss.me.id, role: 'admin' }), SuperAdminProtected)
    await assert.rejects(t.storage.staff.remove(boss.me.id), SuperAdminProtected)
    await assert.rejects(t.storage.users.delete(boss.me.id), 'deleting the super admin is refused')
    assert.ok(await t.storage.users.findById(boss.me.id))
    assert.equal((await t.storage.staff.superAdmin())?.userId, boss.me.id)
  })

  test('insights: a day for every day of the period, totals, roles, and the parts each right opens', async () => {
    const t = await setup(driver)
    await registered(t, 'old@example.com', PW, 'قدیمی')
    t.tick(3 * DAY)
    const boss = await registered(t, 'admin@example.com', PW, 'مدیر ارشد')
    await registered(t, 'new@example.com', PW, 'تازه')
    const i = await t.s.adminInsights(boss.me, { days: 7 })
    assert.equal(i.days, 7)
    assert.equal(i.signups.length, 7)
    assert.equal(i.signups.reduce((a, d) => a + d.signups, 0), 3)
    assert.equal(i.signups.at(-1)!.signups, 2)
    assert.equal(i.totals.users, 3)
    assert.equal(i.totals.verified, 3)
    assert.equal(i.roles.super_admin, 1)
    assert.ok(i.queue && i.tables && i.audit)
    assert.ok(i.tables.some((x) => x.name === 'users' && x.rows === 3))
    const list = await t.s.listRegisteredUsers(boss.me, { status: 'blocked' })
    assert.equal(list.total, 0)
    assert.equal(list.stats.total, 3)
    const all = await t.s.listRegisteredUsers(boss.me, {})
    assert.equal(all.items.find((u) => u.email === 'admin@example.com')?.role, 'super_admin')
  })
})

test('sqlite: the database itself keeps one super admin, and c0032 can run again without harm', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ih-staff-'))
  const url = `file:${path.join(dir, 'c.db')}`
  const db = await createStorage({ driver: 'sqlite', url })
  const a = await db.users.ensure('a@example.com', 1)
  const b = await db.users.ensure('b@example.com', 1)
  await db.staff.crown(a.id, 2)
  db.close()

  const raw = createClient({ url })
  await assert.rejects(raw.execute({ sql: "INSERT INTO admin_roles (user_id, role, granted_at, updated_at) VALUES (?, 'super_admin', 1, 1)", args: [b.id] }))
  await assert.rejects(raw.execute({ sql: "UPDATE admin_roles SET role = 'admin' WHERE user_id = ?", args: [a.id] }), /super_admin_protected/)
  await assert.rejects(raw.execute({ sql: 'DELETE FROM admin_roles WHERE user_id = ?', args: [a.id] }), /super_admin_protected/)
  await assert.rejects(raw.execute({ sql: 'DELETE FROM users WHERE id = ?', args: [a.id] }), /super_admin_protected/)
  await assert.rejects(raw.execute({ sql: "INSERT INTO admin_roles (user_id, role, granted_at, updated_at) VALUES (?, 'owner', 1, 1)", args: [b.id] }))
  // forget that c0032 ran, and run it again: every statement is repeatable and nothing is lost
  await raw.execute("DELETE FROM schema_migrations WHERE version = 'c0032_admin_roles'")
  raw.close()
  const store = await openStore(url)
  await migrate(store)
  assert.equal((await store.all<{ c: number }>("SELECT COUNT(*) AS c FROM admin_roles WHERE role = 'super_admin'"))[0].c, 1)
  assert.equal((await store.all<{ version: string }>("SELECT version FROM schema_migrations WHERE version = 'c0032_admin_roles'")).length, 1)
  store.close()
})
