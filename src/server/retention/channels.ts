/* The port every reminder goes out through, and its two adapters: email (whatever Mailer the site is configured
 * with: SMTP, Resend, the console) and Telegram (the Bot API's sendMessage, as the site's own bot). The job knows
 * only `Notifier`; adding a channel is one more adapter. */
import type { Mailer } from '../comments/mailer'
import type { ReminderChannel } from '../../lib/retention/remind'

/** One message in every form a channel may need; each adapter takes the parts it can show. */
export interface Outbound {
  subject: string
  text: string
  html: string
  /** Telegram's HTML subset (b, i, a) */
  telegram: string
  /** the one-click unsubscribe link of this subscription */
  unsubscribe: string
}

export interface Notifier {
  readonly channel: ReminderChannel
  send(address: string, message: Outbound): Promise<void>
}

/** The recipient can never be reached again (blocked the bot, deleted the account): drop the subscription. */
export class RecipientGone extends Error {}

export function emailNotifier(mailer: Mailer): Notifier {
  return {
    channel: 'email',
    send: (to, m) => mailer.send({
      to, subject: m.subject, text: m.text, html: m.html,
      // RFC 8058: mail clients show their own «unsubscribe» button, which POSTs to this link
      headers: { 'List-Unsubscribe': `<${m.unsubscribe}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
    }),
  }
}

/** The Bot API's own answers that mean "this chat is gone for good". */
const GONE = /bot was blocked|user is deactivated|chat not found|bot can't initiate/i

export function telegramNotifier(o: { token: string; api: string; fetch?: typeof fetch }): Notifier {
  const call = o.fetch ?? fetch
  return {
    channel: 'telegram',
    async send(chatId, m) {
      const r = await call(`${o.api}/bot${o.token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text: m.telegram, parse_mode: 'HTML', link_preview_options: { is_disabled: true } }),
        signal: AbortSignal.timeout(15_000),
      })
      if (r.ok) return
      const body = (await r.json().catch(() => null)) as { description?: string } | null
      const why = body?.description ?? ''
      // never log the token: only the status and Telegram's description
      if (r.status === 403 || (r.status === 400 && GONE.test(why))) throw new RecipientGone(`telegram ${r.status}`)
      throw new Error(`telegram ${r.status} ${why}`.trim())
    },
  }
}
