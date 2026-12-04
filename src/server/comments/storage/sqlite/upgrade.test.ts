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
