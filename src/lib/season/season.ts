/** «هر جمعه یک قسمت»: a journey read at one step a week, handed to the reader's own calendar. Pure date work. */

const DAY = 86_400_000
export type Ymd = { y: number; m: number; d: number }

export const toYmd = (ms: number): Ymd => { const t = new Date(ms); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() } }
const toMs = ({ y, m, d }: Ymd) => Date.UTC(y, m - 1, d)

/** `YYYY-MM-DD` of a real day within a year of `now`, else null: a feed link never asks for a far-off or invalid start */
export function parseFrom(raw: string | null, now: number): Ymd | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw ?? '')
  if (!m) return null
  const ymd = { y: Number(m[1]), m: Number(m[2]), d: Number(m[3]) }
  const ms = toMs(ymd)
  const back = toYmd(ms)
  if (back.y !== ymd.y || back.m !== ymd.m || back.d !== ymd.d) return null
  return Math.abs(ms - now) <= 366 * DAY ? ymd : null
}

/** the first Friday on or after a day */
export function fridayOnOrAfter(day: Ymd): Ymd {
  const ms = toMs(day)
  const wd = new Date(ms).getUTCDay()
  return toYmd(ms + ((5 - wd + 7) % 7) * DAY)
}

/** `count` Fridays, one a week, from the first on or after `from` */
export function fridays(from: Ymd, count: number): Ymd[] {
  const first = toMs(fridayOnOrAfter(from))
  return Array.from({ length: count }, (_, i) => toYmd(first + i * 7 * DAY))
}

export const ymdKey = ({ y, m, d }: Ymd) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
