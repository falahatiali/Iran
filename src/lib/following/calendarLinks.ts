/* The links of «افزودن به تقویم»: one calendar feed, three ways in. Subscribing (webcal:// or Google Calendar) keeps
 * the calendar in step with the site; downloading gives a one-off copy. Pure. */
import { followParam, type FollowKey } from './keys'

export const FEED_PATH = '/calendar/anniversaries.ics'

/** the feed of these keys, or (no keys) the site's whole anniversary calendar */
export function feedUrl(origin: string, keys: readonly FollowKey[] = []): string {
  const base = `${origin.replace(/\/+$/, '')}${FEED_PATH}`
  return keys.length ? `${base}?f=${followParam(keys)}` : base
}

/** `download` is a same-origin path, so the browser's download attribute works on whichever host serves the page */
export interface CalendarLinks { webcal: string; google: string; download: string }

export function calendarLinks(origin: string, keys: readonly FollowKey[] = []): CalendarLinks {
  const https = feedUrl(origin, keys)
  const webcal = https.replace(/^https?:\/\//, 'webcal://')
  return {
    webcal,
    google: `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcal)}`,
    download: https.slice(https.indexOf(FEED_PATH)),
  }
}
