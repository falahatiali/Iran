/* Shapes of «مسیر خواننده» shared by the server and the browser: the reader's own path, and the admin's reports. */
import type { Standing } from './standing'
import type { EventWire, VisitFactsWire } from './audience'

/** pages that are a way to somewhere, not a place a reader is sent to or said to love */
export const NOT_A_PLACE = /^\/(?:$|me$|u\/|anjoman|search|explore$|contribute|account|admin|games\/nard\/|passport$|medals$)/

/** what the browser sends when a page opens; `e` closes the page before it in the same call */
export interface ViewPing {
  /** the visit: a random id the browser made for itself */
  v: string
  /** the order of the page inside the visit, from 0 */
  n: number
  /** the path, without query or hash */
  p: string
  /** the page before it in this visit */
  r?: string
  /** the host the visit came from (first page only) */
  h?: string
  /** 'mobile' | 'tablet' | 'desktop' */
  d?: string
  e?: LeavePing
  /** the device's clock zone, language, screen («390x844») and whether it has touch */
  z?: string
  l?: string
  s?: string
  tc?: boolean
  /** campaign tags of the first address: utm_source, utm_medium, utm_campaign */
  u?: { s?: string; m?: string; c?: string }
}
export interface LeavePing { n: number; ms: number; sc: number; t?: string }

export interface StepWire { id: number; path: string; title: string; at: number; ms: number; scroll: number; visit: string; first: boolean; last: boolean }
export interface PageTally { path: string; title: string; views: number; ms: number; days: number; lastAt: number; scroll: number }
export interface DayTally { day: string; views: number; ms: number }
export interface NextStep { path: string; title: string; why: string }

export interface MyJourney {
  /** false when the reader asked that their path is not kept */
  on: boolean
  totals: { views: number; pages: number; visits: number; ms: number; days: number; firstAt: number | null; lastAt: number | null }
  /** the last 17 weeks, oldest first, only days with a visit */
  days: DayTally[]
  /** the pages the reader came back to most */
  top: PageTally[]
  /** the pages they keep returning to on different days */
  devoted: PageTally[]
  /** where readers who were on the reader's last pages went next, and the reader has not been */
  next: NextStep[]
  /** days in a row with a visit, ending today or yesterday */
  streak: number
  standing: Standing
}

export interface JourneyPage { steps: StepWire[]; next: number | null }

/* ---------- admin ---------- */

export interface PageRow {
  path: string; title: string; views: number; visits: number; readers: number; avgMs: number; avgScroll: number
  entries: number; exits: number
  /** exits / views, 0..100 */
  exitRate: number
}
export interface CountRow { label: string; path: string | null; count: number; share: number }
export interface VisitRow {
  id: string; startedAt: number; lastAt: number; pages: number; ms: number; entry: string; entryTitle: string; exit: string; exitTitle: string
  device: string; refHost: string | null
  reader: { id: number; name: string; username: string | null } | null
  /** where it came from and on what machine; null for visits older than «مخاطبان» */
  facts: VisitFactsWire | null
}
export interface Totals { views: number; visits: number; readers: number; ms: number; bounces: number; pages: number }

export interface AdminOverview {
  days: number
  now: Totals
  /** the same length of time just before, for the arrows */
  before: Totals
  daily: { day: string; views: number; visits: number; readers: number }[]
  top: PageRow[]
  leaving: PageRow[]
  landing: PageRow[]
  flows: { from: string; fromTitle: string; to: string; toTitle: string; count: number }[]
  devices: CountRow[]
  sources: CountRow[]
  /** views per hour of the Tehran day, 24 numbers */
  hours: number[]
  people: { total: number; today: number; week: number; month: number }
  active: { id: number; name: string; username: string | null; views: number; ms: number; lastAt: number }[]
  recent: VisitRow[]
  queue: { comments: number; contributions: number; reports: number }
  /** how heavy the log has grown: the database file and the rows of the log tables */
  weight: { bytes: number; pageViews: number; visits: number; events: number; keepDays: number; guestDays: number }
}

export interface AdminPages { days: number; items: PageRow[]; total: number; limit: number; offset: number }
export interface AdminPage {
  days: number; page: PageRow | null
  daily: { day: string; views: number; visits: number; readers: number }[]
  from: CountRow[]; to: CountRow[]
}
export interface AdminVisits { items: VisitRow[]; next: number | null }
export interface AdminVisit { visit: VisitRow | null; steps: StepWire[]; events: EventWire[] }

export interface Coverage { id: string; label: string; total: number; seen: number; missing: { path: string; title: string }[] }
export interface AdminReader {
  user: {
    id: number; email: string | null; name: string; username: string | null; blocked: boolean; isAdmin: boolean; createdAt: number
    lastLoginAt: number | null; verified: boolean; profilePublic: boolean; journeyOff: boolean; bio: string | null
  }
  standing: Standing
  social: { followers: number; following: number; posts: number; comments: number; favorites: number; likesGiven: number }
  totals: MyJourney['totals']
  days: DayTally[]
  top: PageTally[]
  coverage: Coverage[]
  visits: VisitRow[]
  reading: { path: string; title: string; percent: number; updatedAt: number; done: boolean }[]
  /** the reader's latest steps inside features */
  events: EventWire[]
}
