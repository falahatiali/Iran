/* What the passport can hold, read from the site's own content data (built on the server by
 * server/passport/catalog.ts and sent as JSON): the dynasties in time order, grouped by era, and the rulers
 * that have a dossier. Labels are the data's own names; nothing here is written for the passport. */
import type { EraId } from '../../data/types'
import { dynastyStamp, figureStamp, stampKind, stampSlug, type SpecialStamp, type StampId } from './stamps'

export interface PassportDynasty { slug: string; name: string; era: EraId; start: number; end: number | null; accent: string }
export interface PassportEra { id: EraId; name: string; dynasties: PassportDynasty[] }
export interface PassportCatalog {
  /** in time order, each with its dynasties in time order */
  eras: PassportEra[]
  /** every ruler with a dossier page, slug → name */
  figures: Record<string, string>
}

/** The names of the stamps that are not a dynasty or a ruler: the site's own names of those features. */
export const SPECIAL_LABELS: Record<SpecialStamp, { name: string; hint: string; href: string }> = {
  birthday: { name: 'تولد تو در تاریخ ایران', hint: 'روز تولدت را در تاریخ ایران ببین', href: '/birthday' },
  today: { name: 'امروز در تاریخ ایران', hint: 'رویدادهای همین روز سال را بخوان', href: '/today' },
  quiz: { name: 'آزمونک روز', hint: 'به پرسش یک روز پاسخ بده', href: '/quiz' },
  'quiz-week': { name: 'هفت روز پیاپی', hint: 'هفت روز پشت هم به آزمونک روز درست پاسخ بده', href: '/quiz' },
  caravan: { name: 'نخستین منزل کاروان', hint: 'در صفحهٔ اول راهی برگزین و نخستین منزلش را به پایان ببر', href: '/' },
}

export const allDynasties = (c: PassportCatalog): PassportDynasty[] => c.eras.flatMap((e) => e.dynasties)
export const dynastyCount = (c: PassportCatalog) => c.eras.reduce((n, e) => n + e.dynasties.length, 0)
export const figureCount = (c: PassportCatalog) => Object.keys(c.figures).length

/** Whether a stamp names something the catalog holds (a hand-edited store may name a dynasty that is not there). */
export function inCatalog(c: PassportCatalog, id: StampId): boolean {
  const slug = stampSlug(id)
  switch (stampKind(id)) {
    case 'dynasty': return allDynasties(c).some((d) => d.slug === slug)
    case 'figure': return slug !== null && slug in c.figures
    default: return true
  }
}

/** The reader-facing name of a stamp; null when the catalog does not hold it. */
export function stampLabel(c: PassportCatalog, id: StampId): string | null {
  const slug = stampSlug(id)
  switch (stampKind(id)) {
    case 'dynasty': return allDynasties(c).find((d) => d.slug === slug)?.name ?? null
    case 'figure': return slug !== null ? c.figures[slug] ?? null : null
    default: return SPECIAL_LABELS[id as SpecialStamp].name
  }
}

/** The page that earns a stamp. */
export function stampHref(id: StampId): string {
  const slug = stampSlug(id)
  switch (stampKind(id)) {
    case 'dynasty': return `/dynasty/${slug}`
    case 'figure': return `/king/${slug}`
    default: return SPECIAL_LABELS[id as SpecialStamp].href
  }
}

export const dynastyStamps = (c: PassportCatalog): StampId[] => allDynasties(c).map((d) => dynastyStamp(d.slug))
export const figureStamps = (c: PassportCatalog): StampId[] => Object.keys(c.figures).map(figureStamp)
