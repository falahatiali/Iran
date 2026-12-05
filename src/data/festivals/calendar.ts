/** The Iranian solar (Solar Hijri) calendar: conversion to and from the Gregorian calendar, and the yearly
 * position of each festival. The arithmetic is the 33-year-cycle algorithm with the table of break years
 * (Borkowski, «The Persian calendar for 3000 years», Earth, Moon and Planets 74, 1996), which matches the
 * official calendar for 1178–1633 SH. Pure functions only: no clock, no locale. */

export interface JalaliDate { y: number; m: number; d: number }
export interface GregorianDate { y: number; m: number; d: number }

export const MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'امرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'] as const
export const GREGORIAN_MONTHS = ['ژانویه', 'فوریه', 'مارس', 'آوریل', 'مه', 'ژوئن', 'ژوئیه', 'اوت', 'سپتامبر', 'اکتبر', 'نوامبر', 'دسامبر'] as const

const BREAKS = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178]
const div = (a: number, b: number) => Math.trunc(a / b)
const mod = (a: number, b: number) => a - Math.trunc(a / b) * b

/** For a Solar Hijri year: whether it is leap (0 = leap), its Gregorian year, and the March day of 1 Farvardin. */
function jalCal(jy: number) {
  const gy = jy + 621
  let leapJ = -14
  let jp = BREAKS[0]
  let jump = 0
  for (let i = 1; i < BREAKS.length; i++) {
    const jm = BREAKS[i]
    jump = jm - jp
    if (jy < jm) break
    leapJ += div(jump, 33) * 8 + div(mod(jump, 33), 4)
    jp = jm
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

/** Julian day number of a Gregorian date. */
function g2d(gy: number, gm: number, gd: number) {
  let d = div((gy + div(gm - 8, 6) + 100100) * 1461, 4) + div(153 * mod(gm + 9, 12) + 2, 5) + gd - 34840408
  d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752
  return d
}

function d2g(jdn: number): GregorianDate {
  let j = 4 * jdn + 139361631
  j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908
  const i = div(mod(j, 1461), 4) * 5 + 308
  const d = div(mod(i, 153), 5) + 1
  const m = mod(div(i, 153), 12) + 1
  const y = div(j, 1461) - 100100 + div(8 - m, 6)
  return { y, m, d }
}

function j2d({ y, m, d }: JalaliDate) {
  const r = jalCal(y)
  return g2d(r.gy, 3, r.march) + (m - 1) * 31 - div(m, 7) * (m - 7) + d - 1
}

function d2j(jdn: number): JalaliDate {
  const gy = d2g(jdn).y
  let jy = gy - 621
  const r = jalCal(jy)
  let k = jdn - g2d(gy, 3, r.march)
  if (k >= 0) {
    if (k <= 185) return { y: jy, m: 1 + div(k, 31), d: mod(k, 31) + 1 }
    k -= 186
  } else {
    jy -= 1
    k += 179
    if (r.leap === 1) k += 1
  }
  return { y: jy, m: 7 + div(k, 30), d: mod(k, 30) + 1 }
}

export const toGregorian = (j: JalaliDate): GregorianDate => d2g(j2d(j))
export const toJalali = (g: GregorianDate): JalaliDate => d2j(g2d(g.y, g.m, g.d))
export const isLeapJalali = (y: number) => jalCal(y).leap === 0
export const monthLength = (y: number, m: number) => (m <= 6 ? 31 : m <= 11 ? 30 : isLeapJalali(y) ? 30 : 29)
/** 0-based day of the year */
export const dayOfYear = (m: number, d: number) => (m <= 6 ? (m - 1) * 31 : 186 + (m - 7) * 30) + d - 1
/** day of the week of a Solar Hijri date: 0 = Saturday … 6 = Friday */
export const weekday = (j: JalaliDate) => mod(j2d(j) + 2, 7)
export const addDays = (j: JalaliDate, n: number): JalaliDate => d2j(j2d(j) + n)
export const daysBetween = (a: JalaliDate, b: JalaliDate) => j2d(b) - j2d(a)
export const compare = (a: JalaliDate, b: JalaliDate) => j2d(a) - j2d(b)

/** When a festival falls, as a rule over the Solar Hijri year. */
export type DateRule =
  /** a fixed day; for the twelve name-day feasts the day number of the old 30-day month, kept as the same number today */
  | { kind: 'day'; month: number; day: number }
  /** the night that ends at the start of the given day (Yalda: the night before 1 Dey) */
  | { kind: 'night-before'; month: number; day: number }
  /** the evening before the last Wednesday of the year */
  | { kind: 'last-wednesday-eve' }
  /** the last `days` days of the year, ending the night before Nowruz */
  | { kind: 'year-end'; days: number }
  /** several feasts through the year with no single date */
  | { kind: 'many' }

/** The first day of the festival in Solar Hijri year `y`, or null when the rule has no single date. */
export function startIn(rule: DateRule, y: number): JalaliDate | null {
  switch (rule.kind) {
    case 'day': return { y, m: rule.month, d: rule.day }
    case 'night-before': return addDays({ y, m: rule.month, d: rule.day }, -1)
    case 'last-wednesday-eve': {
      const last: JalaliDate = { y, m: 12, d: monthLength(y, 12) }
      const back = mod(weekday(last) - 4 + 7, 7) // Wednesday = 4
      return addDays(last, -back - 1)
    }
    case 'year-end': return addDays({ y: y + 1, m: 1, d: 1 }, -rule.days)
    case 'many': return null
  }
}

/** The next start of the festival on or after `today` (today counts), or null for rules without a date. */
export function nextStart(rule: DateRule, today: JalaliDate): JalaliDate | null {
  for (const y of [today.y - 1, today.y, today.y + 1]) {
    const s = startIn(rule, y)
    if (s && compare(s, today) >= 0) return s
  }
  return null
}

const FA = '۰۱۲۳۴۵۶۷۸۹'
const fa = (n: number) => String(n).replace(/\d/g, (c) => FA[+c])
export const formatJalali = (j: JalaliDate, withYear = false) => `${fa(j.d)} ${MONTHS[j.m - 1]}${withYear ? ` ${fa(j.y)}` : ''}`
export const formatGregorian = (g: GregorianDate, withYear = false) => `${fa(g.d)} ${GREGORIAN_MONTHS[g.m - 1]}${withYear ? ` ${fa(g.y)}` : ''}`
