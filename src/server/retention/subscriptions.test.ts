import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createStorage } from '../comments/storage'
import { createService, type SessionUser } from '../comments/service'
import { memoryMailer } from '../comments/mailer'
import { readConfig } from '../comments/config'
import { AppError } from '../comments/errors'
import { readRetentionConfig } from './config'

const TOKEN = '123456789:AAE2eTokenThatIsNotARealBot_xyz00'
const req = { ip: '203.0.113.7', userAgent: 'test' }

async function setup(env: Record<string, string> = { RETENTION_NOTIFICATIONS: 'on', TELEGRAM_BOT_TOKEN: TOKEN }) {
  const storage = await createStorage({ driver: 'memory' })
  const mailer = memoryMailer()
  let clock = Date.UTC(2026, 11, 9, 8)
  const config = readConfig({ NODE_ENV: 'test', VITE_SITE_URL: 'https://iiraan.test', MAIL_TRANSPORT: 'console' })
  const s = await createService({ storage, mailer, config, now: () => clock, retention: readRetentionConfig(env, config.mail.transport) })
  const link = (kind: 'confirm' | 'stop') => {
    const m = new RegExp(`https://iiraan\\.test/remind/${kind}\\?t=([A-Za-z0-9_.-]+)`).exec(mailer.sent.at(-1)?.text ?? '')
    return m ? m[1] : null
  }
  return { s, storage, mailer, link, tick: (ms: number) => { clock += ms } }
}

const fails = (code: string) => (e: unknown) => e instanceof AppError && e.code === code

test('off: no channel, and every subscribe call is not_found', async () => {
  const { s } = await setup({})
  assert.deepEqual(s.reminderChannels(), { email: false, telegram: false })
  await assert.rejects(s.requestReminder({ kind: 'daily', email: 'a@b.test' }, req), fails('not_found'))
  await assert.rejects(s.setTelegramReminder({ kind: 'daily' }, 42, req), fails('not_found'))
})

test('email: nothing is stored until the confirm link is opened; the unsubscribe link deletes it', async () => {
  const { s, storage, mailer, link } = await setup()
  assert.deepEqual(await s.requestReminder({ kind: 'birthday', email: ' Reader@B.test ', m: 5, d: 17 }, req), { sent: true })
  assert.equal(mailer.sent.length, 1)
  assert.equal(mailer.sent[0].to, 'reader@b.test')
  assert.match(mailer.sent[0].text, /۱۷ امرداد/)
  assert.equal(await storage.retention.find('birthday', 'email', 'reader@b.test'), null, 'a request alone stores nothing')

  const token = link('confirm')!
  const done = await s.confirmReminder(token)
  assert.deepEqual([done.kind, done.m, done.d], ['birthday', 5, 17])
  assert.equal((await s.confirmReminder(token)).kind, 'birthday', 'opening it twice is harmless')
  const row = await storage.retention.find('birthday', 'email', 'reader@b.test')
  assert.deepEqual([row?.month, row?.day], [5, 17])

  const stop = new URL(done.unsubscribe).searchParams.get('t')
  assert.deepEqual(await s.stopReminder(stop), { kind: 'birthday', removed: true })
  assert.deepEqual(await s.stopReminder(stop), { kind: 'birthday', removed: false })
  assert.equal(await storage.retention.find('birthday', 'email', 'reader@b.test'), null)
})

test('email: bad input, expired, forged or wrong-use tokens', async () => {
  const { s, link, tick } = await setup()
  await assert.rejects(s.requestReminder({ kind: 'weekly', email: 'a@b.test' }, req), fails('invalid_input'))
  await assert.rejects(s.requestReminder({ kind: 'birthday', email: 'a@b.test', m: 7, d: 31 }, req), fails('invalid_input'))
  await assert.rejects(s.requestReminder({ kind: 'daily', email: 'not-an-email' }, req), fails('invalid_email'))
  await s.requestReminder({ kind: 'daily', email: 'a@b.test' }, req)
  const token = link('confirm')!
  await assert.rejects(s.confirmReminder(`${token}x`), fails('invalid_token'))
  await assert.rejects(s.stopReminder(token), fails('invalid_token'), 'a confirm link does not unsubscribe')
  tick(8 * 24 * 3600_000)
  await assert.rejects(s.confirmReminder(token), fails('expired'))
})

test('email: at most three confirm mails a day to one address', async () => {
  const { s } = await setup()
  for (let i = 0; i < 3; i++) await s.requestReminder({ kind: 'daily', email: 'x@b.test' }, { ...req, ip: `198.51.100.${i}` })
  await assert.rejects(s.requestReminder({ kind: 'daily', email: 'x@b.test' }, { ...req, ip: '198.51.100.9' }), fails('too_many_requests'))
})

test('telegram: only with a verified user id; switches on and off', async () => {
  const { s } = await setup()
  await assert.rejects(s.telegramReminders(null), fails('unauthorized'))
  await assert.rejects(s.setTelegramReminder({ kind: 'daily' }, undefined, req), fails('unauthorized'))
  assert.deepEqual(await s.telegramReminders(424242), { birthday: null, daily: false })
  assert.deepEqual(await s.setTelegramReminder({ kind: 'birthday', m: 12, d: 30 }, 424242, req), { birthday: { m: 12, d: 30 }, daily: false })
  assert.deepEqual(await s.setTelegramReminder({ kind: 'daily' }, 424242, req), { birthday: { m: 12, d: 30 }, daily: true })
  assert.deepEqual(await s.setTelegramReminder({ kind: 'birthday', on: false }, 424242, req), { birthday: null, daily: true })
  await assert.rejects(s.setTelegramReminder({ kind: 'birthday', m: 13, d: 1 }, 424242, req), fails('invalid_input'))
})

test('admin counts: admins only, never an address', async () => {
  const { s } = await setup()
  await s.setTelegramReminder({ kind: 'daily' }, 1, req)
  await assert.rejects(s.retentionStats(null), fails('unauthorized'))
  await assert.rejects(s.retentionStats({ isAdmin: false } as SessionUser), fails('forbidden'))
  const r = await s.retentionStats({ isAdmin: true, staff: { role: 'admin', permissions: ['analytics.view'], source: 'env' } } as SessionUser)
  assert.deepEqual(r.month.subscriptions, [{ kind: 'daily', channel: 'telegram', count: 1 }])
  assert.doesNotMatch(JSON.stringify(r), /"1"|address/)
})
