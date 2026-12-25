import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { PG_URL, pgTestEnv, registered, rejects, setup } from '../accounts/testkit'
import { openStore } from '../comments/storage/sqlite/client'
import { ENGAGE_MIGRATIONS, openEngageStore, sqliteRepo } from '../memorial/sqlite'
import { openPgReaders } from './readers'
import type { PgStore } from './pg'
import { READER_PROBES, RowDigest, transfer } from './transfer'

test('a digest of rows: the order does not matter, any value does', () => {
  const cols = ['id', 'name', 'n']
  const of = (rows: Record<string, unknown>[]) => { const d = new RowDigest(); rows.forEach((r) => d.add(r, cols)); return d.hex() }
  const a = { id: 1, name: 'آرش', n: null }, b = { id: 2, name: 'x', n: 5 }
  assert.equal(of([a, b]), of([b, a]))
  assert.equal(of([{ id: 1n, name: 'x', n: 5 }]), of([{ id: 1, name: 'x', n: 5 }]), 'a number is the same number from either driver')
  assert.notEqual(of([a, b]), of([a, { ...b, n: 6 }]))
  assert.notEqual(of([a, b]), of([a, { ...b, n: null }]))
  assert.notEqual(of([a]), of([a, a]))
  assert.notEqual(of([{ id: 1, name: null, n: 1 }]), of([{ id: 1, name: 'null', n: 1 }]), 'an empty field is not the word null')
})

test('readers move from SQLite to PostgreSQL whole: accounts, passwords and open sessions keep working', { skip: !PG_URL }, async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ih-transfer-'))
  try {
    const url = `file:${path.join(dir, 'comments.db')}`
    const a = await setup('sqlite', {}, { url })
    const one = await registered(a, 'one@example.com', 'cypress-of-kashmar', 'آرش کمانگیر')
    const two = await registered(a, 'two@example.com', 'simorgh-on-the-alborz', 'گردآفرید')
    const admin = await registered(a, 'admin@example.com', 'a-long-admin-password', 'مدیر')
    const top = await a.s.createComment(one.me, { path: '/dynasty/achaemenid', body: 'درود بر کوروش' }, a.req)
    await a.s.moderate(admin.me, top.id, 'approve')
    await a.s.createComment(two.me, { path: '/dynasty/achaemenid', parentId: top.id, body: 'پاسخ' }, a.req)
    await a.s.setDisplayName(two.me, 'گردآفرید دلیر')
    const source = await openStore(url)
    // an id that was handed out and then deleted must never be handed out again
    await source.run("INSERT INTO admin_audit (action, at) VALUES ('x', 1)")
    const lastAudit = Number((await source.get<{ n: number }>('SELECT MAX(id) AS n FROM admin_audit'))!.n)
    await source.run('DELETE FROM admin_audit WHERE id = ?', [lastAudit])

    const env = pgTestEnv()
    const target = await openPgReaders(env) as PgStore
    const probes = READER_PROBES(a.now())

    const dry = await transfer(source, target, { dryRun: true, probes })
    assert.deepEqual(dry.problems, [])
    assert.equal(dry.ok, true)
    assert.equal(dry.committed, false)
    assert.equal(Number((await target.get<{ n: number }>('SELECT COUNT(*) AS n FROM users'))!.n), 0, 'a dry run leaves PostgreSQL empty')

    const done = await transfer(source, target, { probes })
    assert.deepEqual(done.problems, [])
    assert.equal(done.committed, true)
    assert.ok(done.tables.length >= 50 && done.tables.every((t) => t.ok && t.source === t.target && t.sourceDigest === t.targetDigest))
    assert.equal(done.tables.find((t) => t.table === 'users')!.target, 3)
    assert.equal(done.probes.find((p) => p.name === 'accounts with a password')!.target, 3)

    const same = async (sql: string) => assert.deepEqual(await target.all(sql), await source.all(sql), sql)
    await same('SELECT id, email, display_name, password_hash, email_verified_at, created_at, updated_at, CAST(uuid AS TEXT) AS uuid FROM users ORDER BY id')
    await same('SELECT id, parent_id, user_id, body, status, created_at, updated_at, CAST(uuid AS TEXT) AS uuid FROM comments ORDER BY id')
    // the same people, on PostgreSQL
    const b = await setup('pgsql', {}, { env })
    const me = await b.s.sessionUser(one.token)
    assert.equal(me?.id, one.me.id, 'the session a reader held still opens their account')
    const signedIn = await b.s.loginPassword('two@example.com', 'simorgh-on-the-alborz', b.req)
    assert.equal((await b.s.sessionUser(signedIn.token))?.id, two.me.id, 'the old password still signs in')
    await rejects(b.s.loginPassword('two@example.com', 'wrong-password-here', b.req), 'invalid_credentials')
    assert.equal((await b.s.listForPage('/dynasty/achaemenid', null)).length >= 1, true)
    // new rows continue after the old ones
    const fresh = await registered(b, 'three@example.com', 'a-brand-new-password', 'تازه‌وارد')
    assert.equal(fresh.me.id, admin.me.id + 1)
    await target.run("INSERT INTO admin_audit (action, at) VALUES ('y', 2)")
    assert.equal(Number((await target.get<{ n: number }>('SELECT MAX(id) AS n FROM admin_audit'))!.n), lastAudit + 1)

    // a second run does not pile rows on rows: it is refused, or replaces everything when asked to
    const again = await transfer(source, target, { probes })
    assert.equal(again.ok, false)
    assert.match(again.problems[0], /already holds rows/)
    assert.equal(Number((await target.get<{ n: number }>('SELECT COUNT(*) AS n FROM users'))!.n), 4, 'a refused run changes nothing')
    const replaced = await transfer(source, target, { probes, replace: true })
    assert.deepEqual(replaced.problems, [])
    assert.equal(Number((await target.get<{ n: number }>('SELECT COUNT(*) AS n FROM users'))!.n), 3)

    // a row PostgreSQL cannot take stops the whole move and leaves the target as it was
    await source.run("INSERT INTO page_titles (path, title, updated_at) VALUES ('/bad', 't', 'not-a-number')")
    const bad = await transfer(source, target, { probes, replace: true })
    assert.equal(bad.ok, false)
    assert.equal(bad.committed, false)
    assert.match(bad.problems[0], /page_titles/)
    assert.equal(Number((await target.get<{ n: number }>('SELECT COUNT(*) AS n FROM users'))!.n), 3, 'the failed run rolled back')
  } finally { fs.rmSync(dir, { recursive: true, force: true }) }
})

test('the memorial moves the same way, into its own schema', { skip: !PG_URL }, async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ih-transfer-'))
  try {
    const url = `file:${path.join(dir, 'engage.db')}`
    const repo = await sqliteRepo(url)
    await repo.candles.light('a1-1', 'm1', 1)
    await repo.candles.light('a1-1', 'm2', 2)
    const id = await repo.suggestions.create({ kind: 'source', personId: null, page: '/p', body: 'b', sourceUrl: null, createdAt: 5 })
    const env = pgTestEnv()
    const report = await transfer(await openStore(url, ENGAGE_MIGRATIONS), await openEngageStore(env) as PgStore)
    assert.deepEqual(report.problems, [])
    assert.equal(report.committed, true)
    const moved = await (await import('../memorial/sqlite')).openMemorialRepo(env)
    assert.equal(await moved.candles.total(), 2)
    assert.equal(await moved.candles.light('a1-1', 'm1', 9), false, 'the visitor marks came along')
    assert.equal(await moved.suggestions.create({ kind: 'source', personId: null, page: '/q', body: 'c', sourceUrl: null, createdAt: 6 }), id + 1)
  } finally { fs.rmSync(dir, { recursive: true, force: true }) }
})
