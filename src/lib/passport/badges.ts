/* The passport's badges, declared in one place, and their evaluation. Pure.
 * A badge is a rule over the stamps a reader holds: collect some or all of a set, or one stamp in every era.
 * Badges are never stored: they follow from the stamps, so a merge of stamps can never disagree with them. */
import type { EraId } from '../../data/types'
import { allDynasties, dynastyStamps, figureStamps, inCatalog, type PassportCatalog } from './catalog'
import { dynastyStamp, type StampId } from './stamps'

/** Which stamps a rule counts. */
export type StampSet =
  | { kind: 'dynasties'; eras?: readonly EraId[] }
  | { kind: 'figures' }
  | { kind: 'stamps'; ids: readonly StampId[] }
  | { kind: 'any' }

export type BadgeRule =
  /** `need` stamps of the set: a number, half of it, or all of it */
  | { kind: 'collect'; set: StampSet; need: number | 'half' | 'all' }
  /** at least one dynasty stamp in every era */
  | { kind: 'every-era' }

export interface Badge {
  id: string
  name: string
  /** how to earn it, in a few words */
  hint: string
  /** the short mark drawn on the medal */
  glyph: string
  rule: BadgeRule
}

const PRE_ISLAMIC: readonly EraId[] = ['ancient', 'classical']

/** Every badge, in the order the passport shows them. Ids are stable: never rename one. */
export const BADGES: readonly Badge[] = [
  { id: 'first-stamp', name: 'نخستین مُهر', hint: 'نخستین مُهر گذرنامه‌ات', glyph: '۱', rule: { kind: 'collect', set: { kind: 'any' }, need: 1 } },
  { id: 'ancient', name: 'ایران باستان', hint: 'همهٔ دودمان‌های ایران باستان', glyph: 'باستان', rule: { kind: 'collect', set: { kind: 'dynasties', eras: ['ancient'] }, need: 'all' } },
  { id: 'classical', name: 'دوران کلاسیک', hint: 'همهٔ دودمان‌های دوران کلاسیک', glyph: 'کلاسیک', rule: { kind: 'collect', set: { kind: 'dynasties', eras: ['classical'] }, need: 'all' } },
  { id: 'pre-islamic', name: 'ایران پیش از اسلام', hint: 'همهٔ دودمان‌های ایران باستان و دوران کلاسیک', glyph: 'کهن', rule: { kind: 'collect', set: { kind: 'dynasties', eras: PRE_ISLAMIC }, need: 'all' } },
  { id: 'medieval-ten', name: 'سده‌های میانه', hint: 'ده دودمان از سده‌های میانه', glyph: '۱۰', rule: { kind: 'collect', set: { kind: 'dynasties', eras: ['medieval'] }, need: 10 } },
  { id: 'early-modern', name: 'آغاز دوران نو', hint: 'همهٔ دودمان‌های آغاز دوران نو', glyph: 'نو', rule: { kind: 'collect', set: { kind: 'dynasties', eras: ['early-modern'] }, need: 'all' } },
  { id: 'modern', name: 'دوران معاصر', hint: 'همهٔ دوره‌های دوران معاصر', glyph: 'معاصر', rule: { kind: 'collect', set: { kind: 'dynasties', eras: ['modern'] }, need: 'all' } },
  { id: 'every-era', name: 'پنج دوران', hint: 'دست‌کم یک مُهر از هر دوران', glyph: '۵', rule: { kind: 'every-era' } },
  { id: 'half-way', name: 'نیمی از راه', hint: 'مُهر نیمی از همهٔ دودمان‌ها', glyph: '½', rule: { kind: 'collect', set: { kind: 'dynasties' }, need: 'half' } },
  { id: 'all-dynasties', name: 'جهانگرد تاریخ ایران', hint: 'مُهر همهٔ دودمان‌ها و دوره‌ها', glyph: 'همه', rule: { kind: 'collect', set: { kind: 'dynasties' }, need: 'all' } },
  { id: 'figures-ten', name: 'پرونده‌خوان', hint: 'پروندهٔ ده فرمانروا را بخوان', glyph: '۱۰', rule: { kind: 'collect', set: { kind: 'figures' }, need: 10 } },
  { id: 'birthday', name: 'زادروز در تاریخ', hint: 'روز تولدت را در تاریخ ایران ببین', glyph: 'زادروز', rule: { kind: 'collect', set: { kind: 'stamps', ids: ['birthday'] }, need: 1 } },
  { id: 'quiz-week', name: 'هفت روز پیاپی', hint: 'هفت روز پشت هم به آزمونک روز درست پاسخ بده', glyph: '۷', rule: { kind: 'collect', set: { kind: 'stamps', ids: ['quiz-week'] }, need: 1 } },
]

export interface BadgeProgress {
  badge: Badge
  have: number
  need: number
  earned: boolean
  /** stamps that would bring it closer, in the order a reader would meet them (time order for dynasties) */
  missing: StampId[]
}

function members(c: PassportCatalog, set: StampSet, held: ReadonlySet<StampId>): StampId[] {
  switch (set.kind) {
    case 'dynasties': return set.eras ? allDynasties(c).filter((d) => set.eras!.includes(d.era)).map((d) => dynastyStamp(d.slug)) : dynastyStamps(c)
    case 'figures': return figureStamps(c)
    case 'stamps': return [...set.ids]
    // anything the catalog holds and the reader has, plus the first dynasty as the way in
    case 'any': return [...new Set([...held, ...dynastyStamps(c)])]
  }
}

const needOf = (need: number | 'half' | 'all', size: number) => Math.min(size, need === 'all' ? size : need === 'half' ? Math.ceil(size / 2) : need)

/** Where the reader stands on one badge. */
export function badgeProgress(c: PassportCatalog, badge: Badge, held: ReadonlySet<StampId>): BadgeProgress {
  const r = badge.rule
  if (r.kind === 'every-era') {
    const open = c.eras.filter((e) => !e.dynasties.some((d) => held.has(dynastyStamp(d.slug))))
    const need = c.eras.length
    const have = need - open.length
    return { badge, have, need, earned: need > 0 && have >= need, missing: open.flatMap((e) => (e.dynasties[0] ? [dynastyStamp(e.dynasties[0].slug)] : [])) }
  }
  const all = members(c, r.set, held)
  const have = all.filter((id) => held.has(id)).length
  const need = Math.max(1, needOf(r.need, all.length))
  return { badge, have: Math.min(have, need), need, earned: have >= need, missing: all.filter((id) => !held.has(id)) }
}

/** Every badge, in declaration order. Stamps the catalog does not hold (a removed page, a hand edit) do not count. */
export function evaluateBadges(c: PassportCatalog, held: Iterable<StampId>): BadgeProgress[] {
  const set = new Set([...held].filter((id) => inCatalog(c, id)))
  return BADGES.map((b) => badgeProgress(c, b, set))
}

/** Badges earned in `after` and not in `before`. */
export function newlyEarned(before: readonly BadgeProgress[], after: readonly BadgeProgress[]): Badge[] {
  const had = new Set(before.filter((p) => p.earned).map((p) => p.badge.id))
  return after.filter((p) => p.earned && !had.has(p.badge.id)).map((p) => p.badge)
}

/** The badge to nudge toward: the unearned one with the fewest stamps to go, among those already begun.
 * Ties go to the badge declared first. Null when nothing is begun, or everything is earned. */
export function nearestBadge(progress: readonly BadgeProgress[]): BadgeProgress | null {
  let best: BadgeProgress | null = null
  for (const p of progress) {
    if (p.earned || p.have === 0) continue
    if (!best || p.need - p.have < best.need - best.have) best = p
  }
  return best
}
