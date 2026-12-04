/* Where readers can follow the site. The Telegram channel is one value: set TELEGRAM_CHANNEL_URL in the server env
 * (or fill DEFAULT_TELEGRAM_CHANNEL below). While it is empty, the Telegram button is not shown anywhere. */

export const DEFAULT_TELEGRAM_CHANNEL = ''

/** A public t.me link, or null. Anything else (another host, a script URL) is refused. */
export function telegramUrl(raw: string | undefined | null): string | null {
  const v = (raw ?? '').trim()
  if (!v) return null
  try {
    const u = new URL(v.startsWith('@') ? `https://t.me/${v.slice(1)}` : v)
    if (u.protocol !== 'https:' || !['t.me', 'telegram.me'].includes(u.hostname)) return null
    if (!/^\/[A-Za-z0-9_+]{3,64}\/?$/.test(u.pathname)) return null
    return `https://t.me${u.pathname.replace(/\/$/, '')}`
  } catch { return null }
}

export interface FollowConfig { telegram: string | null }
