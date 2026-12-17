/* «سال تولدت در تاریخ ایران»: every sourced entry the site holds for one year: the dated entries of the dossiers
 * and the dated events of the Wikidata notables (exact days), the dynasties' timeline events (a year only), who
 * reigned, and the most notable Iranians born that year. When the year itself is thin, the closest years before and
 * after it that have entries. Nothing here is new text. Server only. */
import { dynasties } from '../../data/dynasties'
import { dynastySources, sources as allSources } from '../../data/sources'
import { formatGregorian, toGregorian, toJalali } from '../../data/festivals/calendar'
import { articleUrl, notables, wikidataUrl, type Notable } from '../../data/notables'
import { allDayEntries } from '../daily/onThisDay'
import { birthYear } from '../birthday/day'
import type { Cited } from '../../lib/birthday/types'
import type { YearEvent, YearInHistory, YearPerson, YearQuery } from '../../lib/retention/year'

/** below this many events, the page also shows the nearest years that have some */
export const THIN_YEAR = 3
/** how far (in years) the nearest-years search looks, and how many entries it shows on each side */
const REACH = 40
const SIDE = 3
/** how many of the year's notable births are shown */
const BORN = 8

const cite = (id: string): Cited | null => {
  const s = allSources.find((x) => x.id === id)
  return s ? { title: [s.author, s.title].filter(Boolean).join('، '), url: s.url } : null
}

const notableSources = (n: Notable): Cited[] => [{ title: `ویکی‌پدیا: ${n.article}`, url: articleUrl(n) }, { title: `ویکی‌داده: ${n.q}`, url: wikidataUrl(n) }]

let cache: YearEvent[] | null = null
/** Every year-dated entry, oldest first; a dossier's exact-day entry wins over a timeline line with the same title. */
export function yearEvents(): YearEvent[] {
  if (cache) return cache
  const days: YearEvent[] = [
    ...allDayEntries().map((e) => ({ id: `day:${e.id}`, y: e.y, when: e.when, title: e.title, body: e.body, page: e.page, href: e.href, sources: e.sources })),
    ...notables.filter((n) => n.kind === 'event').map((n) => ({ id: `wd:${n.q}`, y: n.y, when: formatGregorian(n, true), title: n.name, page: 'ویکی‌پدیا', href: articleUrl(n), sources: notableSources(n) })),
  ]
  const timeline: YearEvent[] = dynasties.flatMap((d) => {
    const src = (dynastySources[d.slug] ?? []).slice(0, 2).map(cite).filter((c): c is Cited => !!c)
    return src.length ? d.events.map((e) => ({ id: `dynasty:${e.id}`, y: e.year, title: e.title, body: e.description ?? undefined, page: d.name, href: `/dynasty/${d.slug}`, sources: src })) : []
  })
  const seen = new Set(days.map((e) => `${e.y}|${e.title}`))
  cache = [...days, ...timeline.filter((e) => !seen.has(`${e.y}|${e.title}`))].sort((a, b) => a.y - b.y)
  return cache
}

/** Does an entry fall inside the asked year? A Solar Hijri year spans two Gregorian ones: an exact day is placed by
 * its own date; a timeline line (a Gregorian year only) counts in the Gregorian year the Solar Hijri year starts in. */
function inYear(e: YearEvent, q: YearQuery, jalaliYearOf: Map<string, number>) {
  if (q.calendar === 'gregorian') return e.y === q.year
  return (jalaliYearOf.get(e.id) ?? null) === q.year || (!jalaliYearOf.has(e.id) && e.y === q.year + 621)
}

let jalaliYears: Map<string, number> | null = null
/** the Solar Hijri year of every exact-day entry (Common Era only) */
export function jalaliYearOf(): Map<string, number> {
  jalaliYears ??= new Map([
    ...allDayEntries().filter((d) => d.y > 0).map((d): [string, number] => [`day:${d.id}`, toJalali(d).y]),
    ...notables.filter((n) => n.kind === 'event' && n.y > 0).map((n): [string, number] => [`wd:${n.q}`, toJalali(n).y]),
  ])
  return jalaliYears
}

/** the most notable Iranians born inside the asked year (placed by their own date), the most notable first */
function bornIn(q: YearQuery): YearPerson[] {
  return notables
    .filter((n) => n.kind === 'birth' && n.y > 0 && (q.calendar === 'gregorian' ? n.y === q.year : toJalali(n).y === q.year))
    .sort((a, b) => b.links - a.links)
    .slice(0, BORN)
    .map((n) => ({ id: n.q, name: n.name, about: n.about, when: formatGregorian(n, true), href: articleUrl(n), sources: notableSources(n) }))
}

export function yearInHistory(q: YearQuery): YearInHistory {
  // the Solar Hijri year that begins in a Gregorian year (Nowruz falls in March)
  const jalali = q.calendar === 'jalali' ? q.year : toJalali({ y: q.year, m: 6, d: 1 }).y
  const span: [number, number] = q.calendar === 'jalali' ? [toGregorian({ y: q.year, m: 1, d: 1 }).y, toGregorian({ y: q.year, m: 12, d: 29 }).y] : [q.year, q.year]
  const all = yearEvents()
  const byDay = jalaliYearOf()
  const events = all.filter((e) => inYear(e, q, byDay))
  const g = span[0]
  const rulers = birthYear(g, jalali).rulers
  let before: YearEvent[] = []
  let after: YearEvent[] = []
  if (events.length < THIN_YEAR) {
    const taken = new Set(events.map((e) => e.id))
    before = all.filter((e) => e.y < g && e.y >= g - REACH && !taken.has(e.id)).slice(-SIDE).reverse()
    after = all.filter((e) => e.y > span[1] && e.y <= span[1] + REACH && !taken.has(e.id)).slice(0, SIDE)
  }
  return { calendar: q.calendar, year: q.year, jalali, gregorian: span, events, rulers, born: bornIn(q), before, after }
}
