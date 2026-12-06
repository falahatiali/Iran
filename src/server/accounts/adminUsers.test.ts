import assert from 'node:assert/strict'
import { test } from 'node:test'
import { eachDriver, registered, rejects, setup } from './testkit'
import { ADMIN_TIMEZONE, startOfDayInZone } from './adminUsers'

const DAY = 86_400_000

test('start of the calendar day in Asia/Tehran', () => {
  // 4 December 2026, 12:00 UTC is 15:30 in Tehran; midnight that morning is 3:30 behind UTC, i.e. 20:30 on the 3rd UTC.
  const noonUtc = Date.UTC(2026, 11, 4, 12)
  assert.equal(startOfDayInZone(noonUtc, ADMIN_TIMEZONE), Date.UTC(2026, 11, 3, 20, 30))
  assert.equal(startOfDayInZone(Date.UTC(2026, 11, 3, 20, 30), ADMIN_TIMEZONE), Date.UTC(2026, 11, 3, 20, 30))
  assert.equal(startOfDayInZone(Date.UTC(2026, 11, 3, 20, 29), ADMIN_TIMEZONE), Date.UTC(2026, 11, 2, 20, 30))
})

eachDriver((test, driver) => {
  test('listRegisteredUsers rejects a stranger and a signed-in reader', async () => {
    const t = await setup(driver)
    const reader = await registered(t)
    await rejects(t.s.listRegisteredUsers(null, {}), 'unauthorized')
    await rejects(t.s.listRegisteredUsers(reader.me, {}), 'forbidden')
  })

  test('listRegisteredUsers returns the needed columns, newest first, and never secrets', async () => {
    const t = await setup(driver)
    const first = await registered(t, 'old@example.com', 'cypress-of-kashmar', 'آرش')
    t.tick(DAY)
    const mid = await registered(t, 'mid@example.com', 'cypress-of-kashmar', 'شیرین')
    t.tick(DAY)
    const admin = await registered(t, 'admin@example.com', 'cypress-of-kashmar', 'مدیر')
    const list = await t.s.listRegisteredUsers(admin.me, {})
    assert.deepEqual(list.items.map((u) => u.email), ['admin@example.com', 'mid@example.com', 'old@example.com'])
    assert.equal(list.total, 3)
    assert.equal(list.stats.total, 3)
    assert.equal(list.limit, 25)
    assert.equal(list.offset, 0)
    const row = list.items.find((u) => u.email === 'mid@example.com')!
    assert.equal(row.displayName, 'شیرین')
    assert.equal(row.isAdmin, false)
    assert.ok(row.username)
    assert.equal(row.blocked, false)
    assert.ok(row.createdAt)
    assert.ok(row.lastLoginAt)
    assert.ok(row.emailVerifiedAt)
    assert.ok(row.lastSeenAt)
    assert.equal(row.lastAuthMethod, 'link')
    assert.equal(list.items.find((u) => u.email === 'admin@example.com')!.isAdmin, true)
    const dumped = JSON.stringify(list)
    assert.equal(/passwordHash|idHash|ipHash|userAgent|scrypt/i.test(dumped), false)
    assert.ok(!list.items.some((u) => 'passwordHash' in u))
    void first
    void mid
  })

  test('listRegisteredUsers search, pagination and period counts', async () => {
    const t = await setup(driver)
    // clock starts 4 Dec 2026 12:00 UTC; walk back 40 days, then forward so "today" has the last sign-up
    t.tick(-40 * DAY)
    await registered(t, 'ancient@example.com', 'cypress-of-kashmar', 'کهن')
    t.tick(20 * DAY) // 20 days ago
    await registered(t, 'month@example.com', 'cypress-of-kashmar', 'ماهی')
    t.tick(13 * DAY) // 7 days ago
    await registered(t, 'week@example.com', 'cypress-of-kashmar', 'هفتگی')
    t.tick(7 * DAY) // today
    const admin = await registered(t, 'admin@example.com', 'cypress-of-kashmar', 'مدیر امروز')
    const list = await t.s.listRegisteredUsers(admin.me, {})
    assert.equal(list.stats.total, 4)
    assert.equal(list.stats.today, 1)
    assert.equal(list.stats.last7d, 2, 'the one from 7 days ago is inside a 7-day window from now, plus today')
    assert.equal(list.stats.last30d, 3)
    const page = await t.s.listRegisteredUsers(admin.me, { limit: 2, offset: 0 })
    assert.equal(page.total, 4)
    assert.equal(page.limit, 2)
    assert.deepEqual(page.items.map((u) => u.email), ['admin@example.com', 'week@example.com'])
    const page2 = await t.s.listRegisteredUsers(admin.me, { limit: 2, offset: 2 })
    assert.deepEqual(page2.items.map((u) => u.email), ['month@example.com', 'ancient@example.com'])
    const named = await t.s.listRegisteredUsers(admin.me, { search: 'هفتگی' })
    assert.equal(named.total, 1)
    assert.equal(named.stats.total, 4, 'period totals stay unfiltered')
    assert.deepEqual(named.items.map((u) => u.email), ['week@example.com'])
    const mailed = await t.s.listRegisteredUsers(admin.me, { search: 'MONTH@' })
    assert.deepEqual(mailed.items.map((u) => u.email), ['month@example.com'])
    const none = await t.s.listRegisteredUsers(admin.me, { search: 'نیست-این-نام' })
    assert.equal(none.total, 0)
    assert.deepEqual(none.items, [])
  })
})
