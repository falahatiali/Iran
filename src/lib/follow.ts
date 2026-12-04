/* Where readers can follow the site. The Telegram channel defaults to the site's public channel below.
 * TELEGRAM_CHANNEL_URL in the server env overrides it; setting it to an empty string hides the Telegram button. */

export const DEFAULT_TELEGRAM_CHANNEL = 'https://t.me/iiraanhistory'

/** The channel to show: the env value when it is set (even to ''), otherwise the default. */
export function telegramChannel(env: string | undefined): string | null {
  return telegramUrl(env === undefined ? DEFAULT_TELEGRAM_CHANNEL : env)
}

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
