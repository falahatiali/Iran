import { test } from 'node:test'
import assert from 'node:assert/strict'
import { RecipientGone, emailNotifier, telegramNotifier, type Outbound } from './channels'
import { memoryMailer } from '../comments/mailer'

const msg: Outbound = { subject: 's', text: 't', html: '<p>h</p>', telegram: '<b>t</b>', unsubscribe: 'https://iiraan.test/remind/stop?t=x' }

test('email: the message with one-click unsubscribe headers', async () => {
  const mailer = memoryMailer()
  await emailNotifier(mailer).send('a@b.test', msg)
  assert.equal(mailer.sent.length, 1)
  assert.equal(mailer.sent[0].to, 'a@b.test')
  assert.equal(mailer.sent[0].headers?.['List-Unsubscribe'], `<${msg.unsubscribe}>`)
  assert.equal(mailer.sent[0].headers?.['List-Unsubscribe-Post'], 'List-Unsubscribe=One-Click')
})

function fakeFetch(status: number, body: object = { ok: status === 200 }) {
  const calls: { url: string; body: Record<string, unknown> }[] = []
  const f = (async (url: string, init: { body: string }) => {
    calls.push({ url, body: JSON.parse(init.body) })
    return new Response(JSON.stringify(body), { status })
  }) as unknown as typeof fetch
  return { f, calls }
}

test('telegram: sendMessage to the chat, as HTML, without a link preview', async () => {
  const { f, calls } = fakeFetch(200)
  await telegramNotifier({ token: 'T', api: 'https://api.test', fetch: f }).send('424242', msg)
  assert.equal(calls[0].url, 'https://api.test/botT/sendMessage')
  assert.deepEqual(calls[0].body, { chat_id: '424242', text: '<b>t</b>', parse_mode: 'HTML', link_preview_options: { is_disabled: true } })
})

test('telegram: a blocked bot means the recipient is gone; anything else is a retryable failure', async () => {
  const send = (status: number, description: string) => telegramNotifier({ token: 'T', api: 'https://api.test', fetch: fakeFetch(status, { ok: false, description }).f }).send('1', msg)
  await assert.rejects(send(403, 'Forbidden: bot was blocked by the user'), RecipientGone)
  await assert.rejects(send(400, 'Bad Request: chat not found'), RecipientGone)
  await assert.rejects(send(429, 'Too Many Requests: retry after 5'), (e: unknown) => e instanceof Error && !(e instanceof RecipientGone))
  await assert.rejects(send(500, ''), (e: unknown) => e instanceof Error && !(e instanceof RecipientGone) && !String(e).includes('botT'))
})
