import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createStorage } from '../comments/storage'
import { RecipientGone, type Notifier, type Outbound } from './channels'
import { birthdaysOn, retentionJob, tehranHour } from './job'
import { tokenSigner } from './tokens'
import type { ReminderChannel } from '../../lib/retention/remind'
import type { Anniversary } from '../../lib/following/types'

// 18 Azar 1405 (9 December 2026): 10:00 in Tehran is 06:30 UTC
const TEN_AM = Date.UTC(2026, 11, 9, 6, 30)
const tokens = tokenSigner('k'.repeat(48))

function notifier(channel: ReminderChannel, fail?: (address: string) => Error | null) {
  const sent: { address: string; m: Outbound }[] = []
  const n: Notifier = { channel, async send(address, m) { const e = fail?.(address); if (e) throw e; sent.push({ address, m }) } }
  return { n, sent }
}

async function setup(at = TEN_AM) {
  const storage = await createStorage({ driver: 'memory' })
  const R = storage.retention
  await R.upsert({ kind: 'daily', channel: 'email', address: 'daily@b.test', month: null, day: null, at: 0 })
  await R.upsert({ kind: 'birthday', channel: 'telegram', address: '424242', month: 9, day: 18, at: 0 })
  await R.upsert({ kind: 'birthday', channel: 'email', address: 'other@b.test', month: 9, day: 19, at: 0 })
  const email = notifier('email')
  const telegram = notifier('telegram')
  const job = (n: Partial<Record<ReminderChannel, Notifier>> = { email: email.n, telegram: telegram.n }) =>
    retentionJob({ repo: R, notifiers: n, tokens, siteUrl: 'https://iiraan.test', sendHour: 9, now: () => at, sleep: async () => undefined, log: () => undefined })
  return { R, email, telegram, job }
}

test('the Tehran hour', () => {
  assert.equal(tehranHour(TEN_AM), 10)
  assert.equal(tehranHour(Date.UTC(2026, 11, 9, 5, 29)), 8)
})

test("today's daily digest and today's birthdays, each exactly once, even from a second process", async () => {
  const { email, telegram, job } = await setup()
  assert.deepEqual(await job().run(), { sent: 2, failed: 0, dropped: 0 })
  assert.deepEqual(email.sent.map((x) => x.address), ['daily@b.test'])
  assert.deepEqual(telegram.sent.map((x) => x.address), ['424242'])
  assert.match(email.sent[0].m.subject, /^امروز در تاریخ ایران: /)
  assert.match(telegram.sent[0].m.telegram, /زادروزت فرخنده/)
  assert.match(telegram.sent[0].m.telegram, /href="https:\/\/iiraan\.test\/birthday\/09-18"/)
  assert.deepEqual(await job().run(), { sent: 0, failed: 0, dropped: 0 }, 'a second run sends nothing again')
  const other = await setup()
  const second = notifier('email')
  // the same database seen by another container: still nothing twice
  assert.deepEqual(await retentionJob({ repo: other.R, notifiers: { email: second.n }, tokens, siteUrl: 'x', sendHour: 9, now: () => TEN_AM, log: () => undefined }).run(), { sent: 1, failed: 0, dropped: 0 })
})

test('every message carries its own working unsubscribe link', async () => {
  const { email, job } = await setup()
  await job().run()
  const m = email.sent[0].m
  const claim = tokens.open(new URL(m.unsubscribe).searchParams.get('t'))
  assert.deepEqual(claim, { use: 'unsubscribe', kind: 'daily', channel: 'email', address: 'daily@b.test' })
  assert.ok(m.text.includes(m.unsubscribe))
})

test('nothing before the send hour; a channel that is off waits', async () => {
  const early = await setup(Date.UTC(2026, 11, 9, 5, 0))
  assert.deepEqual(await early.job().run(), { sent: 0, failed: 0, dropped: 0 })
  const { email, telegram, job } = await setup()
  assert.deepEqual(await job({ email: email.n }).run(), { sent: 1, failed: 0, dropped: 0 })
  assert.deepEqual(await job({ email: email.n, telegram: telegram.n }).run(), { sent: 1, failed: 0, dropped: 0 }, 'sent once Telegram is on')
})

test('a failed send is retried next run; a recipient who is gone is dropped', async () => {
  const { R, job } = await setup()
  let down = true
  const flaky = notifier('email', () => (down ? new Error('smtp 451') : null))
  const gone = notifier('telegram', () => new RecipientGone('telegram 403'))
  assert.deepEqual(await job({ email: flaky.n, telegram: gone.n }).run(), { sent: 0, failed: 1, dropped: 1 })
  assert.equal(await R.find('birthday', 'telegram', '424242'), null)
  down = false
  assert.deepEqual(await job({ email: flaky.n }).run(), { sent: 1, failed: 0, dropped: 0 })
})

test('on 29 Esfand of a common year, 30 Esfand birthdays are today too', () => {
  assert.deepEqual(birthdaysOn({ y: 1404, m: 12, d: 29 }), [{ m: 12, d: 29 }, { m: 12, d: 30 }])
  assert.deepEqual(birthdaysOn({ y: 1403, m: 12, d: 29 }), [{ m: 12, d: 29 }])
  assert.deepEqual(birthdaysOn({ y: 1405, m: 9, d: 18 }), [{ m: 9, d: 18 }])
})

const MASHRUTEH: Anniversary = {
  id: 'event-mashruteh-farman', y: 1906, m: 8, d: 5, when: '۱۴ مرداد ۱۲۸۵', title: 'فرمان مشروطه', href: '/event/mashruteh', page: 'انقلاب مشروطه',
  sources: [{ title: 'کتاب نمونه' }],
}

test('anniversaries: one message to each follower with one today, none to the rest; a gone account is dropped', async () => {
  const { R, email } = await setup()
  for (const address of ['has@b.test', 'none@b.test', 'gone@b.test']) await R.upsert({ kind: 'anniversary', channel: 'email', address, month: null, day: null, at: 0 })
  const asked: { address: string; m: number; d: number }[] = []
  const anniversaries = async (address: string, today: { m: number; d: number }) => {
    asked.push({ address, m: today.m, d: today.d })
    return address === 'gone@b.test' ? null : address === 'has@b.test' ? [MASHRUTEH] : []
  }
  const job = () => retentionJob({ repo: R, notifiers: { email: email.n }, tokens, siteUrl: 'https://iiraan.test', sendHour: 9, now: () => TEN_AM, log: () => undefined, anniversaries })
  assert.deepEqual(await job().run(), { sent: 2, failed: 0, dropped: 1 })
  assert.ok(asked.every((a) => a.m === 12 && a.d === 9), 'asked with the Gregorian day in Tehran')
  const mail = email.sent.find((x) => x.address === 'has@b.test')
  assert.ok(mail)
  assert.match(mail.m.subject, /^سالگرد امروز: فرمان مشروطه/)
  assert.ok(mail.m.text.includes('۱۲۰مین سالگرد'))
  assert.ok(mail.m.text.includes('https://iiraan.test/event/mashruteh'))
  assert.ok(mail.m.text.includes('منبع: کتاب نمونه'))
  assert.deepEqual(tokens.open(new URL(mail.m.unsubscribe).searchParams.get('t')), { use: 'unsubscribe', kind: 'anniversary', channel: 'email', address: 'has@b.test' })
  assert.equal(email.sent.filter((x) => x.address === 'none@b.test').length, 0, 'no anniversary today, no message')
  assert.equal(await R.find('anniversary', 'email', 'gone@b.test'), null)
  assert.ok(await R.find('anniversary', 'email', 'none@b.test'), 'kept for another day')
  assert.deepEqual(await job().run(), { sent: 0, failed: 0, dropped: 0 }, 'at most once a day')
})

test('without the lookup no anniversary message is sent', async () => {
  const { R, email, job } = await setup()
  await R.upsert({ kind: 'anniversary', channel: 'email', address: 'has@b.test', month: null, day: null, at: 0 })
  await job({ email: email.n }).run()
  assert.deepEqual(email.sent.map((x) => x.address), ['daily@b.test'])
})
