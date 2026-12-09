/* «هم‌زادروز تو»: notable Iranians born on the reader's day. Shapes shared by server and screens. */
import type { Cited } from '../birthday/types'

export interface Twin {
  id: string
  name: string
  role: string
  /** the Gregorian birth date, as the source gives it */
  born: { y: number; m: number; d: number }
  /** the same day in the Solar Hijri calendar */
  jalali: { y: number; m: number; d: number }
  sources: Cited[]
  /** a page of this site about the person, when there is one */
  href?: string
}

export interface TwinMatch extends Twin {
  /** same Solar Hijri day, same Gregorian day, or the nearest days (`offset` days away; negative = before) */
  match: 'jalali' | 'gregorian' | 'near'
  offset: number
}

export interface TwinsResult {
  /** the reader's Solar Hijri day, MM-DD */
  key: string
  twins: TwinMatch[]
}

/** the share card of a twin page: its own when someone shares the Solar Hijri day (see src/server/retention/og.ts),
 * otherwise the day's birthday card */
export const twinCard = (r: TwinsResult) => (r.twins.some((t) => t.match === 'jalali') ? `/og/twin/${r.key}.jpg` : `/og/birthday/${r.key}.jpg`)

export const twinPath = (key: string) => `/birthday/twin/${key}`
