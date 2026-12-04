/* Calendar arithmetic for the daily features: the Tehran date, Solar Hijri ⇄ Gregorian, and a stable day number.
 * Pure functions; no I/O. The Jalali conversion is the standard algorithm (Borkowski / jalaali-js). */

export interface YMD { y: number; m: number; d: number }

/** Today's date as the clock reads in Tehran (UTC+3:30, no DST since 1401). */
export function tehranToday(now: Date = new Date()): YMD {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tehran', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now)
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value)
  return { y: get('year'), m: get('month'), d: get('day') }
}

export const isoDate = ({ y, m, d }: YMD) => `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`

export function parseIso(s: string): YMD | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s)
  if (!m) return null
  const v = { y: +m[1], m: +m[2], d: +m[3] }
  return v.m >= 1 && v.m <= 12 && v.d >= 1 && v.d <= 31 ? v : null
}

/** Days since 1970-01-01 for a Gregorian date: the seed of every "of the day" pick. */
export const dayNumber = ({ y, m, d }: YMD) => Math.floor(Date.UTC(y, m - 1, d) / 86_400_000)
export const fromDayNumber = (n: number): YMD => { const t = new Date(n * 86_400_000); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() } }

const div = (a: number, b: number) => Math.trunc(a / b)
const mod = (a: number, b: number) => a - Math.trunc(a / b) * b
const BREAKS = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178]

function jalCal(jy: number) {
  const gy = jy + 621
  let leapJ = -14, jp = BREAKS[0], jump = 0
  for (let i = 1; i < BREAKS.length; i++) {
    const jm = BREAKS[i]; jump = jm - jp
    if (jy < jm) break
    leapJ += div(jump, 33) * 8 + div(mod(jump, 33), 4); jp = jm
  }
  let n = jy - jp
  leapJ += div(n, 33) * 8 + div(mod(n, 33) + 3, 4)
  if (mod(jump, 33) === 4 && jump - n === 4) leapJ += 1
  const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150
  const march = 20 + leapJ - leapG
  if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33
  let leap = mod(mod(n + 1, 33) - 1, 4)
  if (leap === -1) leap = 4
  return { leap, gy, march }
}

function g2d(gy: number, gm: number, gd: number) {
  let d = div((gy + div(gm - 8, 6) + 100100) * 1461, 4) + div(153 * mod(gm + 9, 12) + 2, 5) + gd - 34840408
  d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752
  return d
}
function d2g(jdn: number): YMD {
  let j = 4 * jdn + 139361631
  j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908
  const i = div(mod(j, 1461), 4) * 5 + 308
  const d = div(mod(i, 153), 5) + 1
  const m = mod(div(i, 153), 12) + 1
  const y = div(j, 1461) - 100100 + div(8 - m, 6)
  return { y, m, d }
}
function j2d(jy: number, jm: number, jd: number) {
  const r = jalCal(jy)
  return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1
}
function d2j(jdn: number): YMD {
  const gy = d2g(jdn).y
  let jy = gy - 621
  const r = jalCal(jy)
  const jdn1f = g2d(gy, 3, r.march)
  let k = jdn - jdn1f
  if (k >= 0) {
    if (k <= 185) return { y: jy, m: 1 + div(k, 31), d: mod(k, 31) + 1 }
    k -= 186
  } else {
    jy -= 1; k += 179
    if (r.leap === 1) k += 1
  }
  return { y: jy, m: 7 + div(k, 30), d: mod(k, 30) + 1 }
}

export const toJalali = (g: YMD): YMD => d2j(g2d(g.y, g.m, g.d))
export const toGregorian = (j: YMD): YMD => d2g(j2d(j.y, j.m, j.d))

export const JALALI_MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'] as const
export const GREGORIAN_MONTHS_FA = ['ژانویه', 'فوریه', 'مارس', 'آوریل', 'مه', 'ژوئن', 'ژوئیه', 'اوت', 'سپتامبر', 'اکتبر', 'نوامبر', 'دسامبر'] as const
export const GREGORIAN_MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] as const
export const WEEKDAYS_FA = ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه', 'شنبه'] as const

const FA = '۰۱۲۳۴۵۶۷۸۹'
const faN = (v: number | string) => String(v).replace(/\d/g, (x) => FA[+x])

/** «پنجشنبه ۱۳ آذر ۱۴۰۵ · ۴ دسامبر ۲۰۲۶» */
export function dualLabel(g: YMD): { weekday: string; jalali: string; gregorian: string } {
  const j = toJalali(g)
  return {
    weekday: WEEKDAYS_FA[new Date(Date.UTC(g.y, g.m - 1, g.d)).getUTCDay()],
    jalali: `${faN(j.d)} ${JALALI_MONTHS[j.m - 1]} ${faN(j.y)}`,
    gregorian: `${faN(g.d)} ${GREGORIAN_MONTHS_FA[g.m - 1]} ${faN(g.y)}`,
  }
}
