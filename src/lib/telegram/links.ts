/* Telegram links the Mini App builds. Pure, shared by the server (config) and the browser (sharing). */

/** A direct Mini App link (https://t.me/<bot>/<app>) or a main Mini App link (https://t.me/<bot>), or null.
 * Bot usernames end in "bot" (https://core.telegram.org/bots/features#botfather); anything else is refused. */
export function miniAppBase(raw: string | undefined | null): string | null {
  const v = (raw ?? '').trim()
  if (!v) return null
  let u: URL
  try { u = new URL(v) } catch { return null }
  if (u.protocol !== 'https:' || !['t.me', 'telegram.me'].includes(u.hostname) || u.search || u.hash) return null
  const m = /^\/([A-Za-z][A-Za-z0-9_]{2,30}[Bb][Oo][Tt])(?:\/([A-Za-z0-9_]{3,30}))?\/?$/.exec(u.pathname)
  if (!m) return null
  return `https://t.me/${m[1]}${m[2] ? `/${m[2]}` : ''}`
}

/** Telegram's share sheet: the user picks a chat and the text arrives with the link
 * (https://core.telegram.org/api/links#share-links). */
export function shareUrl(url: string, text: string): string {
  return `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`
}
