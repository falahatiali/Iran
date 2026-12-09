/* Shapes «تولد تو در تاریخ ایران» shares between its server functions and its screens. */
import type { OnThisDay } from '../daily/types'
import type { ResolvedBirthday } from './date'
import type { IconKey } from '../../data/festivals/types'

export interface Cited { title: string; url?: string; at?: string }

export interface BirthdayFestival {
  slug: string
  name: string
  tagline: string
  dateLabel: string
  accent: string
  icon: IconKey
}

export interface BirthYearRuler { id: string; name: string; start: number; end: number | null; dynastySlug: string; dynastyName: string; accent: string }
export interface BirthYearEvent { id: string; year: number; title: string; dynastySlug: string; dynastyName: string }

export interface BirthYear {
  jalali: number
  gregorian: number
  /** rulers whose reign, as the site's data gives it, includes the Gregorian year of birth */
  rulers: BirthYearRuler[]
  /** dated events of the site's timeline in that Gregorian year */
  events: BirthYearEvent[]
  /** the sources behind those dynasty pages */
  sources: Cited[]
}

/** a notable's birth or death, or an event, on this day (from Wikidata, with its Persian Wikipedia article) */
export interface BirthdayNotable {
  id: string
  kind: 'birth' | 'death' | 'event'
  /** Gregorian year; negative = BCE */
  y: number
  name: string
  about?: string
  /** the Persian Wikipedia article */
  href: string
  sources: Cited[]
}

/** the day's notables, grouped, each group the most notable first and capped; `total` counts them all */
export interface BirthdayNotables {
  events: BirthdayNotable[]
  births: BirthdayNotable[]
  deaths: BirthdayNotable[]
  total: number
}

export interface BirthdayDay {
  birthday: ResolvedBirthday
  /** «۱۵ مهر», «۷ اکتبر» */
  labels: { jalali: string; gregorian: string }
  /** the site's dated entries on that Gregorian day, or the nearest ones */
  history: OnThisDay
  /** festivals that start on that Solar Hijri day */
  festivals: BirthdayFestival[]
  /** the first festival after the birthday, and how many days after it */
  nextFestival: { festival: BirthdayFestival; days: number } | null
  /** the month's own feast (its name-day) and what the name means, as the festival page says with its sources */
  month: { m: number; name: string; feast: BirthdayFestival; meaning: string; sources: Cited[] } | null
  year: BirthYear | null
  /** notable Iranians born or died on that Gregorian day, and events of Iran's history on it */
  notables: BirthdayNotables
}

/** What the browser adds to a lookup, all optional; the server checks and trims every field. */
export interface BirthdayClientFacts {
  tzOffset?: number
  timeZone?: string
  screenW?: number
  screenH?: number
  touch?: boolean
  lang?: string
  referrer?: string
  utmSource?: string
  utmMedium?: string
  utmCampaign?: string
  path?: string
}

export interface BirthdayCount { value: string | null; count: number }

/** One row of the admin report: everything stored except the IP hash. */
export interface AdminBirthdayRow {
  id: number; createdAt: number; calendar: string; month: number; day: number; year: number | null
  birthTime: string | null; birthTz: string | null
  jalali: string; gregorian: string; userId: number | null; source: string; telegramUserId: number | null
  device: string; os: string | null; osVersion: string | null; browser: string | null; browserVersion: string | null
  language: string | null; clientLanguage: string | null; tzOffset: number | null; timeZone: string | null
  screen: string | null; referrerHost: string | null; utm: string | null; country: string | null
  visitor: string | null; path: string | null; sharedAt: number | null; shareMethod: string | null
}

export interface BirthdayReport {
  totals: { all: number; visitors: number; today: number; last7d: number; last30d: number; shared: number; withYear: number; signedIn: number }
  topBirthdays: BirthdayCount[]
  /** twelve counts, Farvardin first */
  byMonth: number[]
  /** lookups per Tehran day, the last 30 days, oldest first */
  byDay: BirthdayCount[]
  breakdowns: Record<'device' | 'os' | 'browser' | 'source' | 'country' | 'calendar' | 'referrerHost' | 'utmSource' | 'language', BirthdayCount[]>
  recent: { items: AdminBirthdayRow[]; total: number; limit: number; offset: number }
}
