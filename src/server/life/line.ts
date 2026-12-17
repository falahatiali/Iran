/* «زندگی من کنار تاریخ»: for every Solar Hijri year from a birth year to this one, the entries the site holds
 * (server/retention/birthYear.ts gathers them: dossier days, timeline lines, Wikidata events with their Persian
 * Wikipedia article), the weightiest first, and the rulers whose reign touches those years. Nothing is written
 * here; an entry keeps its page and its sources. Server only. */
import { toGregorian } from '../../data/festivals/calendar'
import { notables } from '../../data/notables'
import { importance } from '../../lib/birthday/importance'
import { HIGHLIGHTS, SHOWN_PER_YEAR, type LifeEvent, type LifeHighlight, type LifeLine, type LifeQuery, type LifeRuler, type LifeYear } from '../../lib/life/model'
import type { YearEvent } from '../../lib/retention/year'
import { birthYear } from '../birthday/day'
import { jalaliYearOf, yearEvents } from '../retention/birthYear'

let reach: Map<string, number> | null = null
/** how weighty an entry is: the site's own entries first, a Wikidata one by its reach, small news last */
function weight(e: YearEvent): number {
  reach ??= new Map(notables.map((n) => [`wd:${n.q}`, n.links]))
  return importance(e.title, e.id.startsWith('wd:') ? { from: 'wikidata', links: reach.get(e.id) ?? 0 } : { from: 'site', sources: e.sources.length })
}
const lite = (e: YearEvent): LifeEvent => ({ id: e.id, title: e.title, when: e.when, page: e.page, href: e.href, sources: e.sources.slice(0, 1) })
/** two entries about one thing (the site's and Wikidata's) often share a title: keep the first */
const norm = (s: string) => s.replace(/[\s‌«»،.:؛()\-–]/g, '').replace(/[۰-۹0-9]/g, '')

export function lifeLine(query: LifeQuery, thisJalaliYear: number): LifeLine {
  const born = query.calendar === 'jalali' ? query.year : query.year - 621
  const now = Math.max(born, thisJalaliYear)
  const byDay = jalaliYearOf()
  const buckets = new Map<number, YearEvent[]>()
  for (const e of yearEvents()) {
    const jy = byDay.get(e.id) ?? e.y - 621
    if (jy < born || jy > now) continue
    const list = buckets.get(jy) ?? []
    list.push(e)
    buckets.set(jy, list)
  }
  const years: LifeYear[] = []
  const best: (LifeHighlight & { w: number })[] = []
  let total = 0
  for (let jy = born; jy <= now; jy++) {
    const seen = new Set<string>()
    const all = (buckets.get(jy) ?? []).map((e) => ({ e, w: weight(e) })).sort((a, b) => b.w - a.w)
      .filter(({ e }) => { const k = norm(e.title); if (seen.has(k)) return false; seen.add(k); return true })
    total += all.length
    const age = jy - born
    years.push({ age, jalali: jy, gregorian: toGregorian({ y: jy, m: 1, d: 1 }).y, events: all.slice(0, SHOWN_PER_YEAR).map((x) => lite(x.e)), more: Math.max(0, all.length - SHOWN_PER_YEAR) })
    // for the card: a line of the site's own timeline says a whole thing in a few words; a dossier's day entry is a
    // step inside a longer story and does not stand alone, so it is not a candidate
    const top = all.find(({ e }) => e.id.startsWith('dynasty:')) ?? all.find(({ e, w }) => e.id.startsWith('wd:') && w > 1)
    if (top) best.push({ ...lite(top.e), age, jalali: jy, w: top.e.id.startsWith('dynasty:') ? 1000 + top.w : top.w })
  }
  // the card: the weightiest years, spread over the life (not two from neighbouring years), oldest first
  const picked: typeof best = []
  for (const h of [...best].sort((a, b) => b.w - a.w || a.age - b.age)) {
    if (picked.length >= HIGHLIGHTS) break
    if (picked.every((p) => Math.abs(p.age - h.age) >= Math.min(3, Math.floor((now - born) / HIGHLIGHTS)))) picked.push(h)
  }
  const highlights = picked.sort((a, b) => a.age - b.age).map(({ w: _w, ...h }) => h)

  const rulers = new Map<string, LifeRuler>()
  for (const y of years) {
    for (const r of birthYear(y.gregorian, y.jalali).rulers) {
      if (rulers.has(r.id)) continue
      const endAge = r.end == null ? null : r.end - 621 - born
      rulers.set(r.id, { id: r.id, name: r.name, dynastyName: r.dynastyName, href: `/dynasty/${r.dynastySlug}`, fromAge: Math.max(0, r.start - 621 - born), toAge: endAge == null || endAge > now - born ? null : Math.max(0, endAge) })
    }
  }
  return { query, born, now, age: now - born, years, rulers: [...rulers.values()], total, highlights }
}
