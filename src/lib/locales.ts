/** Locales the site can serve. English routes and translations stay in the repo;
 * this list is the only switch that turns a locale on or off. */
export const LOCALES = ['fa', 'en'] as const
export type Locale = (typeof LOCALES)[number]

export const DEFAULT_LOCALE: Locale = 'fa'

/**
 * Locales currently served to visitors.
 * English is temporarily disabled because the translation is incomplete.
 * To turn English back on, add `'en'` to this list (so it reads `['fa', 'en']`).
 * That also restores the language switcher, `/en` URLs, sitemap entries and hreflang tags.
 */
export const ENABLED_LOCALES: readonly Locale[] = ['fa']

export function isLocaleEnabled(locale: Locale): boolean {
  return ENABLED_LOCALES.includes(locale)
}

/** True for `/en` and every path under it. */
export function isEnglishPath(pathname: string): boolean {
  const path = pathname.split(/[?#]/)[0] || '/'
  return path === '/en' || path.startsWith('/en/')
}

/** The Persian equivalent of a path: `/en/cylinder` → `/cylinder`, `/en` → `/`. */
export function toFarsiPath(pathname: string): string {
  const path = pathname.split(/[?#]/)[0] || '/'
  if (path === '/en' || path === '/en/') return '/'
  if (path.startsWith('/en/')) return path.slice(3) || '/'
  return path
}

/** fa / en / x-default when English is on; fa and x-default only when it is off. */
export function localeAlternates(faPath: string, enPath: string): { hrefLang: string; path: string }[] {
  const set = [
    { hrefLang: 'fa', path: faPath },
    { hrefLang: 'x-default', path: faPath },
  ]
  if (isLocaleEnabled('en')) set.splice(1, 0, { hrefLang: 'en', path: enPath })
  return set
}
