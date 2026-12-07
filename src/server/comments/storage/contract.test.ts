/* The storage contract, run against every registered adapter. A new adapter (MongoDB, Postgres, …)
 * is done when this file passes for it, unchanged. */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { ADAPTERS, DEFAULT_DRIVER, createStorage, selectedDriver, type DriverName, type NewBirthdayLookup, type NewComment, type Storage } from './index'

async function fresh(driver: DriverName): Promise<Storage> {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), `ih-contract-${driver}-`))
  return createStorage({ driver, url: `file:${path.join(dir, 'c.db')}` })
}

const comment = (over: Partial<NewComment> = {}): NewComment => ({
  pagePath: '/king/darius-i', anchor: 'a~1', quote: null, blockText: null, parentId: null, userId: 1, body: 'body',
  status: 'pending', isAdmin: false, locale: 'fa', createdAt: 1000, moderatedAt: null, moderatedBy: null, ipHash: null, ...over,
})

const lookup = (over: Partial<NewBirthdayLookup> = {}): NewBirthdayLookup => ({
  createdAt: 1000, calendar: 'jalali', month: 7, day: 15, year: null, jalaliMonth: 7, jalaliDay: 15, jalaliYear: null,
  gregorianMonth: 10, gregorianDay: 7, gregorianYear: null, userId: null, source: 'web', telegramUserId: null, device: 'mobile',
  os: 'Android', osVersion: '14', browser: 'Chrome', browserVersion: '131.0', userAgent: 'UA', language: 'fa-IR,fa;q=0.9',
  clientLanguage: 'fa-IR', tzOffset: 210, timeZone: 'Asia/Tehran', screenW: 412, screenH: 915, referrerHost: null, utmSource: null,
  utmMedium: null, utmCampaign: null, birthTime: null, birthTz: null, country: 'IR', ipHash: 'ip1', visitorHash: 'v1', path: '/birthday', ...over,
})

for (const driver of Object.keys(ADAPTERS) as DriverName[]) {
  test(`[${driver}] users: ensure is idempotent; updates persist; lookups`, async () => {
    const db = await fresh(driver)
    const a = await db.users.ensure('a@example.com', 10)
    const again = await db.users.ensure('a@example.com', 99)
    assert.equal(again.id, a.id)
    assert.equal(again.createdAt, 10)
    assert.deepEqual({ ...a, id: 0 }, { id: 0, email: 'a@example.com', displayName: null, passwordHash: null, blocked: false, createdAt: 10, lastLoginAt: null, username: null, emailVerifiedAt: null, bio: null, avatar: null, profilePublic: true, showReading: true })
    const b = await db.users.ensure('b@example.com', 11)
    assert.notEqual(b.id, a.id)
    await db.users.recordLogin(a.id, 50)
    await db.users.setPasswordHash(a.id, 'scrypt$x')
    await db.users.setDisplayName(a.id, 'علی')
    await db.users.setBlocked(a.id, true)
    const got = (await db.users.findById(a.id))!
    assert.equal(got.lastLoginAt, 50); assert.equal(got.passwordHash, 'scrypt$x'); assert.equal(got.displayName, 'علی'); assert.equal(got.blocked, true)
    assert.equal((await db.users.findByEmail('b@example.com'))!.id, b.id)
    assert.equal(await db.users.findByEmail('none@example.com'), null)
    assert.equal(await db.users.findById(9999), null)
    assert.deepEqual((await db.users.findByIds([b.id, a.id, 9999])).map((u) => u.id).sort(), [a.id, b.id].sort())
    assert.deepEqual(await db.users.findByIds([]), [])
    db.close()
  })

  test(`[${driver}] login codes: newest first, usable filter, attempts, single consume`, async () => {
    const db = await fresh(driver)
    const base = { email: 'a@example.com', codeHash: 'h', attempts: 0, consumedAt: null, ipHash: 'ip' }
    await db.codes.create({ ...base, id: 'c1', createdAt: 100, expiresAt: 700 })
    await db.codes.create({ ...base, id: 'c2', createdAt: 200, expiresAt: 800 })
    await db.codes.create({ ...base, id: 'other', email: 'b@example.com', createdAt: 300, expiresAt: 900 })
    assert.equal((await db.codes.latestUnconsumed('a@example.com'))!.id, 'c2')
    assert.deepEqual((await db.codes.findUsable('a@example.com', 150, 5, 5)).map((c) => c.id), ['c2', 'c1'])
    assert.deepEqual((await db.codes.findUsable('a@example.com', 750, 5, 5)).map((c) => c.id), ['c2'], 'expired excluded')
    assert.deepEqual((await db.codes.findUsable('a@example.com', 150, 5, 1)).map((c) => c.id), ['c2'], 'limit')
    await db.codes.incrementAttempts(['c1', 'c1'])
    assert.equal((await db.codes.findById('c1'))!.attempts, 1, 'each listed code counts once')
    for (let i = 0; i < 5; i++) await db.codes.incrementAttempts(['c2'])
    assert.deepEqual((await db.codes.findUsable('a@example.com', 150, 5, 5)).map((c) => c.id), ['c1'], 'attempt cap excluded')
    assert.equal(await db.codes.anyCreatedSince('a@example.com', 150), true)
    assert.equal(await db.codes.anyCreatedSince('a@example.com', 250), false)
    assert.equal(await db.codes.consume('c1', 500), true)
    assert.equal(await db.codes.consume('c1', 501), false, 'single use')
    assert.equal((await db.codes.findById('c1'))!.consumedAt, 500)
    await db.codes.consumeAllFor('a@example.com', 600)
    assert.equal(await db.codes.latestUnconsumed('a@example.com'), null)
    assert.equal((await db.codes.findById('c1'))!.consumedAt, 500, 'already consumed keeps its time')
    assert.equal((await db.codes.latestUnconsumed('b@example.com'))!.id, 'other')
    await db.codes.delete('other')
    assert.equal(await db.codes.findById('other'), null)
    await db.codes.deleteExpiredBefore(750)
    assert.equal(await db.codes.findById('c1'), null)
    assert.ok(await db.codes.findById('c2'))
    db.close()
  })

  test(`[${driver}] sessions: create, touch, delete, by user, expiry`, async () => {
    const db = await fresh(driver)
    const u = await db.users.ensure('a@example.com', 1)
    const s = { userId: u.id, authMethod: 'code', createdAt: 10, lastSeenAt: 10, deviceId: 'dev', userAgent: 'ua', ipHash: 'ip', persistent: true }
    await db.sessions.create({ ...s, idHash: 'h1', expiresAt: 100 })
    await db.sessions.create({ ...s, idHash: 'h2', expiresAt: 200 })
    assert.deepEqual(await db.sessions.findByIdHash('h1'), { ...s, idHash: 'h1', expiresAt: 100 })
    await db.sessions.touch('h1', 50, 500)
    assert.equal((await db.sessions.findByIdHash('h1'))!.expiresAt, 500)
    assert.equal((await db.sessions.findByIdHash('h1'))!.lastSeenAt, 50)
    await db.sessions.deleteExpired(300)
    assert.equal(await db.sessions.findByIdHash('h2'), null)
    await db.sessions.create({ ...s, idHash: 'h3', expiresAt: 900 })
    await db.sessions.delete('h3')
    assert.equal(await db.sessions.findByIdHash('h3'), null)
    await db.sessions.deleteForUser(u.id)
    assert.equal(await db.sessions.findByIdHash('h1'), null)
    db.close()
  })

  test(`[${driver}] rate limits: windowed counts per bucket, clear, prune`, async () => {
    const db = await fresh(driver)
    await db.rateLimits.hit(['x', 'y'], 100)
    await db.rateLimits.hit(['x'], 200)
    assert.equal(await db.rateLimits.count('x', 50), 2)
    assert.equal(await db.rateLimits.count('x', 100), 1, 'window is exclusive of its start')
    assert.equal(await db.rateLimits.count('y', 50), 1)
    await db.rateLimits.clear('x')
    assert.equal(await db.rateLimits.count('x', 0), 0)
    await db.rateLimits.pruneBefore(150)
    assert.equal(await db.rateLimits.count('y', 0), 0)
    await db.rateLimits.hit([], 1)
    db.close()
  })

  test(`[${driver}] comments: create, visibility, query order and filters, counts, pages, moderation, cascade delete`, async () => {
    const db = await fresh(driver)
    const a = await db.users.ensure('a@example.com', 1)
    const b = await db.users.ensure('b@example.com', 1)
    const c1 = await db.comments.create(comment({ userId: a.id, createdAt: 100, status: 'approved', quote: 'q', blockText: 'bt' }))
    const c2 = await db.comments.create(comment({ userId: b.id, createdAt: 200 }))
    const c3 = await db.comments.create(comment({ userId: a.id, createdAt: 300, parentId: c1, status: 'approved', isAdmin: true, moderatedAt: 300, moderatedBy: a.id }))
    const c4 = await db.comments.create(comment({ userId: a.id, createdAt: 400, pagePath: '/', status: 'rejected' }))
    assert.equal(new Set([c1, c2, c3, c4]).size, 4)
    const got = (await db.comments.findById(c3))!
    assert.deepEqual(got, { ...comment({ userId: a.id, createdAt: 300, parentId: c1, status: 'approved', isAdmin: true, moderatedAt: 300, moderatedBy: a.id }), editedAt: null, deletedAt: null, id: c3 })
    assert.equal(await db.comments.findById(9999), null)
    assert.deepEqual((await db.comments.findByIds([c3, c1])).map((c) => c.id).sort(), [c1, c3].sort())
    assert.deepEqual((await db.comments.listVisible('/king/darius-i', null, 50)).map((c) => c.id), [c1, c3])
    assert.deepEqual((await db.comments.listVisible('/king/darius-i', b.id, 50)).map((c) => c.id), [c1, c2, c3], "own pending, in time order")
    assert.deepEqual((await db.comments.listVisible('/king/darius-i', b.id, 2)).map((c) => c.id), [c1, c2])
    assert.deepEqual((await db.comments.query({ order: 'desc', limit: 10, offset: 0 })).map((c) => c.id), [c4, c3, c2, c1])
    assert.deepEqual((await db.comments.query({ order: 'asc', limit: 2, offset: 1 })).map((c) => c.id), [c2, c3])
    assert.deepEqual((await db.comments.query({ status: 'approved', pagePath: '/king/darius-i', order: 'asc', limit: 10, offset: 0 })).map((c) => c.id), [c1, c3])
    assert.equal(await db.comments.existsSince(b.id, 'body', 150), true)
    assert.equal(await db.comments.existsSince(b.id, 'body', 250), false)
    assert.equal(await db.comments.existsSince(b.id, 'other', 0), false)
    assert.deepEqual(await db.comments.countByStatus(), { pending: 1, approved: 2, rejected: 1 })
    assert.deepEqual(await db.comments.pages(10), [{ path: '/king/darius-i', total: 3, pending: 1 }, { path: '/', total: 1, pending: 0 }])
    assert.equal(await db.comments.setStatus(c2, 'approved', 500, a.id), true)
    assert.equal(await db.comments.setStatus(9999, 'approved', 500, a.id), false)
    const m = (await db.comments.findById(c2))!
    assert.equal(m.status, 'approved'); assert.equal(m.moderatedAt, 500); assert.equal(m.moderatedBy, a.id)
    assert.equal(await db.comments.delete(c1), true)
    assert.equal(await db.comments.findById(c3), null, 'replies go with their thread')
    assert.equal(await db.comments.delete(c1), false)
    assert.deepEqual(await db.comments.countByStatus(), { pending: 0, approved: 1, rejected: 1 })
    db.close()
  })

  test(`[${driver}] accounts: unverified create, verify, unique username and email, profile patch, delete cascades`, async () => {
    const db = await fresh(driver)
    const a = await db.users.createUnverified('a@example.com', 'آرش', 5)
    assert.equal(a.emailVerifiedAt, null); assert.equal(a.displayName, 'آرش')
    assert.equal((await db.users.createUnverified('a@example.com', 'other', 6)).id, a.id, 'existing row comes back')
    await db.users.markVerified(a.id, 7)
    await db.users.markVerified(a.id, 8)
    assert.equal((await db.users.findById(a.id))!.emailVerifiedAt, 7, 'first verification is kept')
    const b = await db.users.ensure('b@example.com', 9)
    assert.equal(await db.users.updateProfile(a.id, { username: 'arash', bio: 'سلام', avatar: 'simurgh', profilePublic: false, showReading: false }), true)
    assert.equal(await db.users.updateProfile(b.id, { username: 'arash' }), false, 'username is unique')
    const got = (await db.users.findByUsername('arash'))!
    assert.equal(got.id, a.id); assert.equal(got.bio, 'سلام'); assert.equal(got.avatar, 'simurgh'); assert.equal(got.profilePublic, false); assert.equal(got.showReading, false)
    assert.equal(await db.users.setEmail(b.id, 'a@example.com'), false, 'email is unique')
    assert.equal(await db.users.setEmail(b.id, 'b2@example.com'), true)
    const c = await db.comments.create(comment({ userId: a.id }))
    const reply = await db.comments.create(comment({ userId: b.id, parentId: c }))
    await db.reading.merge(a.id, [{ key: 'k', path: '/', title: 't', kind: 'page', percent: 10, updatedAt: 1, completedAt: null }])
    await db.favorites.add(a.id, 'figure', 'cyrus-ii', 1)
    await db.follows.follow(b.id, a.id, 1)
    await db.users.delete(a.id)
    assert.equal(await db.users.findById(a.id), null)
    assert.equal(await db.comments.findById(c), null)
    assert.equal(await db.comments.findById(reply), null, 'replies to a deleted account go with its threads')
    assert.deepEqual(await db.reading.list(a.id, 10), [])
    assert.deepEqual(await db.favorites.list(a.id), [])
    assert.deepEqual(await db.follows.counts(b.id), { followers: 0, following: 0 })
    db.close()
  })

  test(`[${driver}] email tokens: single use, latest per kind, delete, expiry`, async () => {
    const db = await fresh(driver)
    const u = await db.users.ensure('a@example.com', 1)
    const t = { kind: 'verify' as const, userId: u.id, email: u.email, payload: 'p', createdAt: 10, expiresAt: 100, consumedAt: null }
    await db.tokens.create({ ...t, idHash: 't1' })
    await db.tokens.create({ ...t, idHash: 't2', createdAt: 20 })
    await db.tokens.create({ ...t, idHash: 'r1', kind: 'reset' })
    assert.deepEqual(await db.tokens.findByHash('t1'), { ...t, idHash: 't1' })
    assert.equal((await db.tokens.latestFor(u.id, 'verify'))!.idHash, 't2')
    assert.equal(await db.tokens.consume('t2', 30), true)
    assert.equal(await db.tokens.consume('t2', 31), false)
    assert.equal((await db.tokens.latestFor(u.id, 'verify'))!.idHash, 't1')
    await db.tokens.deleteFor(u.id, 'verify')
    assert.equal(await db.tokens.findByHash('t1'), null)
    assert.ok(await db.tokens.findByHash('r1'))
    await db.tokens.deleteExpiredBefore(200)
    assert.equal(await db.tokens.findByHash('r1'), null)
    db.close()
  })

  test(`[${driver}] sessions: list for user, delete others, persistent flag`, async () => {
    const db = await fresh(driver)
    const u = await db.users.ensure('a@example.com', 1)
    const s = { userId: u.id, authMethod: 'password', createdAt: 10, expiresAt: 999, deviceId: null, userAgent: null, ipHash: null }
    await db.sessions.create({ ...s, idHash: 'a', lastSeenAt: 10, persistent: false })
    await db.sessions.create({ ...s, idHash: 'b', lastSeenAt: 20, persistent: true })
    await db.sessions.create({ ...s, idHash: 'c', lastSeenAt: 15, persistent: true })
    assert.deepEqual((await db.sessions.listForUser(u.id)).map((x) => x.idHash), ['b', 'c', 'a'])
    assert.equal((await db.sessions.findByIdHash('a'))!.persistent, false)
    await db.sessions.deleteOthers(u.id, 'c')
    assert.deepEqual((await db.sessions.listForUser(u.id)).map((x) => x.idHash), ['c'])
    db.close()
  })

  test(`[${driver}] comments: edit, soft delete, replies count, by user, likes`, async () => {
    const db = await fresh(driver)
    const a = await db.users.ensure('a@example.com', 1)
    const b = await db.users.ensure('b@example.com', 1)
    const c1 = await db.comments.create(comment({ userId: a.id, createdAt: 100, status: 'approved' }))
    const c2 = await db.comments.create(comment({ userId: a.id, createdAt: 200, status: 'pending' }))
    await db.comments.create(comment({ userId: b.id, createdAt: 300, parentId: c1, status: 'approved' }))
    assert.equal(await db.comments.update(c1, { body: 'edited', status: 'pending', editedAt: 400 }), true)
    const e = (await db.comments.findById(c1))!
    assert.equal(e.body, 'edited'); assert.equal(e.status, 'pending'); assert.equal(e.editedAt, 400)
    assert.equal(await db.comments.countReplies(c1), 1)
    assert.deepEqual((await db.comments.listByUser(a.id, { limit: 10, offset: 0 })).map((c) => c.id), [c2, c1])
    assert.deepEqual((await db.comments.listByUser(a.id, { status: 'pending', limit: 1, offset: 1 })).map((c) => c.id), [c1])
    assert.equal(await db.comments.countByUser(a.id), 2)
    await db.comments.setStatus(c1, 'approved', 500, a.id)
    assert.deepEqual((await db.comments.recentByUsers([a.id, b.id], 10)).map((c) => c.userId), [b.id, a.id])
    assert.equal(await db.likes.toggle(c1, b.id, 1), true)
    assert.equal(await db.likes.toggle(c1, a.id, 1), true)
    assert.equal(await db.likes.toggle(c1, a.id, 2), false)
    assert.equal((await db.likes.counts([c1, c2])).get(c1), 1)
    assert.deepEqual([...await db.likes.likedBy(b.id, [c1, c2])], [c1])
    assert.equal(await db.comments.softDelete(c1, 600), true)
    const d = (await db.comments.findById(c1))!
    assert.equal(d.body, ''); assert.equal(d.deletedAt, 600)
    assert.equal(await db.comments.countByUser(a.id), 1, 'removed comments are not counted')
    db.close()
  })

  test(`[${driver}] reading: merge keeps the furthest point and the first completion`, async () => {
    const db = await fresh(driver)
    const u = await db.users.ensure('a@example.com', 1)
    const e = { key: 'king:cyrus-ii', path: '/king/cyrus-ii', title: 'کوروش', kind: 'king', percent: 40, updatedAt: 100, completedAt: null }
    await db.reading.merge(u.id, [e, { ...e, key: 'king:darius-i', path: '/king/darius-i', updatedAt: 50 }])
    await db.reading.merge(u.id, [{ ...e, percent: 20, updatedAt: 200, title: 'کوروش بزرگ' }])
    await db.reading.merge(u.id, [{ ...e, percent: 100, updatedAt: 150, completedAt: 150 }])
    await db.reading.merge(u.id, [{ ...e, percent: 100, updatedAt: 160, completedAt: 160 }])
    const [first, second] = await db.reading.list(u.id, 10)
    assert.equal(first.key, 'king:cyrus-ii'); assert.equal(first.percent, 100); assert.equal(first.updatedAt, 200)
    assert.equal(first.title, 'کوروش بزرگ', 'the newest title wins'); assert.equal(first.completedAt, 150)
    assert.equal(second.key, 'king:darius-i')
    assert.deepEqual(await db.reading.count(u.id), { started: 2, completed: 1 })
    await db.reading.clear(u.id)
    assert.deepEqual(await db.reading.count(u.id), { started: 0, completed: 0 })
    db.close()
  })

  test(`[${driver}] favorites and follows`, async () => {
    const db = await fresh(driver)
    const a = await db.users.ensure('a@example.com', 1)
    const b = await db.users.ensure('b@example.com', 1)
    await db.favorites.add(a.id, 'figure', 'cyrus-ii', 10)
    await db.favorites.add(a.id, 'figure', 'cyrus-ii', 11)
    await db.favorites.add(a.id, 'figure', 'darius-i', 20)
    assert.deepEqual((await db.favorites.list(a.id)).map((f) => f.slug), ['darius-i', 'cyrus-ii'])
    await db.favorites.remove(a.id, 'figure', 'darius-i')
    assert.deepEqual((await db.favorites.recentByUsers([a.id], 5)).map((f) => [f.userId, f.slug]), [[a.id, 'cyrus-ii']])
    await db.follows.follow(a.id, b.id, 1)
    await db.follows.follow(a.id, b.id, 2)
    assert.equal(await db.follows.isFollowing(a.id, b.id), true)
    assert.equal(await db.follows.isFollowing(b.id, a.id), false)
    assert.deepEqual(await db.follows.counts(b.id), { followers: 1, following: 0 })
    assert.deepEqual(await db.follows.following(a.id, 10), [b.id])
    assert.deepEqual(await db.follows.followers(b.id, 10), [a.id])
    await db.follows.unfollow(a.id, b.id)
    assert.deepEqual(await db.follows.counts(a.id), { followers: 0, following: 0 })
    db.close()
  })


  test(`[${driver}] users: admin list is newest first, searchable, paginated, and never returns secrets`, async () => {
    const db = await fresh(driver)
    const early = await db.users.ensure('early@example.com', 100)
    const mid = await db.users.ensure('mid@example.com', 200)
    const late = await db.users.ensure('late@example.com', 300)
    await db.users.setDisplayName(mid.id, 'شیرین')
    await db.users.updateProfile(late.id, { username: 'latebird' })
    await db.users.setPasswordHash(late.id, 'scrypt$secret-hash')
    await db.users.setBlocked(early.id, true)
    await db.users.markVerified(mid.id, 250)
    await db.sessions.create({
      idHash: 'sess-old', userId: mid.id, authMethod: 'code', createdAt: 210, expiresAt: 9e12, lastSeenAt: 220,
      deviceId: 'dev', userAgent: 'SecretUA/1.0', ipHash: 'ip-secret', persistent: true,
    })
    await db.sessions.create({
      idHash: 'sess-new', userId: mid.id, authMethod: 'password', createdAt: 260, expiresAt: 9e12, lastSeenAt: 280,
      deviceId: 'dev2', userAgent: 'OtherUA', ipHash: 'ip-secret-2', persistent: true,
    })
    const all = await db.users.listForAdmin({ limit: 50, offset: 0 })
    assert.deepEqual(all.map((u) => u.email), ['late@example.com', 'mid@example.com', 'early@example.com'])
    const dumped = JSON.stringify(all)
    assert.equal(dumped.includes('scrypt$secret-hash'), false)
    assert.equal(dumped.includes('ip-secret'), false)
    assert.equal(dumped.includes('SecretUA'), false)
    assert.equal(dumped.includes('sess-'), false)
    assert.ok(!all.some((u) => 'passwordHash' in u))
    const midRow = all.find((u) => u.email === 'mid@example.com')!
    assert.equal(midRow.displayName, 'شیرین')
    assert.equal(midRow.lastSeenAt, 280)
    assert.equal(midRow.lastAuthMethod, 'password')
    assert.equal(midRow.emailVerifiedAt, 250)
    assert.equal(all.find((u) => u.email === 'early@example.com')!.blocked, true)
    assert.equal(all.find((u) => u.email === 'late@example.com')!.username, 'latebird')
    assert.equal(all.find((u) => u.email === 'late@example.com')!.lastSeenAt, null)
    assert.equal(await db.users.countForAdmin(), 3)
    assert.equal(await db.users.countForAdmin({ createdSince: 200 }), 2)
    assert.equal(await db.users.countForAdmin({ createdSince: 250 }), 1)
    const named = await db.users.listForAdmin({ search: 'شیرین', limit: 50, offset: 0 })
    assert.deepEqual(named.map((u) => u.email), ['mid@example.com'])
    const byUser = await db.users.listForAdmin({ search: 'latebird', limit: 50, offset: 0 })
    assert.deepEqual(byUser.map((u) => u.email), ['late@example.com'])
    const byMail = await db.users.listForAdmin({ search: 'EARLY@', limit: 50, offset: 0 })
    assert.deepEqual(byMail.map((u) => u.email), ['early@example.com'])
    const page1 = await db.users.listForAdmin({ limit: 2, offset: 0 })
    const page2 = await db.users.listForAdmin({ limit: 2, offset: 2 })
    assert.deepEqual(page1.map((u) => u.email), ['late@example.com', 'mid@example.com'])
    assert.deepEqual(page2.map((u) => u.email), ['early@example.com'])
    assert.equal(await db.users.countForAdmin({ search: 'example.com' }), 3)
    db.close()
  })

  test(`[${driver}] ai cache: read until it expires, overwrite by key, prune the expired`, async () => {
    const db = await fresh(driver)
    await db.aiCache.put({ key: 'k', useCase: 'u', value: 'one', createdAt: 1, expiresAt: 100 })
    assert.equal(await db.aiCache.get('k', 50), 'one')
    assert.equal(await db.aiCache.get('k', 100), null)
    await db.aiCache.put({ key: 'k', useCase: 'u', value: 'two', createdAt: 2, expiresAt: 200 })
    assert.equal(await db.aiCache.get('k', 150), 'two')
    await db.aiCache.put({ key: 'old', useCase: 'u', value: 'x', createdAt: 1, expiresAt: 10 })
    assert.equal(await db.aiCache.pruneBefore(150), 1)
    assert.equal(await db.aiCache.get('missing', 0), null)
    db.close()
  })

  test(`[${driver}] birthdays: store, share once per owner, count, group and page`, async () => {
    const db = await fresh(driver)
    const a = await db.birthdays.create(lookup())
    const b = await db.birthdays.create(lookup({ createdAt: 2000, calendar: 'gregorian', month: 10, day: 7, year: 1991, jalaliYear: 1370, gregorianYear: 1991, visitorHash: 'v2', device: 'desktop', os: 'Windows', country: null }))
    await db.birthdays.create(lookup({ createdAt: 3000, jalaliMonth: 1, jalaliDay: 1, visitorHash: null, ipHash: 'ip9', source: 'telegram_miniapp', telegramUserId: 42 }))
    assert.notEqual(a, b)
    assert.equal(await db.birthdays.markShared(a, 'someone-else', 5000, 'copy'), false)
    assert.equal(await db.birthdays.markShared(a, 'v1', 5000, 'web_share'), true)
    assert.equal(await db.birthdays.markShared(a, 'v1', 6000, 'copy'), true)
    const [newest, , oldest] = await db.birthdays.list({ limit: 10, offset: 0 })
    assert.equal(newest.telegramUserId, 42)
    assert.deepEqual([oldest.id, oldest.sharedAt, oldest.shareMethod, oldest.tzOffset, oldest.year, oldest.os], [a, 5000, 'web_share', 210, null, 'Android'])
    assert.deepEqual((await db.birthdays.list({ limit: 1, offset: 1 })).map((r) => r.id), [b])
    assert.equal(await db.birthdays.count(), 3)
    assert.equal(await db.birthdays.count({ since: 2000 }), 2)
    assert.equal(await db.birthdays.count({ shared: true }), 1)
    assert.equal(await db.birthdays.count({ withYear: true }), 1)
    assert.equal(await db.birthdays.count({ signedIn: true }), 0)
    assert.equal(await db.birthdays.countVisitors(), 3)
    assert.deepEqual(await db.birthdays.breakdown('birthday', { limit: 5 }), [{ value: '07-15', count: 2 }, { value: '01-01', count: 1 }])
    assert.deepEqual(await db.birthdays.breakdown('country', { limit: 5 }), [{ value: 'IR', count: 2 }, { value: null, count: 1 }])
    assert.deepEqual(await db.birthdays.breakdown('jalaliMonth', { limit: 1 }), [{ value: '7', count: 2 }])
    assert.deepEqual(await db.birthdays.breakdown('language', { limit: 5 }), [{ value: 'fa', count: 3 }])
    assert.deepEqual(await db.birthdays.breakdown('createdDay', { limit: 5 }), [{ value: '1970-01-01', count: 3 }])
    assert.deepEqual(await db.birthdays.breakdown('device', { since: 2500, limit: 5 }), [{ value: 'mobile', count: 1 }])
    db.close()
  })

  test(`[${driver}] secrets: first writer wins`, async () => {
    const db = await fresh(driver)
    assert.equal(await db.secrets.getOrCreate('auth', 'one'), 'one')
    assert.equal(await db.secrets.getOrCreate('auth', 'two'), 'one')
    db.close()
  })
}

test('the driver is chosen in one place: DEFAULT_DRIVER, overridable by COMMENTS_DB_DRIVER', async () => {
  assert.equal(DEFAULT_DRIVER, 'sqlite')
  assert.equal(selectedDriver({}), DEFAULT_DRIVER)
  assert.equal(selectedDriver({ COMMENTS_DB_DRIVER: 'memory' }), 'memory')
  assert.throws(() => selectedDriver({ COMMENTS_DB_DRIVER: 'oracle' }), /Unknown COMMENTS_DB_DRIVER/)
  assert.equal((await createStorage({ env: { COMMENTS_DB_DRIVER: 'memory' } })).driver, 'memory')
})

test('no SQL and no database client outside the storage adapters', () => {
  const root = path.resolve(import.meta.dirname, '../..')
  const walk = (d: string): string[] => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(d, e.name)
    return e.isDirectory() ? walk(p) : /\.tsx?$/.test(e.name) ? [p] : []
  })
  const adapters = path.join(root, 'comments', 'storage', 'sqlite') + path.sep
  const sql = /\b(SELECT\s+[\w*]|INSERT\s+INTO|UPDATE\s+\w+\s+SET|DELETE\s+FROM|CREATE\s+TABLE)/
  const offenders = [...walk(path.join(root, 'comments')), path.join(root, 'commentsApi.ts')]
    .filter((f) => !f.startsWith(adapters))
    .filter((f) => { const t = fs.readFileSync(f, 'utf8'); return sql.test(t) || /@libsql\/client|['"]\.\/storage\/sqlite/.test(t) })
    .map((f) => path.relative(root, f))
  assert.deepEqual(offenders, [])
})
