/* Tells the site's admins when the server logs an error: one mail at once for the first error, then at most one an
 * hour with everything since. The lines are the log's own, so they are already free of addresses, IPs and tokens.
 * Started by server/plugins/ops.ts; on in production when a real mail transport and ADMIN_EMAILS are set, unless
 * ERROR_ALERTS=off. */
import { readConfig } from './comments/config'
import { createMailer, type Mail } from './comments/mailer'
import { createLogger, onLog, type LogEntry } from './log'

export const ALERT_GAP_MS = 3600_000
const MAX_LINES = 20

const escapeHtml = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] ?? c)

export function alertMail(site: string, entries: LogEntry[], total: number): Omit<Mail, 'to'> {
  const lines = entries.map((e) => `${e.t}  [${e.scope}] ${e.msg}${e.error ? `: ${String(e.error)}` : ''}${e.path ? `  (${String(e.path)})` : ''}`)
  const more = total > entries.length ? `\n… and ${total - entries.length} more.` : ''
  const text = `${total} server error${total === 1 ? '' : 's'} on ${site}:\n\n${lines.join('\n')}${more}\n\nThe full lines are in the container log.`
  return { subject: `[${site}] ${total} server error${total === 1 ? '' : 's'}`, text, html: `<pre style="font:13px/1.6 monospace;white-space:pre-wrap">${escapeHtml(text)}</pre>` }
}

export interface AlerterDeps {
  send(mail: Omit<Mail, 'to'>): Promise<void>
  site: string
  now?: () => number
  gapMs?: number
  /** schedules the delayed digest; tests pass their own */
  later?: (run: () => void, ms: number) => void
  onSendError?: (e: unknown) => void
}

export function createErrorAlerter(d: AlerterDeps) {
  const now = d.now ?? Date.now
  const gap = d.gapMs ?? ALERT_GAP_MS
  const later = d.later ?? ((run, ms) => { setTimeout(run, ms).unref?.() })
  let kept: LogEntry[] = []
  let total = 0
  let lastSent = -Infinity
  let waiting = false

  async function flush() {
    waiting = false
    if (!total) return
    const mail = alertMail(d.site, kept, total)
    kept = []; total = 0; lastSent = now()
    try { await d.send(mail) } catch (e) { d.onSendError?.(e) }
  }

  return {
    flush,
    /** give it every log entry; it keeps the errors */
    see(entry: LogEntry) {
      if (entry.level !== 'error' || entry.scope === 'alerts') return
      total++
      if (kept.length < MAX_LINES) kept.push(entry)
      const wait = lastSent + gap - now()
      if (wait <= 0) void flush()
      else if (!waiting) { waiting = true; later(() => { void flush() }, wait) }
    },
  }
}

export function startErrorAlerts(env: NodeJS.ProcessEnv = process.env) {
  const config = readConfig(env)
  const off = (env.ERROR_ALERTS ?? '').trim().toLowerCase() === 'off'
  const realMail = config.mail.transport === 'smtp' || config.mail.transport === 'resend'
  if (off || !config.production || !realMail || !config.adminEmails.size) return null
  const mailer = createMailer(config.mail)
  const log = createLogger('alerts')
  const site = config.siteUrl.replace(/^https?:\/\//, '')
  const alerter = createErrorAlerter({
    site,
    async send(mail) { for (const to of config.adminEmails) await mailer.send({ to, ...mail }) },
    // a warning, not an error: a failed alert must not raise another alert
    onSendError: (e) => log.warn('alert mail failed', { error: e instanceof Error ? e.message : String(e) }),
  })
  const stop = onLog((entry) => alerter.see(entry))
  log.info('error alerts on', { recipients: config.adminEmails.size })
  return { stop }
}
