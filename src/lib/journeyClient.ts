/* The browser's side of «مسیر خواننده»: the visit a tab is on, and the rule for when nothing is sent at all.
 * Pure of the DOM where it can be, so the rules are testable. */
import { CONSENT_KEY, parseConsent } from './consent'

export const VISIT_KEY = 'ih.visit'
/** a visit that has been quiet this long is over; the next page begins a new one */
export const VISIT_IDLE = 30 * 60_000
/** no key, pointer or scroll for this long: the reader is not reading */
export const READER_IDLE = 60_000
export const MAX_PAGE_MS = 30 * 60_000

export interface Visit { id: string; n: number; at: number; prev: string | null }

/** Pages that are never logged: the admin's, the account's own, and the reader's panel. */
export const skipPath = (path: string) => /^\/(?:admin|account|me)(?:\/|$)/.test(path)

/** The visitor asked not to be followed: Do Not Track, Global Privacy Control, or «نه» on the site's own banner. */
export function optedOut(nav: { doNotTrack?: string | null; globalPrivacyControl?: boolean }, consentRaw: string | null): boolean {
  if (nav.doNotTrack === '1' || nav.globalPrivacyControl === true) return true
  return parseConsent(consentRaw)?.choice === 'denied'
}

export function newVisitId(random: (bytes: Uint8Array) => void): string {
  const b = new Uint8Array(16)
  random(b)
  let s = ''
  for (const x of b) s += x.toString(16).padStart(2, '0')
  return s.slice(0, 24)
}

/** The visit this page belongs to and its place in it; a new visit after a long quiet. */
export function nextStep(stored: Visit | null, now: number, makeId: () => string): { visit: Visit; seq: number; prev: string | null } {
  const live = stored && /^[A-Za-z0-9_-]{16,32}$/.test(stored.id) && now - stored.at < VISIT_IDLE && now >= stored.at - 60_000 && stored.n < 399 ? stored : null
  if (!live) return { visit: { id: makeId(), n: 0, at: now, prev: null }, seq: 0, prev: null }
  return { visit: { ...live, n: live.n + 1, at: now }, seq: live.n + 1, prev: live.prev }
}

export const deviceOf = (width: number) => (width < 640 ? 'mobile' : width < 1024 ? 'tablet' : 'desktop')
export const CONSENT_STORE_KEY = CONSENT_KEY
