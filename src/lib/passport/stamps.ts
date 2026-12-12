/* «گذرنامهٔ تاریخ»: what a stamp is, and how much reading of which page earns which one. Pure.
 * A stamp id names one thing the reader has met: a dynasty, a ruler's dossier, or one of the daily features. */

/** Stamps that do not come from a content page of their own kind. */
export const SPECIAL_STAMPS = ['birthday', 'today', 'quiz', 'quiz-week', 'caravan'] as const
export type SpecialStamp = (typeof SPECIAL_STAMPS)[number]
export type DynastyStamp = `dynasty:${string}`
export type FigureStamp = `figure:${string}`
export type StampId = DynastyStamp | FigureStamp | SpecialStamp
export type StampKind = 'dynasty' | 'figure' | 'special'

/** the slug grammar of the site's dynasty and ruler ids */
const SLUG = /^[a-z0-9][a-z0-9-]{0,63}$/
const SPECIAL = new Set<string>(SPECIAL_STAMPS)

export const dynastyStamp = (slug: string): DynastyStamp => `dynasty:${slug}`
export const figureStamp = (slug: string): FigureStamp => `figure:${slug}`

/** A well-formed stamp id, or null. Says nothing about whether the dynasty or ruler exists (the catalog does). */
export function parseStampId(raw: unknown): StampId | null {
  if (typeof raw !== 'string' || raw.length > 80) return null
  if (SPECIAL.has(raw)) return raw as SpecialStamp
  const m = /^(dynasty|figure):(.+)$/.exec(raw)
  return m && SLUG.test(m[2]) ? (raw as StampId) : null
}

export function stampKind(id: StampId): StampKind {
  return id.startsWith('dynasty:') ? 'dynasty' : id.startsWith('figure:') ? 'figure' : 'special'
}

/** the dynasty or ruler slug of a stamp; null for the special stamps */
export const stampSlug = (id: StampId): string | null => (stampKind(id) === 'special' ? null : id.slice(id.indexOf(':') + 1))

/** What the reader did on a page: milliseconds with the tab in front, and the share of the page seen (0..1). */
export interface Engagement { activeMs: number; depth: number }

/** How much of a page earns its stamp. A hit is not a read: time in front of the reader, and part of the page seen. */
export interface StampRule { id: StampId; minActiveMs: number; minDepth: number }

/** a dossier (dynasty or ruler): twenty seconds of reading and two fifths of the page */
export const READ = { minActiveMs: 20_000, minDepth: 0.4 } as const
/** a daily page (the birthday result, today in history): a short look is the whole of it */
export const LOOK = { minActiveMs: 8_000, minDepth: 0 } as const

const clean = (path: string) => path.replace(/\/+$/, '') || '/'

/** The stamp a page can earn, and its rule; null for pages that earn none. */
export function stampForPath(path: string): StampRule | null {
  const p = clean(path)
  let m = /^\/dynasty\/([^/]+)$/.exec(p)
  if (m && SLUG.test(m[1])) return { id: dynastyStamp(m[1]), ...READ }
  m = /^\/king\/([^/]+)$/.exec(p)
  if (m && SLUG.test(m[1])) return { id: figureStamp(m[1]), ...READ }
  if (/^\/birthday\/\d{2}-\d{2}$/.test(p)) return { id: 'birthday', ...LOOK }
  // «برگ امروز», or the leaf of any day of the year
  if (p === '/today' || /^\/today\/\d{2}-\d{2}$/.test(p)) return { id: 'today', ...LOOK }
  return null
}

export const isEngaged = (rule: Pick<StampRule, 'minActiveMs' | 'minDepth'>, e: Engagement) =>
  e.activeMs >= rule.minActiveMs && e.depth >= rule.minDepth

/** The quiz's stamps from the reader's own quiz record: the first answer, and a run of seven right answers. */
export function quizStamps(stats: { played: number; best: number }): SpecialStamp[] {
  const out: SpecialStamp[] = []
  if (stats.played > 0) out.push('quiz')
  if (stats.best >= 7) out.push('quiz-week')
  return out
}
