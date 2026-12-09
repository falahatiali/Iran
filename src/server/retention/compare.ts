/* A birthday's highlights from the same sourced data as the birthday page, for «تولدهای ما» and the birthday
 * reminder. Server only. */
import { birthdayDay } from '../birthday/day'
import { fromKey, keyOf } from '../../lib/birthday/date'
import type { JalaliDate } from '../../data/festivals/calendar'
import type { CompareColumn, ComparePerson, DayHighlights } from '../../lib/retention/compare'
import { twinsOn } from './twins'

const EVENTS = 3

/** `md` is a Solar Hijri month and day; `today` decides the year it falls in (and so its Gregorian day). */
export async function dayHighlights(md: { m: number; d: number }, today: JalaliDate): Promise<DayHighlights> {
  const b = fromKey(keyOf(md), today)!
  const day = await birthdayDay(b, today)
  const twin = twinsOn(b).twins.find((t) => t.match !== 'near') ?? null
  return {
    key: b.key, labels: day.labels, match: day.history.match,
    events: day.history.entries.slice(0, EVENTS).map((e) => ({ id: e.id, y: e.y, title: e.title, page: e.page, href: e.href, sources: e.sources })),
    festival: day.festivals[0] ? { slug: day.festivals[0].slug, name: day.festivals[0].name } : null,
    twin: twin && { id: twin.id, name: twin.name, role: twin.role, match: twin.match },
  }
}

export function compareColumns(people: readonly ComparePerson[], today: JalaliDate): Promise<CompareColumn[]> {
  return Promise.all(people.map(async (p) => ({ name: p.name, ...(await dayHighlights(p, today)) })))
}
