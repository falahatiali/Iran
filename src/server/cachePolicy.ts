/* Every Cache-Control the site sends, in one place (nitro.config.ts applies them by path; the tests in
 * cacheHeaders.test.ts hold them). Three questions decide a response's line:
 *   1. Does it depend on who asks (session, account, admin, a Telegram user)? → private, never stored.
 *   2. Is its name a content hash? → immutable for a year.
 *   3. Otherwise it is public HTML, the same for every reader until the next deploy (pages are prerendered; what
 *      changes by day or by reader — the home page's journey, «برگ امروز», the riddle — is filled in by the browser).
 *
 * Why public HTML is short at the edge (5 minutes, then up to 5 more served stale while refreshing) and not an hour:
 * the deploy does not purge Cloudflare, and HTML names the hashed files of its own build, which the new container
 * no longer serves. A long edge copy would keep old HTML pointing at missing files after a deploy. The worst case is
 * ten minutes of the previous build, which still reads fine (the HTML is complete; the chunk-reload guard in the
 * root recovers navigation). Browsers keep no copy (max-age=0) but may revalidate and use the back/forward cache,
 * which `no-store` would bar. Raise s-maxage only together with a purge step in the deploy. */
const YEAR = 60 * 60 * 24 * 365
const MONTH = 60 * 60 * 24 * 30

export const CACHE = {
  /** per-reader: the session, the account and admin pages, server functions, the Telegram Mini App */
  private: 'private, no-store',
  /** content-hashed build files */
  immutable: `public, max-age=${YEAR}, immutable`,
  /** public HTML (history pages, the home page, everything prerendered) */
  page: 'public, max-age=0, s-maxage=300, stale-while-revalidate=300',
  /** the anniversary calendar: the same for everyone with the link; calendar apps poll it about daily */
  calendar: 'public, max-age=3600, s-maxage=21600',
  /** the birthday share cards (server/birthday/cardRender.ts): an image per day, size and name, the same for whoever
   *  opens the link; a day's card changes only with the site's data */
  card: 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400',
  /** fonts and media: stable names, rarely edited, refreshed in the background */
  longLived: `public, max-age=${MONTH}, stale-while-revalidate=${MONTH}`,
} as const
export type CacheClass = keyof typeof CACHE

/** path pattern (nitro routeRules syntax) → its cache class. `/**` is the default for anything not listed. */
export const CACHE_BY_PATH: Readonly<Record<string, CacheClass>> = {
  '/**': 'page',
  '/_serverFn/**': 'private',
  '/admin/**': 'private',
  '/account/**': 'private',
  '/me': 'private',
  '/u/**': 'private',
  '/tg': 'private',
  '/tg/**': 'private',
  '/calendar/**': 'calendar',
  '/card/**': 'card',
  '/healthz': 'private',
  '/assets/**': 'immutable',
  '/fonts/**': 'longLived',
  '/media/**': 'longLived',
}

export const cacheControl = (pattern: string): string => CACHE[CACHE_BY_PATH[pattern] ?? 'page']
