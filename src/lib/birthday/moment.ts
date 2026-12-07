/* The birth moment: an optional wall-clock time (HH:MM) in an IANA time zone (Iran by default) on a Gregorian date,
 * turned into the exact instant. Iran kept daylight saving time in many years until 1401 (2022), so a wall time can
 * fall in the hour the clocks skipped (it is read as the same instant one hour later, as a clock would show it) or in
 * the hour they repeated (read as the first of the two, and flagged). Pure; the zone rules come from the runtime's
 * tz database through Intl. Also: sunrise and sunset for Tehran (NOAA's solar equations) to say whether it was day. */

export const IRAN_TZ = 'Asia/Tehran'

export interface BirthTime { h: number; min: number }
export interface BirthMoment {
  /** the instant, ms since 1970 UTC */
  utc: number
  tz: string
  /** the zone's offset from UTC at that instant, in minutes (Tehran: 210, or 270 in summer time) */
  offsetMin: number
  /** the wall time did not exist (clocks jumped forward) and was moved forward by the jump */
  gap: boolean
  /** the wall time happened twice (clocks went back); the first one is used */
  ambiguous: boolean
}

/** "HH:MM" (Latin or Persian digits) → a time, or null */
export function parseBirthTime(raw: unknown): BirthTime | null {
  if (typeof raw !== 'string') return null
  const s = raw.trim().replace(/[۰-۹]/g, (c) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c))).replace(/[٠-٩]/g, (c) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(c)))
  const m = /^(\d{1,2}):(\d{2})$/.exec(s)
  if (!m) return null
  const h = +m[1], min = +m[2]
  return h <= 23 && min <= 59 ? { h, min } : null
}

export const formatTime = (t: BirthTime) => `${String(t.h).padStart(2, '0')}:${String(t.min).padStart(2, '0')}`

/** a zone the runtime knows, or null */
export function validTz(tz: unknown): string | null {
  if (typeof tz !== 'string' || !tz || tz.length > 64 || !/^[A-Za-z_]+(?:\/[A-Za-z0-9_+-]+){0,2}$|^UTC$/.test(tz)) return null
  try { return new Intl.DateTimeFormat('en-US', { timeZone: tz }).resolvedOptions().timeZone } catch { return null }
}

const fmtCache = new Map<string, Intl.DateTimeFormat>()
function parts(utc: number, tz: string) {
  let f = fmtCache.get(tz)
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' })
    fmtCache.set(tz, f)
  }
  const o: Record<string, number> = {}
  for (const p of f.formatToParts(new Date(utc))) if (p.type !== 'literal' && p.type !== 'era') o[p.type] = Number(p.value)
  return o as { year: number; month: number; day: number; hour: number; minute: number; second: number }
}

/** the zone's offset from UTC at an instant, in minutes */
export function offsetAt(utc: number, tz: string): number {
  const p = parts(utc, tz)
  const wall = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second)
  return Math.round((wall - Math.floor(utc / 1000) * 1000) / 60_000)
}

/** The instant of a wall-clock time in a zone (Gregorian y-m-d), with the DST gap and overlap made explicit. */
export function zonedInstant(g: { y: number; m: number; d: number }, t: BirthTime, tz: string): BirthMoment {
  const wall = Date.UTC(g.y, g.m - 1, g.d, t.h, t.min)
  // every instant whose offset would put it on this wall time: try the offsets seen around it
  const around = [offsetAt(wall - 36 * 3600_000, tz), offsetAt(wall, tz), offsetAt(wall + 36 * 3600_000, tz)]
  const candidates = [...new Set(around)].map((o) => wall - o * 60_000).filter((u) => offsetAt(u, tz) === Math.round((wall - u) / 60_000)).sort((a, b) => a - b)
  if (candidates.length) {
    const utc = candidates[0]
    return { utc, tz, offsetMin: offsetAt(utc, tz), gap: false, ambiguous: candidates.length > 1 }
  }
  // a skipped wall time: read it with the offset before the jump, which lands as far after the jump as it was into the gap
  const before = offsetAt(wall - 36 * 3600_000, tz)
  const utc = wall - before * 60_000
  return { utc, tz, offsetMin: offsetAt(utc, tz), gap: true, ambiguous: false }
}

/** wall time of an instant in a zone */
export function wallTime(utc: number, tz: string): { y: number; m: number; d: number; h: number; min: number } {
  const p = parts(utc, tz)
  return { y: p.year, m: p.month, d: p.day, h: p.hour, min: p.minute }
}

/** Whole minutes from the birth instant to now (null when the birth is in the future). */
export const minutesLived = (birthUtc: number, now: number) => (now >= birthUtc ? Math.floor((now - birthUtc) / 60_000) : null)

export const TEHRAN = { lat: 35.6892, lon: 51.389 } as const

/** Sunrise and sunset (UTC ms) on a Gregorian date at a place: NOAA's solar position equations, zenith 90.833°.
 * Accurate to about a minute; null in polar day or night. */
export function sunTimes(g: { y: number; m: number; d: number }, place: { lat: number; lon: number } = TEHRAN): { sunrise: number; sunset: number } | null {
  const rad = Math.PI / 180
  const noonUtc = Date.UTC(g.y, g.m - 1, g.d, 12)
  const n = (noonUtc - Date.UTC(2000, 0, 1, 12)) / 86_400_000
  // two passes: solar noon from the day, then the hour angle at that noon
  let transit = 2451545 + n - place.lon / 360
  let decl = 0
  for (let i = 0; i < 2; i++) {
    const M = (357.5291 + 0.98560028 * (transit - 2451545)) % 360
    const C = 1.9148 * Math.sin(M * rad) + 0.02 * Math.sin(2 * M * rad) + 0.0003 * Math.sin(3 * M * rad)
    const L = (M + C + 180 + 102.9372) % 360
    transit = 2451545 + n - place.lon / 360 + 0.0053 * Math.sin(M * rad) - 0.0069 * Math.sin(2 * L * rad)
    decl = Math.asin(Math.sin(L * rad) * Math.sin(23.4397 * rad))
  }
  const cosW = (Math.sin(-0.833 * rad) - Math.sin(place.lat * rad) * Math.sin(decl)) / (Math.cos(place.lat * rad) * Math.cos(decl))
  if (cosW < -1 || cosW > 1) return null
  const w = Math.acos(cosW) / rad / 360
  const toMs = (jd: number) => Math.round((jd - 2440587.5) * 86_400_000)
  return { sunrise: toMs(transit - w), sunset: toMs(transit + w) }
}

/** Day or night in Tehran at an instant (the sun above or below the horizon), with that day's sunrise and sunset. */
export function dayOrNight(utc: number, g: { y: number; m: number; d: number }): { day: boolean; sunrise: number; sunset: number } | null {
  const s = sunTimes(g)
  return s ? { day: utc >= s.sunrise && utc < s.sunset, ...s } : null
}

/** The Hijri lunar date, by the arithmetic (tabular) Islamic calendar. Iran's official lunar dates follow the sighting
 * of the moon and can differ by a day, so the page says «تقریبی». */
export function hijriLunar(g: { y: number; m: number; d: number }): { y: number; m: number; d: number; label: string } | null {
  try {
    const at = new Date(Date.UTC(g.y, g.m - 1, g.d, 12))
    const f = new Intl.DateTimeFormat('en-US-u-ca-islamic-civil', { timeZone: 'UTC', year: 'numeric', month: 'numeric', day: 'numeric' })
    const o: Record<string, number> = {}
    for (const p of f.formatToParts(at)) if (p.type === 'year' || p.type === 'month' || p.type === 'day') o[p.type] = parseInt(p.value, 10)
    if (!o.year || !o.month || !o.day) return null
    const label = new Intl.DateTimeFormat('fa-IR-u-ca-islamic-civil', { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric' }).format(at)
    return { y: o.year, m: o.month, d: o.day, label }
  } catch { return null }
}
