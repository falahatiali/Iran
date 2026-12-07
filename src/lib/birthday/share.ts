/* The share path, link and text of a birthday. Only the day and month travel: never the year. Pure. */
import type { BirthdayDay } from './types'

export const birthdayPath = (key: string) => `/birthday/${key}`

/** a short, spoiler-free line for the share sheet: the day, and the first real thing the site has for it */
export function shareText(day: Pick<BirthdayDay, 'labels' | 'festivals' | 'history'>): string {
  const lead = `زادروز من، ${day.labels.jalali}، در تاریخ ایران:`
  const fest = day.festivals[0]
  if (fest) return `${lead} هم‌روز با ${fest.name}. زادروز تو چه روزی است؟`
  const e = day.history.match === 'exact' ? day.history.entries[0] : undefined
  if (e) return `${lead} ${e.page}، ${e.title}. زادروز تو چه روزی است؟`
  return `${lead} ببین در روزهای نزدیک به آن چه گذشته است. زادروز تو چه روزی است؟`
}

/** UTM tags on a shared link, so the admin report can tell which share brought a visit */
export const withUtm = (url: string, medium: 'web_share' | 'copy' | 'telegram') =>
  `${url}${url.includes('?') ? '&' : '?'}utm_source=birthday_share&utm_medium=${medium}`
