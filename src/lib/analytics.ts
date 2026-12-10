/** Google Analytics 4. The measurement ID is public (it ships in every page), not a secret. */
export const GA_ID: string = import.meta.env?.VITE_GA_ID ?? 'G-8VDDV8ZLFD'

/** Production builds only; an empty VITE_GA_ID turns analytics off. */
export const gaEnabled = (prod: boolean = import.meta.env?.PROD ?? false, id: string = GA_ID) => prod && /^G-[A-Z0-9]+$/.test(id)

type Gtag = (...args: unknown[]) => void

/** A page view is a new path or query; a move to an anchor on the same page (/#river, /#d-elam) is not. */
export function isPageChange(from: { pathname: string; searchStr?: string } | undefined, to: { pathname: string; searchStr?: string }): boolean {
  if (!from) return false
  return from.pathname !== to.pathname || (from.searchStr ?? '') !== (to.searchStr ?? '')
}

/** Client-side navigations; the first page_view comes from the config call in /ga-init.js. */
export function trackPageView(href: string) {
  const gtag = (window as unknown as { gtag?: Gtag }).gtag
  if (!gtag) return
  gtag('event', 'page_view', { page_path: href, page_location: window.location.href, page_title: document.title })
}

/** Tags every later event with a GA4 content group (a built-in dimension: no property setting needed). The Mini App
 * uses it so its visits, and the site pages opened inside Telegram, read apart from the website's. */
export const MINI_APP_CONTENT_GROUP = 'telegram_miniapp'
export function setContentGroup(group: string) {
  const gtag = (window as unknown as { gtag?: Gtag }).gtag
  if (gtag) gtag('set', { content_group: group })
}
