/* «سال تولدت در تاریخ ایران»: what the site's sourced data holds for one year. Shapes shared by server and screens,
 * and the reader's year input, checked. */
import type { BirthCalendar } from '../birthday/date'
import { MIN_YEAR } from '../birthday/date'
import type { BirthYearRuler, Cited } from '../birthday/types'

export interface YearEvent {
  id: string
  /** the Gregorian year (negative = BCE) */
  y: number
  /** the exact date as the source writes it, when the entry has one */
  when?: string
  title: string
  body?: string
  /** the page the entry comes from */
  page: string
  href: string
  sources: Cited[]
}

/** a notable Iranian born in the year (Wikidata, with the Persian Wikipedia article) */
export interface YearPerson {
  id: string
  name: string
  about?: string
  /** the birth date, Gregorian, in Persian */
  when: string
  href: string
  sources: Cited[]
}

export interface YearInHistory {
  calendar: BirthCalendar
  /** the year as entered */
  year: number
  /** the Solar Hijri and Gregorian years it spans («۱۳۶۵ خورشیدی، ۱۹۸۶–۱۹۸۷ میلادی») */
  jalali: number
  gregorian: [number, number]
  /** sourced events inside the year */
  events: YearEvent[]
  /** rulers whose reign, as the site's data gives it, includes the year */
  rulers: BirthYearRuler[]
  /** notable Iranians born that year, the most notable first */
  born: YearPerson[]
  /** when the year itself has few events: the closest years before and after that have some */
  before: YearEvent[]
  after: YearEvent[]
}

export interface YearQuery { calendar: BirthCalendar; year: number }

/** A year the reader may ask about: from the form's oldest year up to this year (in the chosen calendar). */
export function parseYearQuery(raw: unknown, thisJalaliYear: number): YearQuery | null {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const calendar: BirthCalendar = o.calendar === 'gregorian' || o.c === 'g' ? 'gregorian' : 'jalali'
  const v = o.year ?? o.y
  const year = (typeof v === 'number' || typeof v === 'string') && /^\s*\d{3,4}\s*$/.test(String(v)) ? Number(v) : NaN
  const max = calendar === 'jalali' ? thisJalaliYear : thisJalaliYear + 622
  return year >= MIN_YEAR[calendar] && year <= max ? { calendar, year } : null
}

/** the page of a year: `/birthday/year?y=1365` (Solar Hijri) or `…&c=g` (Gregorian) */
export const yearPath = (q: YearQuery) => `/birthday/year?y=${q.year}${q.calendar === 'gregorian' ? '&c=g' : ''}`
