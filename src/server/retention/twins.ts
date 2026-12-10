/* «هم‌زادروز تو»: notable Iranians born on a given day, from the site's Wikidata notables (src/data/notables; each
 * with its Persian Wikipedia article and its Wikidata item as sources) and the births the dossiers themselves date.
 * A twin is someone born on the same Solar Hijri day, or the same Gregorian day; with none, the nearest within a few
 * days, labelled as such. Server only. */
import { articleUrl, notables, wikidataUrl } from '../../data/notables'
import { dayOfYear, toJalali } from '../../data/festivals/calendar'
import { exactDayEntries } from '../daily/onThisDay'
import type { Twin, TwinMatch, TwinsResult } from '../../lib/retention/twin'
import { daysIn, fromKey, keyOf, type MonthDay } from '../../lib/birthday/date'
import type { JalaliDate } from '../../data/festivals/calendar'

/** how many days away a "near" twin may be, and how many of each kind are shown */
export const NEAR_DAYS = 3
const MAX = 6

/** «تو با … هم‌زادروزی» is a celebratory line, so it is not offered with people known first for an office of the
 * Islamic Republic, its armed forces or its clergy. They stay, as facts, in the birthday page's notables. */
export const NOT_A_TWIN = /جمهوری اسلامی|سپاه|پاسدار|نیروی قدس|شورای نگهبان|مجلس خبرگان|رئیس‌جمهور ایران|روحانی|آیت‌الله|مرجع تقلید|خمینی|خامنه‌ای/

let cache: Twin[] | null = null
/** every person who can be a twin, the most notable first (Common Era births only: the Solar Hijri day needs one) */
export function people(): Twin[] {
  if (cache) return cache
  const fromNotables: Twin[] = notables
    .filter((n) => n.kind === 'birth' && n.y > 0 && !NOT_A_TWIN.test(n.about ?? ''))
    .sort((a, b) => b.links - a.links)
    .map((n) => ({
      id: n.q, name: n.name, role: n.about ?? '', born: { y: n.y, m: n.m, d: n.d }, jalali: toJalali(n), href: articleUrl(n),
      sources: [{ title: `ویکی‌داده: ${n.q}`, url: wikidataUrl(n) }, { title: `ویکی‌پدیا: ${n.article}`, url: articleUrl(n) }],
    }))
  const held = new Set(fromNotables.map((t) => `${t.name}@${t.born.y}-${t.born.m}-${t.born.d}`))
  // a dossier's own birth entry, unless the notables already hold the same person born that very day
  const fromDossiers: Twin[] = exactDayEntries().filter((e) => e.kind === 'birth' && e.y > 0 && !held.has(`${e.page}@${e.y}-${e.m}-${e.d}`))
    .map((e) => ({ id: `site:${e.id}`, name: e.page, role: e.title, born: { y: e.y, m: e.m, d: e.d }, jalali: toJalali(e), sources: e.sources, href: e.href }))
  cache = [...fromDossiers, ...fromNotables]
  return cache
}

const YEAR = 365
const distance = (a: MonthDay, b: MonthDay) => {
  const x = dayOfYear(b.m, b.d) - dayOfYear(a.m, a.d)
  return Math.abs(x) <= YEAR / 2 ? x : x > 0 ? x - YEAR : x + YEAR
}

/** The twins of a day given in both calendars (the Gregorian one may be approximate when no year was given), in the
 * order of `list` (the most notable first). */
export function twinsOn(day: { jalali: MonthDay; gregorian: MonthDay }, list: Twin[] = people()): TwinsResult {
  const key = keyOf(day.jalali)
  const same = (a: MonthDay, b: MonthDay) => a.m === b.m && a.d === b.d
  const jalali = list.filter((p) => same(p.jalali, day.jalali)).map((p): TwinMatch => ({ ...p, match: 'jalali', offset: 0 }))
  const gregorian = list.filter((p) => !same(p.jalali, day.jalali) && same(p.born, day.gregorian)).map((p): TwinMatch => ({ ...p, match: 'gregorian', offset: 0 }))
  const exact = [...jalali, ...gregorian].slice(0, MAX)
  if (exact.length) return { key, twins: exact }
  const near = list.map((p) => ({ p, off: distance(day.jalali, p.jalali) }))
    .filter((x) => x.off !== 0 && Math.abs(x.off) <= NEAR_DAYS)
    .sort((a, b) => Math.abs(a.off) - Math.abs(b.off) || a.off - b.off)
    .slice(0, 3)
    .map(({ p, off }): TwinMatch => ({ ...p, match: 'near', offset: off }))
  return { key, twins: near }
}

/** The Solar Hijri days someone was born on (same-day twins do not move with the year): these twin pages have a
 * card of their own and are in the sitemap; the others show the nearest days and stay noindex. */
export function twinDays(today: JalaliDate): { key: string; result: TwinsResult }[] {
  const out: { key: string; result: TwinsResult }[] = []
  for (let m = 1; m <= 12; m++) for (let d = 1; d <= daysIn('jalali', m); d++) {
    const b = fromKey(keyOf({ m, d }), today)!
    const result = twinsOn(b)
    if (result.twins.some((t) => t.match === 'jalali')) out.push({ key: b.key, result })
  }
  return out
}
