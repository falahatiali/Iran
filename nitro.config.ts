import { defineConfig } from 'nitro/config'
import { isLocaleEnabled } from './src/lib/locales'
import { CACHE_BY_PATH, cacheControl } from './src/server/cachePolicy'

/** Telegram Web (web.telegram.org/k and /a) shows a Mini App in an iframe; the phone and desktop apps use a webview,
 * which needs no frame permission. Only the Mini App's own paths may be framed, and only by Telegram Web. */
export const TELEGRAM_FRAME_ANCESTORS = ['https://web.telegram.org']
/** telegram-web-app.js (the Mini App, https://core.telegram.org/bots/webapps) and telegram-widget.js (the Login
 * Widget on every sign-in page) both load from here, so every page may run it. */
export const TELEGRAM_SCRIPT_ORIGIN = 'https://telegram.org'
/** The Login Widget's button is an iframe from this origin. */
export const TELEGRAM_LOGIN_FRAME_ORIGIN = 'https://oauth.telegram.org'

export function csp({ frameAncestors = [] as string[] } = {}) {
  return [
    "default-src 'self'",
    "base-uri 'self'",
    `frame-ancestors ${["'self'", ...frameAncestors].join(' ')}`,
    `frame-src 'self' ${TELEGRAM_LOGIN_FRAME_ORIGIN}`,
    "img-src 'self' data: blob: https:",
    "font-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    `script-src ${["'self'", "'unsafe-inline'", TELEGRAM_SCRIPT_ORIGIN, 'https://www.googletagmanager.com', 'https://www.google-analytics.com', 'https://www.clarity.ms', 'https://*.clarity.ms'].join(' ')}`,
    'connect-src \'self\' https://www.google-analytics.com https://region1.google-analytics.com https://www.googletagmanager.com https://*.clarity.ms https://c.bing.com',
  ].join('; ')
}

/** The Mini App: framable by Telegram Web and kept by no shared cache (it is
 * a per-reader surface: a verified Telegram user, their own game; its HTML never needs the edge). */
const MINI_APP_HEADERS = {
  'Cache-Control': cacheControl('/tg'),
  'Content-Security-Policy': csp({ frameAncestors: TELEGRAM_FRAME_ANCESTORS }),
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
    // Cache-Control comes from src/server/cachePolicy.ts (the reasons are there); this file only applies it by path
    '/**': {
      headers: {
        'Cache-Control': cacheControl('/**'),
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'SAMEORIGIN',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
        'Content-Security-Policy': csp(),
      },
    },
    // every other path of the policy (private: server functions, admin, account, profiles; immutable assets; …).
    // Cloudflare's own cache rule may ignore these headers; docs/accounts.md says which paths it must bypass.
    ...Object.fromEntries(Object.keys(CACHE_BY_PATH).filter((p) => p !== '/**' && !p.startsWith('/tg')).map((p) => [p, { headers: { 'Cache-Control': cacheControl(p) } }])),
    '/tg': { headers: MINI_APP_HEADERS },
    '/tg/**': { headers: MINI_APP_HEADERS },
  },
  // Return 404 for missing assets instead of serving HTML
  errorHandler: './server/error.ts',
})
