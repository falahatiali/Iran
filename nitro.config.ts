import { defineConfig } from 'nitro/config'
import { isLocaleEnabled } from './src/lib/locales'

const MONTH = 60 * 60 * 24 * 30
const PRIVATE = 'private, no-store'

/** Telegram Web (web.telegram.org/k and /a) shows a Mini App in an iframe; the phone and desktop apps use a webview,
 * which needs no frame permission. Only the Mini App's own paths may be framed, and only by Telegram Web. */
export const TELEGRAM_FRAME_ANCESTORS = ['https://web.telegram.org']
/** telegram-web-app.js, which a Mini App must load from Telegram (https://core.telegram.org/bots/webapps) */
export const TELEGRAM_SCRIPT_ORIGIN = 'https://telegram.org'

export function csp({ frameAncestors = [] as string[], scripts = [] as string[] } = {}) {
  return [
    "default-src 'self'",
    "base-uri 'self'",
    `frame-ancestors ${["'self'", ...frameAncestors].join(' ')}`,
    "img-src 'self' data: blob: https:",
    "font-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    `script-src ${["'self'", "'unsafe-inline'", ...scripts, 'https://www.googletagmanager.com', 'https://www.google-analytics.com', 'https://www.clarity.ms', 'https://*.clarity.ms'].join(' ')}`,
    'connect-src \'self\' https://www.google-analytics.com https://region1.google-analytics.com https://www.googletagmanager.com https://*.clarity.ms https://c.bing.com',
  ].join('; ')
}

/** The Mini App: framable by Telegram Web, allowed to load Telegram's script, and kept by no shared cache (it is
 * a per-reader surface: a verified Telegram user, their own game; its HTML never needs the edge). */
const MINI_APP_HEADERS = {
  'Cache-Control': PRIVATE,
  'Content-Security-Policy': csp({ frameAncestors: TELEGRAM_FRAME_ANCESTORS, scripts: [TELEGRAM_SCRIPT_ORIGIN] }),
  // X-Frame-Options has no allow-list form, and route rules can only override /**'s SAMEORIGIN, not drop it: it is
  // emptied here. Browsers ignore X-Frame-Options anyway once a CSP frame-ancestors is present (HTML standard,
  // "check a navigation response's adherence to X-Frame-Options"); e2e/tg.spec.ts frames the page to prove it.
  'X-Frame-Options': '',
}

export default defineConfig({
  routeRules: {
    // Temporary: English is off. 302 (not 301) so the URLs can come back later.
    ...(!isLocaleEnabled('en')
      ? {
          '/en': { redirect: { to: '/', status: 302 } },
          '/en/**': { redirect: { to: '/**', status: 302 } },
        }
      : {}),
    // HTML and routes: always revalidate, but without `no-store`, which bars the back/forward cache
    '/**': {
      headers: {
        'Cache-Control': 'public, max-age=0, s-maxage=120, stale-while-revalidate=60',
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'SAMEORIGIN',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
        'Content-Security-Policy': csp(),
      },
    },
    // Anything that depends on who is asking is private: server functions, the admin pages, and the pages whose HTML
    // is rendered for the signed-in reader (the account forms, the panel, profiles: a profile shows its owner more).
    // Note: Cloudflare's own cache rule may ignore these headers; docs/accounts.md says which paths it must bypass.
    '/_serverFn/**': { headers: { 'Cache-Control': PRIVATE } },
    '/admin/**': { headers: { 'Cache-Control': PRIVATE } },
    '/account/**': { headers: { 'Cache-Control': PRIVATE } },
    '/me': { headers: { 'Cache-Control': PRIVATE } },
    '/u/**': { headers: { 'Cache-Control': PRIVATE } },
    // the anniversary calendar (docs/following.md): the same for everyone who asks with the same link; calendars poll
    // it about daily, and the edge may keep a copy for a few hours
    '/calendar/**': { headers: { 'Cache-Control': 'public, max-age=3600, s-maxage=21600' } },
    // the birthday share cards (server/birthday/cardRender.ts): an image per day, size and name, the same for whoever
    // opens the link; a day's card changes only with the site's data
    '/card/**': { headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400' } },
    '/tg': { headers: MINI_APP_HEADERS },
    '/tg/**': { headers: MINI_APP_HEADERS },
    // Immutable cache for hashed assets
    '/assets/**': {
      headers: {
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    },
    // Fonts and media keep their names when edited, so cache them for a month and refresh in the background
    '/fonts/**': {
      headers: {
        'Cache-Control': `public, max-age=${MONTH}, stale-while-revalidate=${MONTH}`,
      },
    },
    '/media/**': {
      headers: {
        'Cache-Control': `public, max-age=${MONTH}, stale-while-revalidate=${MONTH}`,
      },
    },
  },
  // Return 404 for missing assets instead of serving HTML
  errorHandler: './server/error.ts',
})
