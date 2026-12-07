import assert from 'node:assert/strict'
import { test } from 'node:test'
import { eachDriver, registered, rejects, setup } from '../accounts/testkit'
import { BIRTHDAY_LIMITS, cleanClientFacts, toCsv } from './lookups'

const ANDROID = 'Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'
const facts = (over: Record<string, unknown> = {}) => ({ ip: '203.0.113.7', userAgent: ANDROID, deviceId: 'dev-aaaaaaaaaaaaaaaaaaaa', acceptLanguage: 'fa-IR,fa;q=0.9,en;q=0.8', country: 'ir', ...over })
const mehr15 = { calendar: 'jalali', m: 7, d: 15 }

test('client facts are checked and trimmed; nothing malformed survives', () => {
  const c = cleanClientFacts({
    tzOffset: 210, timeZone: 'Asia/Tehran', screenW: 412, screenH: 915, touch: true, lang: 'fa-IR',
    referrer: 'https://t.co/abc?x=1', utmSource: 'telegram', utmMedium: 'channel', utmCampaign: 'yalda 1405', path: '/birthday',
  })
  assert.deepEqual(c, { tzOffset: 210, timeZone: 'Asia/Tehran', screenW: 412, screenH: 915, touch: true, clientLanguage: 'fa-IR', referrerHost: 't.co', utmSource: 'telegram', utmMedium: 'channel', utmCampaign: 'yalda 1405', path: '/birthday' })
  const bad = cleanClientFacts({ tzOffset: 99999, timeZone: '<script>', screenW: -1, lang: 'x'.repeat(50), referrer: 'javascript:alert(1)', utmSource: '<b>', path: 'https://evil' })
  assert.deepEqual(Object.values(bad).filter((v) => v !== null && v !== false), [])
  assert.deepEqual(Object.values(cleanClientFacts(null)).filter((v) => v !== null && v !== false), [])
})

test('CSV never starts a cell with a formula and quotes what needs quoting', () => {
  const csv = toCsv([{ id: 1, createdAt: 0, calendar: 'jalali', month: 7, day: 15, year: null, jalali: '07/15', gregorian: '10-07', birthTime: null, birthTz: null, userId: null, source: 'web', telegramUserId: null, device: 'mobile', os: '=cmd', osVersion: null, browser: 'a,b', browserVersion: null, language: 'fa', clientLanguage: null, tzOffset: 210, timeZone: null, screen: null, referrerHost: null, utm: null, country: 'IR', visitor: null, path: '/birthday', sharedAt: null, shareMethod: null }])
  const [head, row] = csv.trim().split('\r\n')
  assert.match(head, /^id,createdAt,calendar/)
  assert.match(row, /,'=cmd,/)
  assert.match(row, /,"a,b",/)
  assert.match(row, /1970-01-01T00:00:00.000Z/)
})

eachDriver((test, driver) => {
  test('a lookup stores both calendars, the parsed device, hashes instead of IP and cookie, and the signed-in reader', async () => {
    const t = await setup(driver)
    const reader = await registered(t)
    const r = await t.s.recordBirthdayLookup(reader.me, { birthday: { calendar: 'gregorian', y: 1991, m: 10, d: 7 }, client: { tzOffset: 210, screenW: 412, screenH: 915, path: '/birthday' } }, facts())
    assert.ok(r.id)
    const [row] = await t.storage.birthdays.list({ limit: 5, offset: 0 })
    assert.deepEqual([row.calendar, row.month, row.day, row.year], ['gregorian', 10, 7, 1991])
    assert.deepEqual([row.jalaliYear, row.jalaliMonth, row.jalaliDay], [1370, 7, 15])
    assert.deepEqual([row.device, row.os, row.osVersion, row.browser], ['mobile', 'Android', '14', 'Chrome'])
    assert.deepEqual([row.userId, row.source, row.country, row.telegramUserId, row.tzOffset, row.screenW], [reader.me.id, 'web', 'IR', null, 210, 412])
    assert.ok(row.ipHash && !row.ipHash.includes('203.0.113.7'))
    assert.ok(row.visitorHash && row.visitorHash !== row.ipHash && !row.visitorHash.includes('dev-'))
    assert.equal(row.language, 'fa-IR,fa;q=0.9,en;q=0.8')
  })

  test('a Telegram lookup keeps the verified Telegram id; bots and bad dates are not stored', async () => {
    const t = await setup(driver)
    await t.s.recordBirthdayLookup(null, { birthday: mehr15, source: 'telegram_miniapp' }, facts({ telegramUserId: 777 }))
    assert.deepEqual(await t.s.recordBirthdayLookup(null, { birthday: mehr15 }, facts({ userAgent: 'Googlebot/2.1' })), { id: null })
    await rejects(t.s.recordBirthdayLookup(null, { birthday: { calendar: 'jalali', m: 7, d: 31 } }, facts()), 'invalid_input')
    const rows = await t.storage.birthdays.list({ limit: 5, offset: 0 })
    assert.equal(rows.length, 1)
    assert.deepEqual([rows[0].source, rows[0].telegramUserId, rows[0].year, rows[0].gregorianMonth], ['telegram_miniapp', 777, null, 10])
  })

  test('one visitor is capped per hour, silently', async () => {
    const t = await setup(driver)
    for (let i = 0; i < BIRTHDAY_LIMITS.perVisitorHour; i++) assert.ok((await t.s.recordBirthdayLookup(null, { birthday: mehr15 }, facts())).id)
    assert.deepEqual(await t.s.recordBirthdayLookup(null, { birthday: mehr15 }, facts()), { id: null })
    t.tick(3_600_001)
    assert.ok((await t.s.recordBirthdayLookup(null, { birthday: mehr15 }, facts())).id)
  })

  test('only the visitor who looked a day up can mark it shared', async () => {
    const t = await setup(driver)
    const { id } = await t.s.recordBirthdayLookup(null, { birthday: mehr15 }, facts())
    assert.deepEqual(await t.s.markBirthdayShared({ id, method: 'copy' }, facts({ deviceId: 'dev-bbbbbbbbbbbbbbbbbbbb' })), { marked: false })
    assert.deepEqual(await t.s.markBirthdayShared({ id, method: 'hack' }, facts()), { marked: false })
    assert.deepEqual(await t.s.markBirthdayShared({ id, method: 'web_share' }, facts()), { marked: true })
    assert.equal((await t.storage.birthdays.list({ limit: 1, offset: 0 }))[0].shareMethod, 'web_share')
  })

  test('the admin report: gated, counts, top birthdays, months, breakdowns and a page of rows without the IP hash', async () => {
    const t = await setup(driver)
    const reader = await registered(t)
    const admin = await registered(t, 'admin@example.com', 'cypress-of-kashmar', 'مدیر')
    await rejects(t.s.birthdayReport(null), 'unauthorized')
    await rejects(t.s.birthdayReport(reader.me), 'forbidden')
    await rejects(t.s.birthdayCsv(reader.me), 'forbidden')
    await t.s.recordBirthdayLookup(null, { birthday: mehr15 }, facts())
    await t.s.recordBirthdayLookup(null, { birthday: mehr15 }, facts({ deviceId: 'dev-cccccccccccccccccccc', ip: '198.51.100.4' }))
    await t.s.recordBirthdayLookup(reader.me, { birthday: { calendar: 'jalali', y: 1360, m: 1, d: 1 } }, facts({ userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36', country: undefined }))
    const r = await t.s.birthdayReport(admin.me, { limit: 2 })
    assert.deepEqual(r.totals, { all: 3, visitors: 2, today: 3, last7d: 3, last30d: 3, shared: 0, withYear: 1, signedIn: 1 })
    assert.deepEqual(r.topBirthdays[0], { value: '07-15', count: 2 })
    assert.equal(r.byMonth.length, 12)
    assert.deepEqual([r.byMonth[0], r.byMonth[6]], [1, 2])
    assert.deepEqual(r.breakdowns.device, [{ value: 'mobile', count: 2 }, { value: 'desktop', count: 1 }])
    assert.equal(r.byDay.reduce((n, d) => n + d.count, 0), 3)
    assert.equal(r.recent.items.length, 2)
    assert.equal(r.recent.total, 3)
    assert.ok(!('ipHash' in r.recent.items[0]))
    const csv = await t.s.birthdayCsv(admin.me)
    assert.equal(csv.rows, 3)
    assert.ok(!csv.csv.includes('203.0.113'))
  })
})

test('the optional birth time is kept as HH:MM with its zone, Iran by default; a bad one is dropped', async () => {
  const { birthTimeOf } = await import('./lookups')
  assert.deepEqual(birthTimeOf({ time: '۰۸:۱۵' }), { birthTime: '08:15', birthTz: 'Asia/Tehran' })
  assert.deepEqual(birthTimeOf({ time: '23:05', tz: 'Europe/Berlin' }), { birthTime: '23:05', birthTz: 'Europe/Berlin' })
  assert.deepEqual(birthTimeOf({ time: '23:05', tz: 'Nowhere/Land' }), { birthTime: '23:05', birthTz: 'Asia/Tehran' })
  assert.deepEqual(birthTimeOf({ time: '25:00', tz: 'Europe/Berlin' }), { birthTime: null, birthTz: null })
  assert.deepEqual(birthTimeOf(null), { birthTime: null, birthTz: null })
})
