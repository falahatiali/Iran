/* «نامداران و رویدادهای این روز»: the day's entries from src/data/notables, shaped for the page. Each group is capped
 * so a crowded day stays readable; the page says how many there are in all. */
import { articleUrl, notablesOn, wikidataUrl, type Notable } from '../../data/notables'
import type { BirthdayNotable, BirthdayNotables } from '../../lib/birthday/types'

/** at most this many per group (events, births, deaths) */
export const NOTABLES_PER_GROUP = 12

const shape = (n: Notable): BirthdayNotable => ({
  id: `${n.q}:${n.kind}`,
  kind: n.kind,
  y: n.y,
  name: n.name,
  ...(n.about ? { about: n.about } : {}),
  href: articleUrl(n),
  sources: [
    { title: `ویکی‌پدیا: ${n.article}`, url: articleUrl(n) },
    { title: `ویکی‌داده: ${n.q}`, url: wikidataUrl(n) },
  ],
})

export function birthdayNotables(m: number, d: number, list: Notable[] = notablesOn(m, d)): BirthdayNotables {
  const group = (kind: Notable['kind']) => list.filter((n) => n.kind === kind).slice(0, NOTABLES_PER_GROUP).map(shape)
  return { events: group('event'), births: group('birth'), deaths: group('death'), total: list.length }
}
