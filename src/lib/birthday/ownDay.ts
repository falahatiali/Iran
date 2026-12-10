import type { BirthdayDay } from './types'

/** A day has something of its own when a festival starts on it, or a birth or an event falls on that very day:
 * those days are in the sitemap; the others show nearby days and stay out of search. */
export const hasOwnDay = (day: Pick<BirthdayDay, 'festivals' | 'births' | 'events'>) =>
  day.festivals.length > 0 || day.births.some((x) => x.offset === 0) || day.events.some((x) => x.offset === 0)
