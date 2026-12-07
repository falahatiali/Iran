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

export const MINI_APP_ROOT = '/tg'
/** The Mini App's own screens (bare layout, Telegram theme); every other path is a site page. */
export const isMiniAppPath = (path: string) => path === MINI_APP_ROOT || path.startsWith(`${MINI_APP_ROOT}/`)

export type LinkRoute =
  | { kind: 'internal'; href: string }
  | { kind: 'telegram'; url: string }
  | { kind: 'external'; url: string }
  | { kind: 'ignore' }

/** Where a clicked link should go inside a Telegram client: our own pages through the router (the webview never
 * reloads, so the embedding rules of /tg keep applying), t.me links inside Telegram, other sites in the browser. */
export function routeLink(href: string, here: string): LinkRoute {
  let u: URL, base: URL
  try { base = new URL(here); u = new URL(href, base) } catch { return { kind: 'ignore' } }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return { kind: 'ignore' }
  if (u.origin === base.origin) {
    // a jump within the same page is the browser's job
    if (u.pathname === base.pathname && u.search === base.search && u.hash) return { kind: 'ignore' }
    return { kind: 'internal', href: u.pathname + u.search + u.hash }
  }
  if (u.protocol === 'https:' && (u.hostname === 't.me' || u.hostname === 'telegram.me')) return { kind: 'telegram', url: u.href }
  return { kind: 'external', url: u.href }
}
