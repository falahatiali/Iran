/* «مخاطبان»: one row of facts per visit (the address it came from, the place the edge network gives for that address,
 * the machine, the device's clock) and the steps a visitor takes inside a feature. Rules live in server/journey. */
import type { LogWindow } from './journeyTypes'

export interface VisitFacts {
  visitId: string
  userId: number | null
  startedAt: number
  /** the Tehran day of `startedAt` */
  day: string
  ip: string | null
  /** ISO 3166 two letters, as the edge network gives it */
  country: string | null
  region: string | null
  city: string | null
  /** the zone of the address's place */
  ipZone: string | null
  device: string
  os: string; osVersion: string; browser: string; browserVersion: string
  /** the zone of the device's own clock */
  zone: string | null
  lang: string | null
  screen: string | null
  /** 'iran' | 'iran_vpn' | 'vpn' | 'abroad' | 'unknown' */
  net: string
  /** utm_source, or the host the visit came from */
  source: string | null
  medium: string | null
  campaign: string | null
}

export interface FactsFilter {
  country?: string; city?: string; device?: string; os?: string; browser?: string; net?: string; lang?: string; source?: string; campaign?: string; ip?: string
  userId?: number
  signedIn?: boolean
}
export type FactsField = 'net' | 'country' | 'city' | 'device' | 'os' | 'browser' | 'lang' | 'source' | 'campaign'

export interface FeatureEvent {
  id: number; visitId: string | null; userId: number | null; feature: string; step: string; detail: string | null; path: string | null; at: number
}
export interface NewFeatureEvent { visitId: string | null; userId: number | null; feature: string; step: string; detail: string | null; path: string | null; at: number; day: string }
export interface StepCount { feature: string; step: string; events: number; visits: number; people: number; firstAt: number; lastAt: number }

export interface AudienceRepository {
  /** keeps the first facts of a visit; a later call only gives the visit to the account once the reader has signed in */
  saveVisit(f: VisitFacts): Promise<void>
  facts(visitIds: string[]): Promise<Map<string, VisitFacts>>
  /** visits (and different signed-in readers) per value, most visits first; empty values are left out */
  breakdown(field: FactsField, q: { since: number; filter: FactsFilter; limit: number }): Promise<{ value: string; visits: number; people: number }[]>
  totals(q: { since: number; filter: FactsFilter }): Promise<{ visits: number; people: number; ips: number; cities: number; countries: number }>
  /** newest first; `before` is the start time of the last visit of the page before */
  visitIds(q: { since?: number; before?: number; filter: FactsFilter; limit: number }): Promise<{ visitId: string; startedAt: number }[]>

  addEvent(e: NewFeatureEvent): Promise<void>
  /** one row per feature and step */
  stepCounts(q: { since: number }): Promise<StepCount[]>
  /** newest first; `before` is the id of the last row of the page before */
  events(q: { feature?: string; visitId?: string; userId?: number; before?: number; limit: number }): Promise<FeatureEvent[]>

  /** how heavy the log is: the database file in bytes (0 when it is not a file) and the rows of each log table */
  weight(): Promise<{ bytes: number; pageViews: number; visits: number; events: number }>
  clearReader(userId: number): Promise<void>
  /** Forgets the facts of visits and the steps older than their window (guests' and signed-in readers' apart).
   * Steps are first summed per day, feature and step, which `stepCounts` keeps reading; the facts of a visit are
   * not summed. Returns how many visits went. */
  prune(q: LogWindow): Promise<number>
}
