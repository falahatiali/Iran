/* The clock of a time zone, read from the browser's own zone database (Intl), so daylight-saving time is always right.
 * Pure given a `Date`. */
import { dayOf, type Day } from './convert'
import { fa } from '../format'

export interface Wall { h: number; mi: number; s: number; y: number; m: number; d: number }

const cache = new Map<string, Intl.DateTimeFormat>()
function formatter(tz: string) {
  let f = cache.get(tz)
  if (!f) {
    f = new Intl.DateTimeFormat('en-US-u-ca-gregory-nu-latn', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' })
    cache.set(tz, f)
  }
  return f
}

/** the wall clock and date in a time zone at an instant */
export function wallIn(tz: string, at: Date): Wall {
  const out: Record<string, number> = {}
  for (const p of formatter(tz).formatToParts(at)) if (p.type !== 'literal') out[p.type] = Number(p.value)
  return { h: out.hour % 24, mi: out.minute, s: out.second, y: out.year, m: out.month, d: out.day }
}

export const two = (n: number) => String(n).padStart(2, '0')
/** «۱۴:۰۵» */
export const hm = (w: Wall) => fa(`${two(w.h)}:${two(w.mi)}`)
/** «۱۴:۰۵:۰۹» */
export const hms = (w: Wall) => fa(`${two(w.h)}:${two(w.mi)}:${two(w.s)}`)

export const dayAt = (tz: string, at: Date): Day => { const w = wallIn(tz, at); return dayOf({ y: w.y, m: w.m, d: w.d }) }

/** minutes the zone is ahead of UTC at an instant */
export function offsetMinutes(tz: string, at: Date): number {
  const w = wallIn(tz, at)
  const asUtc = Date.UTC(w.y, w.m - 1, w.d, w.h, w.mi, w.s)
  return Math.round((asUtc - Math.floor(at.getTime() / 1000) * 1000) / 60000)
}

/** «+۳:۳۰» / «−۸» : the offset of a zone from Tehran's clock, in hours and minutes */
export function offsetFromTehran(tz: string, at: Date): { minutes: number; text: string } {
  const diff = offsetMinutes(tz, at) - offsetMinutes('Asia/Tehran', at)
  if (diff === 0) return { minutes: 0, text: 'هم‌ساعت با تهران' }
  const a = Math.abs(diff)
  const t = a % 60 ? `${fa(Math.floor(a / 60))}:${fa(two(a % 60))}` : fa(Math.floor(a / 60))
  return { minutes: diff, text: `${diff > 0 ? t + ' ساعت جلوتر' : t + ' ساعت عقب‌تر'} از تهران` }
}

/** 'day' between 06 and 18 on the wall clock, else 'night' (the sun or the moon on the card; not an astronomical claim) */
export const isDay = (w: Wall) => w.h >= 6 && w.h < 18

/** how the zone's calendar day stands against Tehran's: -1 yesterday, 0 the same day, 1 tomorrow */
export function dayShift(tz: string, at: Date): -1 | 0 | 1 {
  const a = wallIn(tz, at), t = wallIn('Asia/Tehran', at)
  const x = Date.UTC(a.y, a.m - 1, a.d), y = Date.UTC(t.y, t.m - 1, t.d)
  return x < y ? -1 : x > y ? 1 : 0
}
