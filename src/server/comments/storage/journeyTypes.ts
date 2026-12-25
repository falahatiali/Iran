/* «مسیر خواننده»: the site's own log of which page was opened, for how long, and where the reader went next.
 * One row per page opened in one visit. No IP, no user agent, no cookie id: a visit is a random id the browser
 * makes for itself, and a row carries the account only when the reader is signed in. Rules live in server/journey. */

export interface PageView {
  id: number
  visitId: string
  /** the order of the page inside its visit, from 0 */
  seq: number
  userId: number | null
  path: string
  /** the page before it in the same visit; null on the page the visit began with */
  prevPath: string | null
  /** the page after it; null while it is the last one (the page the visit ended on) */
  nextPath: string | null
  /** where the visit came from (another site's host), kept on its first page only */
  refHost: string | null
  /** 'mobile', 'tablet' or 'desktop' */
  device: string
  startedAt: number
  /** time the page was in front of the reader and they were not idle, in ms */
  ms: number
  /** the furthest part of the page seen, 0..100 */
  scroll: number
}

export interface NewPageView {
  visitId: string; seq: number; userId: number | null; path: string; prevPath: string | null
  refHost: string | null; device: string; startedAt: number
  /** the Tehran day of `startedAt`, YYYY-MM-DD */
  day: string
}

export interface PageStat {
  path: string
  views: number
  /** different visits that opened it */
  visits: number
  /** different signed-in readers */
  readers: number
  avgMs: number
  avgScroll: number
  /** visits that began here */
  entries: number
  /** visits that ended here */
  exits: number
}
export type PageSort = 'views' | 'time' | 'exits' | 'exitRate' | 'entries'

export interface JourneyTotals {
  views: number; visits: number; readers: number
  /** total attentive time, ms */
  ms: number
  /** visits of a single page */
  bounces: number
  /** different pages opened */
  pages: number
}

export interface VisitSummary {
  visitId: string; userId: number | null; startedAt: number; lastAt: number
  pages: number; ms: number; entry: string; exit: string; device: string; refHost: string | null
}

export interface ReaderPage { path: string; views: number; ms: number; days: number; firstAt: number; lastAt: number; scroll: number }
export interface ReaderTotals { views: number; pages: number; visits: number; ms: number; days: number; firstAt: number | null; lastAt: number | null }

/** `settled`: a page counts as the end of its visit only once it began before this time (the visit may still go on) */
export interface Span { since: number; settled: number }

/** both are times at the start of a Tehran day */
export interface LogWindow { guestBefore: number; memberBefore: number }

export interface JourneyRepository {
  /** adds the page (once per visit and seq), names it as the next page of the one before, and gives the visit's
   * earlier pages to the account when the reader has signed in on the way */
  record(v: NewPageView): Promise<void>
  /** the page was left, or is still open: keeps the longest time and the furthest point */
  finish(visitId: string, seq: number, d: { ms: number; scroll: number }): Promise<void>
  setTitle(path: string, title: string, at: number): Promise<void>
  titles(paths: string[]): Promise<Map<string, string>>

  /* one reader */
  /** newest first; `before` is the id of the last row of the page before */
  readerViews(userId: number, q: { before?: number; limit: number }): Promise<PageView[]>
  readerPages(userId: number, q: { sort: 'views' | 'recent' | 'time'; limit: number }): Promise<ReaderPage[]>
  readerDays(userId: number, since: number): Promise<{ day: string; views: number; ms: number }[]>
  readerTotals(userId: number): Promise<ReaderTotals>
  /** every path the reader has opened */
  readerPaths(userId: number, limit: number): Promise<string[]>
  clearReader(userId: number): Promise<void>

  /* the whole site */
  totals(q: Span): Promise<JourneyTotals>
  /** oldest day first */
  daily(q: { since: number; path?: string }): Promise<{ day: string; views: number; visits: number; readers: number }[]>
  pages(q: Span & { search?: string; sort: PageSort; limit: number; offset: number }): Promise<PageStat[]>
  countPages(q: { since: number; search?: string }): Promise<number>
  pageStat(path: string, q: Span): Promise<PageStat | null>
  /** the pages readers came from (`prev`) or went to (`next`); a null path is «from outside» or «left the site» */
  neighbors(path: string, q: Span & { dir: 'prev' | 'next'; limit: number }): Promise<{ path: string | null; count: number }[]>
  /** the most walked steps from one page to another */
  flows(q: { since: number; limit: number }): Promise<{ from: string; to: string; count: number }[]>
  breakdown(field: 'device' | 'refHost' | 'hour', q: { since: number; limit: number }): Promise<{ value: string; count: number }[]>
  /** newest first; `before` is the start time of the last visit of the page before */
  visits(q: { before?: number; limit: number; userId?: number; signedIn?: boolean }): Promise<VisitSummary[]>
  visit(visitId: string): Promise<PageView[]>
  /** the visits named, in the order given; a visit with no page left is skipped */
  visitsByIds(ids: string[]): Promise<VisitSummary[]>
  /** signed-in readers seen since `since`, most pages first */
  activeReaders(q: { since: number; limit: number }): Promise<{ userId: number; views: number; ms: number; lastAt: number }[]>
  /** Forgets raw rows older than their window: guests' before `guestBefore`, signed-in readers' before
   * `memberBefore`. What goes is first summed into one row per day and page, which the site-wide reports keep
   * reading, so their numbers do not change. Returns how many raw rows went. */
  prune(q: LogWindow): Promise<number>
}
