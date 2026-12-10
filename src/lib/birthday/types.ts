/* Shapes «تولد تو در تاریخ ایران» shares between its server functions and its screens. */
import type { OnThisDay } from '../daily/types'
import type { ResolvedBirthday } from './date'
import type { IconKey, Verse } from '../../data/festivals/types'
import type { AncientDay } from './ancientDay'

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

export type DayItemKind = 'birth' | 'event' | 'death'

/** One dated, sourced thing on a reader's day: a birth, an event or a death, from a dossier of this site or from
 * Wikidata (with its Persian Wikipedia article). Only single, exact days; never a span or an "about". */
/** a free-licence portrait (a local 112 px thumbnail) and its credit; see scripts/portraits.ts */
export interface DayPortrait { src: string; author: string; licence: string; licenceUrl?: string; source: string }

export interface DayItem {
  id: string
  kind: DayItemKind
  title: string
  /** a short line under the title: a person's description, or the dossier an entry comes from */
  about?: string
  /** proleptic Gregorian year; negative = BCE */
  y: number
  /** «۱۸ آبان ۱۳۲۹» from 1800 on; before that the source's Gregorian day with «م» or «پ.م» */
  date: string
  /** days from the reader's day (0: that very day); anything else is shown as «نزدیک روز تو» */
  offset: number
  href: string
  /** the link leaves the site (a Wikipedia article) */
  external: boolean
  /** the first source, always present */
  sourceUrl: string
  sources: Cited[]
  /** how high it sits in its list: dossier entries and widely-covered Wikidata items first, trivia last */
  importance: number
  /** only on a birth, and only when Commons has a freely licensed picture of the person */
  portrait?: DayPortrait
}

/** the ancient day name, and the month's feast when this day is it */
export type BirthdayAncientDay = AncientDay & { festival: BirthdayFestival | null }

/** «لحظهٔ شگفت»: one sentence computed from a dated, sourced entry of the site */
export interface BirthdayWonder { text: string; href: string; sources: Cited[] }

/** «روایت روز تو»: at most four plain sentences, each built from one item already on the page and linked to it */
export interface StoryLine { text: string; href: string }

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
  /** the month's own feast (its name-day) and what the name means, as the festival page says with its sources; a
   * verse from Ganjoor with the poem's link */
  month: { m: number; name: string; feast: BirthdayFestival; meaning: string; sources: Cited[]; verse: Verse | null } | null
  year: BirthYear | null
  ancient: BirthdayAncientDay
  /** «هم‌روزهای تو»: births on that day, the most notable first; a thin day is filled from the days around it */
  births: DayItem[]
  /** «در همین روز»: events on that very day, by importance (the days around it only when it has none) */
  events: DayItem[]
  /** «یادشان گرامی»: deaths on that very day */
  deaths: DayItem[]
  wonder: BirthdayWonder | null
  story: StoryLine[]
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
