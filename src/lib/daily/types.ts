/* Shapes the daily features share between the server functions and the components. */

export type DayEntryKind = 'event' | 'birth' | 'death'

/** One dated entry: the date text, title and sources exactly as the dossier on `href` has them. */
export interface DayEntry {
  id: string
  /** Gregorian (or proleptic, as the source writes it) year, month and day; negative year = BCE */
  y: number
  m: number
  d: number
  /** the date as the dossier writes it, in Persian */
  when: string
  title: string
  body?: string
  kind: DayEntryKind
  href: string
  /** the page the entry comes from, e.g. «کوروش بزرگ» */
  page: string
  sources: { title: string; url?: string }[]
}

export interface OnThisDay {
  /** exact: same month and day; near: the closest within a week; month: elsewhere this month */
  match: 'exact' | 'near' | 'month' | 'none'
  entries: DayEntry[]
}
