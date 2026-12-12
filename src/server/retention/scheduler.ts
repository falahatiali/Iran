/* Runs the retention sender inside the app process: a first run shortly after start, then every few minutes.
 * Safe with two containers at once and across restarts (see ./job.ts); a run never overlaps the previous one in
 * this process. Started by server/plugins/retention.ts; off unless RETENTION_NOTIFICATIONS=on and
 * RETENTION_SCHEDULER is not off. */
import { readConfig } from '../comments/config'
import { createMailer } from '../comments/mailer'
import { createStorage } from '../comments/storage'
import { serviceSecret } from '../comments/service'
import { readRetentionConfig } from './config'
import { emailNotifier, telegramNotifier, type Notifier } from './channels'
import { retentionJob } from './job'
import { tokenSigner } from './tokens'
import type { ReminderChannel } from '../../lib/retention/remind'
import { anniversaryIndex } from '../following/anniversaries'
import { followedAnniversaries } from '../following/reminders'
import { createLogger } from '../log'

const log = createLogger('retention')

export const TICK_MS = 5 * 60_000
const FIRST_RUN_MS = 30_000

/** Repeats `run` every `every` ms, never two at once; the timer never keeps the process alive. */
export function repeat(run: () => Promise<unknown>, every: number, first: number, onError: (e: unknown) => void) {
  let busy = false
  const tick = async () => {
    if (busy) return
    busy = true
    try { await run() } catch (e) { onError(e) } finally { busy = false }
  }
  const start = setTimeout(() => { void tick() }, first)
  const timer = setInterval(() => { void tick() }, every)
  start.unref?.()
  timer.unref?.()
  return { tick, stop: () => { clearTimeout(start); clearInterval(timer) } }
}

export async function startRetentionScheduler(env: NodeJS.ProcessEnv = process.env) {
  const config = readConfig(env)
  const r = readRetentionConfig(env, config.mail.transport)
  if (!r.scheduler || (!r.email && !r.telegram)) return null
  const db = await createStorage({ env })
  const notifiers: Partial<Record<ReminderChannel, Notifier>> = {
    ...(r.email ? { email: emailNotifier(createMailer(config.mail)) } : {}),
    ...(r.telegram && r.botToken ? { telegram: telegramNotifier({ token: r.botToken, api: r.telegramApi }) } : {}),
  }
  const job = retentionJob({
    repo: db.retention, notifiers, tokens: tokenSigner(await serviceSecret(db, config)), siteUrl: config.siteUrl, sendHour: r.sendHour,
    anniversaries: followedAnniversaries(db, anniversaryIndex()),
  })
  log.info('sender on', { channels: Object.keys(notifiers), sendHourTehran: r.sendHour })
  return repeat(() => job.run(), TICK_MS, FIRST_RUN_MS, (e) => log.error('run failed', e))
}
