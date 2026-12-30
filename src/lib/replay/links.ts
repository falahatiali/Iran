/* Where the pages of «نامه می‌رسد» live, and what a shared link carries. A shared instalment's link holds the
 * sender's start day (`from`), so the page can tell which instalments the sender had open that day. */
import { dayNumber } from './engine'

export const replayPath = (series: string) => `/replay/${series}`
export const instalmentPath = (series: string, id: string, from?: string) => `/replay/n/${series}/${id}${from ? `?from=${from}` : ''}`
/** the `from` of a link, when it is a real day */
export const parseFrom = (s: Record<string, unknown>): { from?: string } => (dayNumber(s.from) !== null ? { from: s.from as string } : {})
