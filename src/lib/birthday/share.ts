/* The share path, link and text of a birthday. Only the day and month travel: never the year. Pure. */
import type { DayCardText } from '../og/dayCard'

export const birthdayPath = (key: string) => `/birthday/${key}`

/** a short, spoiler-free line for the share sheet: the card's big line and its first small one (no year) */
export function shareText(card: Pick<DayCardText, 'big' | 'lines'>): string {
  return `${card.big}؛ ${card.lines[0]}. شناسنامهٔ تاریخی روز تو چیست؟`
}

/** How a card left the page; noted on the reader's own lookup and counted in the admin report. */
export const SHARE_METHODS = ['web_share', 'copy', 'telegram', 'save'] as const
export type ShareMethod = (typeof SHARE_METHODS)[number]
export const isShareMethod = (x: unknown): x is ShareMethod => (SHARE_METHODS as readonly unknown[]).includes(x)

/** UTM tags on a shared link, so the admin report can tell which share brought a visit */
export const withUtm = (url: string, medium: Exclude<ShareMethod, 'save'>) =>
  `${url}${url.includes('?') ? '&' : '?'}utm_source=birthday_share&utm_medium=${medium}`
