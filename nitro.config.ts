import { defineConfig } from 'nitro/config'
import { isLocaleEnabled } from './src/lib/locales'

const MONTH = 60 * 60 * 24 * 30
const PRIVATE = 'private, no-store'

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
        'Content-Security-Policy': "default-src 'self'; base-uri 'self'; frame-ancestors 'self'; img-src 'self' data: blob: https:; font-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.google-analytics.com https://www.clarity.ms https://*.clarity.ms; connect-src 'self' https://www.google-analytics.com https://region1.google-analytics.com https://www.googletagmanager.com https://*.clarity.ms https://c.bing.com",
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
