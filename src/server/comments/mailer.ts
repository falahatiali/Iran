/* Pluggable mail sending. The transport and its credentials come only from server env vars. */
import { isPlaceholderEmail } from '../../lib/accountEmail'
import type { CommentsConfig } from './config'

export interface Mail {
  to: string; subject: string; text: string; html: string
  /** extra headers, e.g. List-Unsubscribe on a newsletter */
  headers?: Record<string, string>
}
export interface Mailer { readonly name: string; send(mail: Mail): Promise<void> }

export class MailUnavailableError extends Error {}

/** Every real transport, behind one rule: a placeholder address (lib/accountEmail) is never mailed. */
export function createMailer(cfg: CommentsConfig['mail']): Mailer {
  const t = transport(cfg)
  return { name: t.name, async send(m) { if (!isPlaceholderEmail(m.to)) await t.send(m) } }
}

function transport(cfg: CommentsConfig['mail']): Mailer {
  switch (cfg.transport) {
    case 'console':
      return {
        name: 'console',
        async send(m) { console.info(`[mail:console] to=${m.to} subject=${JSON.stringify(m.subject)}\n${m.text}`) },
      }
    case 'resend':
      return {
        name: 'resend',
        async send(m) {
          if (!cfg.resendApiKey) throw new MailUnavailableError('RESEND_API_KEY missing')
          const r = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: { Authorization: `Bearer ${cfg.resendApiKey}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ from: cfg.from, to: [m.to], subject: m.subject, text: m.text, html: m.html, ...(m.headers ? { headers: m.headers } : {}) }),
            signal: AbortSignal.timeout(15_000),
          })
          if (!r.ok) throw new Error(`resend ${r.status}`)
        },
      }
    case 'smtp': {
      let transporter: { sendMail(o: object): Promise<unknown> } | null = null
      return {
        name: 'smtp',
        async send(m) {
          if (!cfg.smtp.host) throw new MailUnavailableError('SMTP_HOST missing')
          if (!transporter) {
            const nodemailer = await import('nodemailer')
            transporter = nodemailer.createTransport({
              host: cfg.smtp.host,
              port: cfg.smtp.port,
              secure: cfg.smtp.secure,
              requireTLS: !cfg.smtp.secure,
              auth: cfg.smtp.user ? { user: cfg.smtp.user, pass: cfg.smtp.pass } : undefined,
              connectionTimeout: 10_000,
              greetingTimeout: 10_000,
              socketTimeout: 20_000,
            })
          }
          const smtp = transporter
          if (!smtp) throw new MailUnavailableError('SMTP transport was not created')
          await smtp.sendMail({ from: cfg.from, to: m.to, subject: m.subject, text: m.text, html: m.html, headers: m.headers })
        },
      }
    }
    default:
      return { name: 'disabled', async send() { throw new MailUnavailableError('no mail transport configured') } }
  }
}

/** Test helper: remembers every mail instead of sending. */
export function memoryMailer(): Mailer & { sent: Mail[] } {
  const sent: Mail[] = []
  return { name: 'memory', sent, async send(m) { sent.push(m) } }
}
