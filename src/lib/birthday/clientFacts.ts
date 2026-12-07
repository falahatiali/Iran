/* What the browser tells the birthday log about itself: time zone, screen, language, where the reader came from.
 * No identifiers. The first landing of a tab keeps its referrer and UTM tags in sessionStorage, so a lookup made
 * after a few clicks still knows how the reader arrived. */
import type { BirthdayClientFacts } from './types'

const KEY = 'iiraan-landing'

interface Landing { referrer?: string; utmSource?: string; utmMedium?: string; utmCampaign?: string }

function landing(): Landing {
  try {
    const kept = sessionStorage.getItem(KEY)
    if (kept) return JSON.parse(kept) as Landing
  } catch { /* storage denied */ }
  const q = new URLSearchParams(location.search)
  const ref = document.referrer && !document.referrer.startsWith(location.origin) ? document.referrer : undefined
  const l: Landing = { referrer: ref, utmSource: q.get('utm_source') ?? undefined, utmMedium: q.get('utm_medium') ?? undefined, utmCampaign: q.get('utm_campaign') ?? undefined }
  try { sessionStorage.setItem(KEY, JSON.stringify(l)) } catch { /* storage denied */ }
  return l
}

/** Call once early (the page mounting) so the landing is remembered before any in-site navigation. */
export const rememberLanding = () => { if (typeof window !== 'undefined') landing() }

export function clientFacts(path: string): BirthdayClientFacts {
  let timeZone: string | undefined
  try { timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone } catch { /* old engine */ }
  return {
    ...landing(),
    tzOffset: -new Date().getTimezoneOffset(),
    timeZone,
    screenW: Math.round(screen.width),
    screenH: Math.round(screen.height),
    touch: (navigator.maxTouchPoints ?? 0) > 1,
    lang: navigator.language,
    path,
  }
}
