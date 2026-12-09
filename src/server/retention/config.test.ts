import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readRetentionConfig } from './config'

const TOKEN = '123456789:AAE2eTokenThatIsNotARealBot_xyz00'

test('everything is off unless RETENTION_NOTIFICATIONS=on', () => {
  const c = readRetentionConfig({ TELEGRAM_BOT_TOKEN: TOKEN }, 'smtp')
  assert.deepEqual([c.email, c.telegram, c.scheduler], [false, false, false])
})

test('each channel needs its transport', () => {
  assert.equal(readRetentionConfig({ RETENTION_NOTIFICATIONS: 'on' }, 'disabled').email, false)
  assert.equal(readRetentionConfig({ RETENTION_NOTIFICATIONS: 'on' }, 'smtp').email, true)
  assert.equal(readRetentionConfig({ RETENTION_NOTIFICATIONS: 'on' }, 'smtp').telegram, false)
  assert.equal(readRetentionConfig({ RETENTION_NOTIFICATIONS: 'on', TELEGRAM_BOT_TOKEN: TOKEN }, 'disabled').telegram, true)
})

test('a channel or the scheduler can be switched off on its own; a bad hour falls back to 9', () => {
  const c = readRetentionConfig({ RETENTION_NOTIFICATIONS: 'on', RETENTION_EMAIL: 'off', RETENTION_SCHEDULER: 'off', RETENTION_SEND_HOUR: '25', TELEGRAM_BOT_TOKEN: TOKEN }, 'resend')
  assert.deepEqual([c.email, c.telegram, c.scheduler, c.sendHour], [false, true, false, 9])
  assert.equal(readRetentionConfig({ RETENTION_SEND_HOUR: '7' }, 'smtp').sendHour, 7)
})
