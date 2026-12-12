/* Upgrading a live comments.db: migrations are additive and run on first use (blue/green safe). */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { createStorage } from '../index'

test('sqlite: an existing c0001 database upgrades in place, and its readers count as verified', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ih-upgrade-'))
  const url = `file:${path.join(dir, 'c.db')}`
  const { createClient } = await import('@libsql/client')
  const { MIGRATIONS } = await import('./schema')
  const raw = createClient({ url })
  await raw.execute('CREATE TABLE schema_migrations (version TEXT PRIMARY KEY, applied_at TEXT NOT NULL)')
  for (const sql of MIGRATIONS[0].up.split(/;\s*\n/).map((x) => x.trim()).filter(Boolean)) await raw.execute(sql)
  await raw.execute("INSERT INTO schema_migrations VALUES ('c0001_comments', 'x')")
  await raw.execute("INSERT INTO users (email, created_at, last_login_at) VALUES ('old@example.com', 10, 20)")
  raw.close()
  const db = await createStorage({ driver: 'sqlite', url })
  const u = (await db.users.findByEmail('old@example.com'))!
  assert.equal(u.emailVerifiedAt, 20)
  assert.equal(u.profilePublic, true)
  db.close()
})

test('sqlite: a database at c0007 with rows in it gains the housekeeping indexes, keeps every row, and the deletes use them', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ih-upgrade-'))
  const url = `file:${path.join(dir, 'c.db')}`
  const { createClient } = await import('@libsql/client')
  const { MIGRATIONS } = await import('./schema')
  const before = MIGRATIONS.filter((m) => m.version < 'c0008')
  assert.equal(before.length, 7)
  const raw = createClient({ url })
  await raw.execute('CREATE TABLE schema_migrations (version TEXT PRIMARY KEY, applied_at TEXT NOT NULL)')
  for (const m of before) {
    for (const sql of m.up.split(/;\s*\n/).map((x) => x.trim()).filter(Boolean)) await raw.execute(sql)
    await raw.execute({ sql: "INSERT INTO schema_migrations VALUES (?, 'x')", args: [m.version] })
  }
  await raw.execute("INSERT INTO users (id, email, created_at) VALUES (1, 'old@example.com', 10)")
  await raw.execute("INSERT INTO sessions (id_hash, user_id, auth_method, created_at, expires_at, last_seen_at) VALUES ('h', 1, 'code', 10, 99, 10)")
  await raw.execute("INSERT INTO comments (page_path, user_id, body, status, created_at) VALUES ('/king/darius-i', 1, 'b', 'approved', 10)")
  await raw.execute("INSERT INTO passport_stamps VALUES (1, 'stamp', 10)")
  raw.close()

  const db = await createStorage({ driver: 'sqlite', url })
  assert.equal((await db.users.findByEmail('old@example.com'))!.id, 1)
  assert.equal((await db.sessions.listForUser(1)).length, 1)
  assert.equal((await db.comments.listVisible('/king/darius-i', null, 10)).length, 1)
  assert.deepEqual(await db.passport.list(1), [{ id: 'stamp', earnedAt: 10 }])
  db.close()

  const check = createClient({ url })
  const applied = (await check.execute('SELECT version FROM schema_migrations ORDER BY version')).rows.map((r) => String(r.version))
  assert.deepEqual(applied, MIGRATIONS.map((m) => m.version))
  const plan = async (sql: string) => (await check.execute(`EXPLAIN QUERY PLAN ${sql}`)).rows.map((r) => String(r.detail)).join(' / ')
  for (const [sql, index] of [
    ['DELETE FROM login_codes WHERE expires_at < 1', 'login_codes_expires'],
    ['DELETE FROM sessions WHERE expires_at < 1', 'sessions_expires'],
    ['DELETE FROM email_tokens WHERE expires_at < 1', 'email_tokens_expires'],
    ['DELETE FROM rate_events WHERE at < 1', 'rate_events_at'],
    ['DELETE FROM retention_sends WHERE claimed_at < 1', 'retention_sends_claimed'],
    ['SELECT * FROM comments ORDER BY created_at DESC, id DESC LIMIT 20 OFFSET 0', 'comments_created'],
    ['SELECT id FROM users u ORDER BY u.created_at DESC, u.id DESC LIMIT 20 OFFSET 0', 'users_created'],
  ]) assert.match(await plan(sql), new RegExp(`INDEX ${index}\\b`), sql)
  assert.equal((await check.execute('PRAGMA integrity_check')).rows[0].integrity_check, 'ok')
  check.close()
})

test('sqlite: opening the same database twice applies nothing twice', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ih-upgrade-'))
  const url = `file:${path.join(dir, 'c.db')}`
  const a = await createStorage({ driver: 'sqlite', url })
  const b = await createStorage({ driver: 'sqlite', url })
  await a.users.ensure('one@example.com', 1)
  assert.equal((await b.users.findByEmail('one@example.com'))!.email, 'one@example.com')
  a.close(); b.close()
})
