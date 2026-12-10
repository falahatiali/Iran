/* Shapes «دنبال‌شده‌ها» shares between the server and the page. */
import type { FollowKey, FollowKind } from './keys'

export interface AnniversarySource { title: string; url?: string }

/** One exact day from the site's data that a followed figure, dynasty, event, place or province brings. */
export interface Anniversary {
  /** stable across builds; also the calendar event's UID */
  id: string
  /** the day as the source gives it: Gregorian (proleptic before 1582), negative year = BCE */
  y: number
  m: number
  d: number
  /** the date as the source writes it, in Persian */
  when: string
  title: string
  /** the page the day is told on, and its name */
  href: string
  page: string
  sources: AnniversarySource[]
}

/** Something a reader can follow, as the page lists it. */
export interface Followable {
  key: FollowKey
  kind: FollowKind
  name: string
  path: string
  /** a short line under the name: the dynasty and years of a ruler, the years of a dynasty… */
  note?: string
  /** exact days the site's data holds for it */
  anniversaries: number
}

export interface DayLabel { weekday: string; jalali: string; gregorian: string }

/** An anniversary on the day it comes round. */
export interface Occurrence extends Anniversary {
  /** ISO date of this year's (or next year's) day */
  on: string
  label: DayLabel
  /** days from today: 0 today, negative for one that has just passed */
  days: number
  /** which anniversary it is, when it can be counted */
  nth: number | null
  /** the followed entries that bring it */
  via: FollowKey[]
}

export interface FollowedEntry extends Followable {
  related: { title: string; path: string }[]
}

export interface FollowingView {
  today: DayLabel
  followed: FollowedEntry[]
  /** the next anniversaries, soonest first */
  upcoming: Occurrence[]
  /** those of the last few weeks, latest first */
  recent: Occurrence[]
  /** for a reader who follows nothing yet (or little) */
  suggestions: Followable[]
}
