/* New or returning? Decided in the browser only: the server always renders the new-visitor page (cheap, cacheable,
 * the same for everyone). A tiny inline script, run before the first paint, sets <html data-visitor="returning">
 * so CSS can hide the new-visitor hero and hold the space of the returning view: no flash and no layout shift; then
 * React, after hydration, swaps in the returning view. Hydration never differs from the server HTML because the
 * first client render ignores storage (see useVisitorMode). */
import { CARAVAN_KEY, hasJourney, readCaravan } from './caravan'
import type { KeyValue } from '../safeStorage'

export type VisitorMode = 'new' | 'returning'

export function visitorMode(s: KeyValue | null): VisitorMode {
  return s && hasJourney(readCaravan(s)) ? 'returning' : 'new'
}

/** The same rule as visitorMode (hasJourney), as a string for an inline <script>, run before the first paint. A test
 * runs it against the same storage states as visitorMode. */
export const VISITOR_BOOT_SCRIPT = `(function(){try{var c=JSON.parse(localStorage.getItem(${JSON.stringify(CARAVAN_KEY)})||'null');var d=/^\\d{4}-\\d{2}-\\d{2}$/;if(c&&typeof c==='object'&&(c.firstStop&&d.test(c.firstStop.answeredOn)||c.fire&&Array.isArray(c.fire.days)&&c.fire.days.some(function(x){return typeof x==='string'&&d.test(x)})))document.documentElement.setAttribute('data-visitor','returning')}catch(e){}})()`
