import test from 'node:test'
import assert from 'node:assert/strict'
import { openStore } from '../comments/storage/sqlite/client'
import { memoryMailer } from '../comments/mailer'
import { createCampaignService, isCampaignDue } from './service'
import { createUnsubscribeToken, verifyUnsubscribeToken } from './tokens'
import type { EmailCampaign } from '../../lib/campaigns'

const DAY = 86_400_000
const SITE = 'https://iiraan.com'
const SECRET = 'test-campaign-secret-0123456789abcdef'

async function setup(nowMs = Date.UTC(2026, 11, 20, 8, 0, 0)) {
  const store = await openStore(':memory:')
  const mailer = memoryMailer()
  let currentMs = nowMs
  const svc = createCampaignService({
    store,
    mailer,
    siteUrl: SITE,
    secret: SECRET,
    now: () => new Date(currentMs),
  })
  await svc.ensureSeeded()
  return {
    store,
    mailer,
    svc,
    setNow: (ms: number) => { currentMs = ms },
  }
}

test('seeds all 6 default dynamic campaigns disabled by default', async () => {
  const { svc, store } = await setup()
  try {
    const list = await svc.listCampaigns()
    assert.equal(list.length, 6)
    assert.deepEqual(
      list.map((c) => c.slug),
      ['hafez-fal', 'week-in-history', 'winback-passport', 'poetry-spotlight', 'welcome-tour', 'feature-spotlight'],
    )
    for (const c of list) {
      assert.equal(c.enabled, false, `campaign ${c.slug} must start disabled`)
    }
    // Idempotent seeding does not duplicate rows
    await svc.ensureSeeded()
    assert.equal((await svc.listCampaigns()).length, 6)
  } finally {
    store.close()
  }
})

test('all 6 dynamic templates render valid RTL HTML and text with real corpus data and unsubscribe link', async () => {
  const { svc, store } = await setup()
  try {
    const list = await svc.listCampaigns()
    for (const c of list) {
      const p = svc.preview(c, { name: 'سارا', stampCount: 7 })
      assert.ok(p.subject.length > 5, `subject empty for ${c.slug}`)
      assert.ok(p.html.includes('dir="rtl"'), `missing RTL for ${c.slug}`)
      assert.ok(p.html.includes('/unsubscribe/campaign?token='), `missing unsubscribe link for ${c.slug}`)
      assert.ok(p.text.includes('/unsubscribe/campaign?token='), `missing text unsubscribe link for ${c.slug}`)
      assert.ok(p.contentNote.length > 4, `missing contentNote for ${c.slug}`)
    }

    // Check specific real corpus data in Hafez and Poetry Spotlight
    const hafez = list.find((c) => c.templateId === 'hafez-fal')!
    const hafezPreview = svc.preview({ ...hafez, options: { hafezGhazal: 1 } })
    assert.ok(hafezPreview.html.includes('/library/hafez/ghazal/1'))
    assert.ok(hafezPreview.html.includes('السّاقی') || hafezPreview.html.includes('ساقی'))

    const poetry = list.find((c) => c.templateId === 'poetry-spotlight')!
    const masnaviPreview = svc.preview({ ...poetry, options: { poetrySource: 'masnavi' } })
    assert.ok(masnaviPreview.html.includes('/library/masnavi/daftar/'))
    const saadiPreview = svc.preview({ ...poetry, options: { poetrySource: 'saadi' } })
    assert.ok(saadiPreview.html.includes('/library/ghazaliyat/ghazal/'))
  } finally {
    store.close()
  }
})

test('segmentation strictly excludes synthetic .iiraan.local emails, blocked users, unverified users, and unsubscribes', async () => {
  const nowMs = Date.UTC(2026, 11, 20, 12, 0, 0)
  const { svc, store } = await setup(nowMs)
  try {
    // 1. Active verified user (new, logged in 2 days ago)
    await store.run(
      'INSERT INTO users (id, email, display_name, blocked, created_at, last_login_at, email_verified_at) VALUES (?, ?, ?, 0, ?, ?, ?)',
      [1, 'active@example.com', 'آرش', nowMs - 3 * DAY, nowMs - 2 * DAY, nowMs - 3 * DAY],
    )
    // 2. Inactive verified user (20 days ago) with 3 passport stamps
    await store.run(
      'INSERT INTO users (id, email, display_name, blocked, created_at, last_login_at, email_verified_at) VALUES (?, ?, ?, 0, ?, ?, ?)',
      [2, 'inactive@example.com', 'مینا', nowMs - 40 * DAY, nowMs - 20 * DAY, nowMs - 40 * DAY],
    )
    await store.run("INSERT INTO passport_stamps (user_id, stamp_id, earned_at) VALUES (2, 'achaemenids', ?), (2, 'sassanids', ?), (2, 'safavids', ?)", [nowMs, nowMs, nowMs])
    // 3. Synthetic Telegram placeholder email (must NEVER be included)
    await store.run(
      'INSERT INTO users (id, email, display_name, blocked, created_at, last_login_at, email_verified_at) VALUES (?, ?, ?, 0, ?, ?, ?)',
      [3, 'tg.353194675@telegram.iiraan.local', 'کاربر تلگرام', nowMs - 2 * DAY, nowMs - 1 * DAY, nowMs - 2 * DAY],
    )
    // 4. Blocked verified user (must NEVER be included)
    await store.run(
      'INSERT INTO users (id, email, display_name, blocked, created_at, last_login_at, email_verified_at) VALUES (?, ?, ?, 1, ?, ?, ?)',
      [4, 'blocked@example.com', 'مسدود', nowMs - 20 * DAY, nowMs - 20 * DAY, nowMs - 20 * DAY],
    )
    // 5. Unverified real user (must NEVER be included)
    await store.run(
      'INSERT INTO users (id, email, display_name, blocked, created_at, last_login_at, email_verified_at) VALUES (?, ?, ?, 0, ?, ?, NULL)',
      [5, 'unverified@example.com', 'تأییدنشده', nowMs - 2 * DAY, nowMs - 2 * DAY],
    )
    // 6. Retention email subscribers (one valid, one placeholder, one blocked user)
    await store.run(
      "INSERT INTO retention_subscriptions (id, kind, channel, address, created_at) VALUES (1, 'daily', 'email', 'sub@example.com', ?), (2, 'daily', 'email', 'tg.99@telegram.iiraan.local', ?), (3, 'daily', 'email', 'blocked@example.com', ?)",
      [nowMs, nowMs, nowMs],
    )

    const allVerified = await svc.segmentRecipients('all_verified')
    assert.deepEqual(allVerified.map((r) => r.email), ['active@example.com', 'inactive@example.com'])

    const inactive14 = await svc.segmentRecipients('inactive_14d')
    assert.deepEqual(inactive14.map((r) => r.email), ['inactive@example.com'])
    assert.equal(inactive14[0].stampCount, 3)

    const new7 = await svc.segmentRecipients('new_7d')
    assert.deepEqual(new7.map((r) => r.email), ['active@example.com'])

    const subs = await svc.segmentRecipients('subscribers')
    assert.deepEqual(subs.map((r) => r.email), ['sub@example.com'])
  } finally {
    store.close()
  }
})

test('cooldown prevents duplicate sends within minDaysBetweenSends and signed unsubscribe stops future sends', async () => {
  const startMs = Date.UTC(2026, 11, 20, 10, 0, 0)
  const { svc, store, mailer, setNow } = await setup(startMs)
  try {
    await store.run(
      'INSERT INTO users (id, email, display_name, blocked, created_at, last_login_at, email_verified_at) VALUES (?, ?, ?, 0, ?, ?, ?)',
      [1, 'reader1@example.com', 'کیان', startMs - 10 * DAY, startMs - 1 * DAY, startMs - 10 * DAY],
    )
    await store.run(
      'INSERT INTO users (id, email, display_name, blocked, created_at, last_login_at, email_verified_at) VALUES (?, ?, ?, 0, ?, ?, ?)',
      [2, 'reader2@example.com', 'نسترن', startMs - 10 * DAY, startMs - 1 * DAY, startMs - 10 * DAY],
    )

    const hafez = (await svc.listCampaigns()).find((c) => c.slug === 'hafez-fal')!

    // Send test works even while campaign is paused, prefixes [آزمایشی], and does not trigger cooldown
    const testRes = await svc.sendTest(hafez.id, 'reader1@example.com', 'مدیر')
    assert.ok(testRes.subject.startsWith('[آزمایشی] '))
    assert.equal(mailer.sent.length, 1)

    // First real run sends to both readers
    const run1 = await svc.runCampaign(hafez.id, 'manual')
    assert.equal(run1.sentCount, 2)
    assert.equal(run1.skippedCount, 0)
    assert.equal(mailer.sent.length, 3)
    assert.ok(mailer.sent[1].headers?.['List-Unsubscribe']?.includes('/unsubscribe/campaign?token='))

    // Second run 2 days later skips both due to 7-day cooldown
    setNow(startMs + 2 * DAY)
    const run2 = await svc.runCampaign(hafez.id, 'manual')
    assert.equal(run2.sentCount, 0)
    assert.equal(run2.skippedCount, 2)

    // Reader 2 clicks signed unsubscribe link
    const token = createUnsubscribeToken(SECRET, 'reader2@example.com', hafez.id, startMs)
    assert.equal(verifyUnsubscribeToken(SECRET, token + 'tampered'), null)
    const unsubRes = await svc.unsubscribeByToken(token)
    assert.equal(unsubRes.ok, true)
    assert.equal(await svc.isUnsubscribed('reader2@example.com'), true)

    // 8 days later (past cooldown), only reader1 receives the campaign
    setNow(startMs + 8 * DAY)
    const run3 = await svc.runCampaign(hafez.id, 'manual')
    assert.equal(run3.eligibleCount, 1)
    assert.equal(run3.sentCount, 1)
    assert.equal(mailer.sent[mailer.sent.length - 1].to, 'reader1@example.com')
  } finally {
    store.close()
  }
})

test('isCampaignDue evaluates manual, disabled, weekly, biweekly, and daily_check schedules accurately', () => {
  const base: EmailCampaign = {
    id: 1,
    slug: 'hafez-fal',
    title: 'فال حافظ',
    templateId: 'hafez-fal',
    format: 'classic-gold',
    enabled: true,
    subject: 'فال حافظ',
    intro: '',
    footerNote: '',
    ctaLabel: '',
    ctaUrl: '',
    segment: 'all_verified',
    scheduleKind: 'weekly',
    scheduleWeekday: 5, // Friday
    scheduleHour: 9,
    scheduleTimezone: 'Asia/Tehran',
    minDaysBetweenSends: 7,
    options: {},
    lastRunAt: null,
    createdAt: 0,
    updatedAt: 0,
  }

  // Friday 2026-12-18 06:00 UTC = 09:30 Asia/Tehran
  const fridayMorningTehran = new Date(Date.UTC(2026, 11, 18, 6, 0, 0))
  // Friday 2026-12-18 04:00 UTC = 07:30 Asia/Tehran (before 09:00)
  const fridayEarlyTehran = new Date(Date.UTC(2026, 11, 18, 4, 0, 0))
  // Saturday 2026-12-19 06:00 UTC = 09:30 Asia/Tehran
  const saturdayMorningTehran = new Date(Date.UTC(2026, 11, 19, 6, 0, 0))

  assert.equal(isCampaignDue({ ...base, enabled: false }, fridayMorningTehran), false)
  assert.equal(isCampaignDue({ ...base, scheduleKind: 'manual' }, fridayMorningTehran), false)
  assert.equal(isCampaignDue(base, fridayEarlyTehran), false)
  assert.equal(isCampaignDue(base, saturdayMorningTehran), false)
  assert.equal(isCampaignDue(base, fridayMorningTehran), true)
  // Already ran 2 days ago -> not due
  assert.equal(isCampaignDue({ ...base, lastRunAt: fridayMorningTehran.getTime() - 2 * DAY }, fridayMorningTehran), false)
  // Biweekly ran 10 days ago -> not due; 14 days ago -> due
  assert.equal(isCampaignDue({ ...base, scheduleKind: 'biweekly', lastRunAt: fridayMorningTehran.getTime() - 10 * DAY }, fridayMorningTehran), false)
  assert.equal(isCampaignDue({ ...base, scheduleKind: 'biweekly', lastRunAt: fridayMorningTehran.getTime() - 14 * DAY }, fridayMorningTehran), true)
  // Daily check due on any day after scheduleHour unless ran within 20 hours
  assert.equal(isCampaignDue({ ...base, scheduleKind: 'daily_check' }, saturdayMorningTehran), true)
  assert.equal(isCampaignDue({ ...base, scheduleKind: 'daily_check', lastRunAt: saturdayMorningTehran.getTime() - 5 * 3_600_000 }, saturdayMorningTehran), false)
})
