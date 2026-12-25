/* The backup is only worth having if a restore brings the readers' data back; these tests do the whole round trip
 * through the real comments store. */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { createStorage } from '../comments/storage'
import { backupConfig, listBackups, parseBackupName, restoreBackup, runBackups, verifyDatabase } from './backup'
import { dbFilePath, readerDbUrl } from './paths'

const DAY = 24 * 3600_000
const T0 = Date.UTC(2026, 11, 12, 1, 30, 0)

function place() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ih-backup-'))
  const file = path.join(root, 'comments.db')
  return { root, file, url: `file:${file}`, dir: path.join(root, 'backups'), sources: [{ name: 'comments', file }] }
}

test('backup then restore: accounts, comments and stamps come back exactly, after the live file is lost', async () => {
  const p = place()
  const db = await createStorage({ driver: 'sqlite', url: p.url })
  const u = await db.users.ensure('reader@example.com', 10)
  await db.comments.create({
    pagePath: '/king/cyrus-ii', anchor: '', quote: null, blockText: null, parentId: null, userId: u.id, body: 'درود بر کوروش', status: 'approved',
    isAdmin: false, locale: 'fa', createdAt: 20, moderatedAt: null, moderatedBy: null, ipHash: null,
  })
  await db.passport.merge(u.id, [{ id: 'achaemenid', earnedAt: 30 }])

  // taken while the store is open and its last writes are still in the write-ahead log
  const [done] = await runBackups({ dir: p.dir, sources: p.sources, keep: 14, now: () => T0 })
  assert.equal(done.status, 'done')
  assert.ok(done.status === 'done' && done.bytes > 0)
  assert.equal(path.basename((done as { file: string }).file), 'comments-20261212T013000Z.db')
  assert.equal(await verifyDatabase((done as { file: string }).file), 'ok')

  // what is written after the backup is not in it
  await db.users.ensure('later@example.com', 40)
  db.close()

  // the disaster: the live database is overwritten with rubbish
  fs.writeFileSync(p.file, 'not a database')
  fs.rmSync(`${p.file}-wal`, { force: true })
  fs.rmSync(`${p.file}-shm`, { force: true })
  assert.notEqual(await verifyDatabase(p.file), 'ok')

  const { setAside } = await restoreBackup({ backup: (done as { file: string }).file, target: p.file, now: () => T0 + 1000 })
  assert.ok(setAside && fs.existsSync(setAside), 'the replaced file is kept aside, not deleted')

  const back = await createStorage({ driver: 'sqlite', url: p.url })
  const again = (await back.users.findByEmail('reader@example.com'))!
  assert.equal(again.id, u.id)
  assert.equal((await back.comments.listVisible('/king/cyrus-ii', null, 10))[0].body, 'درود بر کوروش')
  assert.deepEqual(await back.passport.list(u.id), [{ id: 'achaemenid', earnedAt: 30 }])
  assert.equal(await back.users.findByEmail('later@example.com'), null)
  // and the restored database is a working one: it takes new writes
  await back.users.ensure('new@example.com', 50)
  assert.equal((await back.users.findByEmail('new@example.com'))!.email, 'new@example.com')
  back.close()
})

test('backup: only the newest copies stay, per database, and other files in the folder are never touched', async () => {
  const p = place()
  const other = path.join(p.root, 'engage.db')
  for (const url of [p.url, `file:${other}`]) (await createStorage({ driver: 'sqlite', url })).close()
  fs.mkdirSync(p.dir, { recursive: true })
  fs.writeFileSync(path.join(p.dir, 'notes.txt'), 'mine')
  const sources = [...p.sources, { name: 'engage', file: other }]
  for (let day = 0; day < 5; day++) {
    const out = await runBackups({ dir: p.dir, sources, keep: 3, now: () => T0 + day * DAY })
    assert.deepEqual(out.map((o) => o.status), ['done', 'done'])
  }
  const left = listBackups(p.dir)
  assert.equal(left.length, 6)
  assert.deepEqual(left.filter((b) => b.name === 'comments').map((b) => b.at), [4, 3, 2].map((d) => T0 + d * DAY))
  assert.deepEqual(left.filter((b) => b.name === 'engage').map((b) => b.at), [4, 3, 2].map((d) => T0 + d * DAY))
  assert.equal(fs.readFileSync(path.join(p.dir, 'notes.txt'), 'utf8'), 'mine')
})

test('backup: a second run on the same night (the other container, a restart) copies nothing', async () => {
  const p = place()
  ;(await createStorage({ driver: 'sqlite', url: p.url })).close()
  const opts = { dir: p.dir, sources: p.sources, keep: 14, minAgeMs: 20 * 3600_000 }
  assert.equal((await runBackups({ ...opts, now: () => T0 }))[0].status, 'done')
  assert.deepEqual(await runBackups({ ...opts, now: () => T0 + 3600_000 }), [{ name: 'comments', status: 'skipped', reason: 'recent' }])
  assert.equal((await runBackups({ ...opts, now: () => T0 + DAY }))[0].status, 'done')
  assert.equal(listBackups(p.dir).length, 2)
})

test('backup: a database that does not exist yet is skipped; a broken one fails and leaves no file behind', async () => {
  const p = place()
  assert.deepEqual(await runBackups({ dir: p.dir, sources: p.sources, keep: 14, now: () => T0 }), [{ name: 'comments', status: 'skipped', reason: 'no-database' }])
  fs.writeFileSync(p.file, 'not a database at all, just text that is long enough to look like a page')
  const [out] = await runBackups({ dir: p.dir, sources: p.sources, keep: 14, now: () => T0 })
  assert.equal(out.status, 'failed')
  assert.deepEqual(fs.readdirSync(p.dir), [])
})

test('restore: a damaged backup is refused and the live database is left as it is', async () => {
  const p = place()
  const db = await createStorage({ driver: 'sqlite', url: p.url })
  await db.users.ensure('safe@example.com', 1)
  db.close()
  const bad = path.join(p.root, 'comments-20261212T013000Z.db')
  fs.writeFileSync(bad, 'rubbish')
  await assert.rejects(restoreBackup({ backup: bad, target: p.file }), /integrity/)
  const still = await createStorage({ driver: 'sqlite', url: p.url })
  assert.equal((await still.users.findByEmail('safe@example.com'))!.email, 'safe@example.com')
  still.close()
})

test('backup names: only our own pattern is a backup', () => {
  assert.deepEqual(parseBackupName('comments-20261212T013000Z.db'), { name: 'comments', at: T0 })
  for (const f of ['comments.db', 'comments-20261212T013000Z.db.tmp-12', 'comments-2026.db', '../x-20261212T013000Z.db', 'notes.txt']) assert.equal(parseBackupName(f), null, f)
})

test('backup config: on in production, off elsewhere and when asked; the folder sits next to the readers\' databases', () => {
  const prod = backupConfig({ NODE_ENV: 'production', DATABASE_URL: 'file:/data/iran.db' })
  assert.equal(prod.enabled, true)
  assert.equal(prod.dir, '/data/backups')
  assert.equal(prod.keep, 14)
  assert.deepEqual(prod.sources, [{ name: 'comments', file: '/data/comments.db' }, { name: 'engage', file: '/data/engage.db' }])
  assert.equal(backupConfig({ NODE_ENV: 'production', DATABASE_URL: 'file:/data/iran.db', DB_BACKUP: 'off' }).enabled, false)
  // in PostgreSQL the readers' data has its own dump; a copy of the idle SQLite files would only mislead
  assert.equal(backupConfig({ NODE_ENV: 'production', DATABASE_URL: 'file:/data/iran.db', DB_CONNECTION: 'pgsql', DB_PASSWORD: 'x' }).enabled, false)
  assert.equal(backupConfig({ NODE_ENV: 'development' }).enabled, false)
  assert.equal(backupConfig({ NODE_ENV: 'development', DB_BACKUP: 'on' }).enabled, true)
  const custom = backupConfig({ NODE_ENV: 'production', DATABASE_URL: 'file:/data/iran.db', DB_BACKUP_DIR: '/mnt/b', DB_BACKUP_KEEP: '30' })
  assert.deepEqual([custom.dir, custom.keep], ['/mnt/b', 30])
  assert.equal(backupConfig({ NODE_ENV: 'production', DB_BACKUP_KEEP: '0' }).keep, 14)
  // a remote or in-memory database is not a file to copy
  assert.deepEqual(backupConfig({ NODE_ENV: 'production', COMMENTS_DATABASE_URL: 'libsql://x.example', ENGAGE_DATABASE_URL: ':memory:' }).sources, [])
})

test('database paths: next to the content database unless told otherwise', () => {
  assert.equal(readerDbUrl('comments', { DATABASE_URL: 'file:/data/iran.db' }), 'file:/data/comments.db')
  assert.equal(readerDbUrl('engage', { DATABASE_URL: 'file:/data/iran.db' }), 'file:/data/engage.db')
  assert.equal(readerDbUrl('comments', { DATABASE_URL: 'file:/data/iran.db', COMMENTS_DATABASE_URL: 'file:/x/c.db' }), 'file:/x/c.db')
  assert.equal(readerDbUrl('engage', {}), `file:${path.resolve(process.cwd(), 'data/engage.db')}`)
  assert.equal(dbFilePath('file:/data/comments.db'), '/data/comments.db')
  assert.equal(dbFilePath('file::memory:'), null)
  assert.equal(dbFilePath('libsql://x.example'), null)
})
