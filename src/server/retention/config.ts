/* What «یادآوری تولد» and «امروز در تاریخ ایران» read from the environment. Everything is off unless
 * RETENTION_NOTIFICATIONS=on, and then each channel only when its transport is configured. See docs/retention.md. */
import type { MailTransport } from '../comments/config'

export interface RetentionConfig {
  /** confirm links go out by mail and digests can be mailed */
  email: boolean
  /** subscriptions from the Mini App, messages by the bot */
  telegram: boolean
  /** this process sends the due messages (off in a staging copy or a test server) */
  scheduler: boolean
  /** the Tehran hour from which the day's messages go out */
  sendHour: number
  botToken: string | null
  /** the Bot API origin (a stand-in in tests) */
  telegramApi: string
}

const on = (v: string | undefined, fallback: boolean) => {
  const s = (v ?? '').trim().toLowerCase()
  return s === '' ? fallback : s === 'on' || s === 'true' || s === '1'
}

export function readRetentionConfig(env: NodeJS.ProcessEnv, mail: MailTransport): RetentionConfig {
  const master = on(env.RETENTION_NOTIFICATIONS, false)
  const botToken = env.TELEGRAM_BOT_TOKEN?.trim() || null
  const hour = Number(env.RETENTION_SEND_HOUR ?? 9)
  return {
    email: master && mail !== 'disabled' && on(env.RETENTION_EMAIL, true),
    telegram: master && !!botToken && on(env.RETENTION_TELEGRAM, true),
    scheduler: master && on(env.RETENTION_SCHEDULER, true),
    sendHour: Number.isInteger(hour) && hour >= 0 && hour <= 23 ? hour : 9,
    botToken,
    telegramApi: (env.TELEGRAM_API_BASE?.trim() || 'https://api.telegram.org').replace(/\/+$/, ''),
  }
}
