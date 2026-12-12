import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ALERT_GAP_MS, alertMail, createErrorAlerter, startErrorAlerts } from './alerts'
import type { LogEntry } from './log'
import type { Mail } from './comments/mailer'

const entry = (over: Partial<LogEntry> = {}): LogEntry => ({ t: '2026-12-12T00:00:00.000Z', level: 'error', scope: 'http', msg: 'request failed', error: 'boom', path: '/x', ...over })

function setup() {
  const sent: Omit<Mail, 'to'>[] = []
  const timers: { run: () => void; ms: number }[] = []
  let clock = 1_000_000
  const alerter = createErrorAlerter({ site: 'iiraan.com', now: () => clock, send: async (m) => { sent.push(m) }, later: (run, ms) => { timers.push({ run, ms }) } })
  return { sent, timers, alerter, tick: (ms: number) => { clock += ms } }
}
const settle = () => new Promise((r) => setImmediate(r))

test('alerts: the first error is mailed at once', async () => {
  const t = setup()
  t.alerter.see(entry())
  await settle()
  assert.equal(t.sent.length, 1)
  assert.equal(t.sent[0].subject, '[iiraan.com] 1 server error')
  assert.match(t.sent[0].text, /\[http\] request failed: boom {2}\(\/x\)/)
})

test('alerts: errors inside the next hour wait and go out together, once', async () => {
  const t = setup()
  t.alerter.see(entry())
  await settle()
  t.tick(60_000)
  for (let i = 0; i < 30; i++) t.alerter.see(entry({ msg: `again ${i}` }))
  await settle()
  assert.equal(t.sent.length, 1, 'nothing more inside the hour')
  assert.equal(t.timers.length, 1, 'one digest is scheduled, not thirty')
  assert.equal(t.timers[0].ms, ALERT_GAP_MS - 60_000)
  t.tick(t.timers[0].ms)
  t.timers[0].run()
  await settle()
  assert.equal(t.sent.length, 2)
  assert.equal(t.sent[1].subject, '[iiraan.com] 30 server errors')
  assert.match(t.sent[1].text, /and 10 more/)
  // a quiet hour later, the next error is immediate again
  t.tick(ALERT_GAP_MS)
  t.alerter.see(entry())
  await settle()
  assert.equal(t.sent.length, 3)
})

test('alerts: only errors count, and never the alerter\'s own lines', async () => {
  const t = setup()
  t.alerter.see(entry({ level: 'warn' }))
  t.alerter.see(entry({ level: 'info' }))
  t.alerter.see(entry({ scope: 'alerts' }))
  await settle()
  assert.equal(t.sent.length, 0)
})

test('alerts: a mail that cannot be sent is reported and does not throw', async () => {
  let failed = 0
  const a = createErrorAlerter({ site: 's', send: async () => { throw new Error('smtp down') }, onSendError: () => { failed++ } })
  a.see(entry())
  await settle()
  assert.equal(failed, 1)
})

test('alerts: the mail is plain and its HTML is escaped', () => {
  const m = alertMail('iiraan.com', [entry({ msg: '<script>x</script>' })], 1)
  assert.doesNotMatch(m.html, /<script>/)
  assert.match(m.html, /&lt;script&gt;/)
})

test('alerts: off outside production, without a real mail transport, without admins, or when switched off', () => {
  const on = { NODE_ENV: 'production', MAIL_TRANSPORT: 'smtp', SMTP_HOST: 'mail.example', ADMIN_EMAILS: 'admin@example.com' }
  assert.equal(startErrorAlerts({ ...on, NODE_ENV: 'development' }), null)
  assert.equal(startErrorAlerts({ ...on, MAIL_TRANSPORT: 'disabled' }), null)
  assert.equal(startErrorAlerts({ ...on, MAIL_TRANSPORT: 'console' }), null)
  assert.equal(startErrorAlerts({ ...on, ADMIN_EMAILS: '' }), null)
  assert.equal(startErrorAlerts({ ...on, ERROR_ALERTS: 'off' }), null)
})
