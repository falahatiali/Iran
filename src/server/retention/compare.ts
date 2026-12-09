/* «تولدهای ما»: each person's column, from the same sourced data as the birthday page. Server only. */
import { birthdayDay } from '../birthday/day'
import { fromKey, keyOf } from '../../lib/birthday/date'
import type { JalaliDate } from '../../data/festivals/calendar'
import type { CompareColumn, ComparePerson } from '../../lib/retention/compare'
import { twinsOn } from './twins'

const EVENTS = 3

export async function compareColumns(people: readonly ComparePerson[], today: JalaliDate): Promise<CompareColumn[]> {
  return Promise.all(people.map(async (p): Promise<CompareColumn> => {
    const b = fromKey(keyOf(p), today)!
    const day = await birthdayDay(b, today)
    const twin = twinsOn(b).twins.find((t) => t.match !== 'near') ?? null
    return {
      name: p.name, key: b.key, labels: day.labels, match: day.history.match,
      events: day.history.entries.slice(0, EVENTS).map((e) => ({ id: e.id, y: e.y, title: e.title, page: e.page, href: e.href, sources: e.sources })),
      festival: day.festivals[0] ? { slug: day.festivals[0].slug, name: day.festivals[0].name } : null,
      twin: twin && { id: twin.id, name: twin.name, role: twin.role, match: twin.match },
    }
  }))
}
