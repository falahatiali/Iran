/* «روایت روز تو»: at most four plain sentences, written by a template, never by a model. Each sentence is built from
 * one item already on the page (the ancient day name, the first birth, the first event, the wonder line) and links
 * to it; when an item is missing its sentence is simply left out. Pure. */
import type { BirthdayAncientDay, BirthdayWonder, DayItem, StoryLine } from './types'

export const STORY_MAX = 4

export function storyLines(o: { ancient: BirthdayAncientDay; births: DayItem[]; events: DayItem[]; wonder: BirthdayWonder | null }): StoryLine[] {
  const out: StoryLine[] = []
  const a = o.ancient
  if (a.named) {
    const feast = a.feast && a.festival ? ` جشن ${a.festival.name} هم در همین روز است.` : ''
    out.push({ text: `در گاه‌شمار ایران باستان، روز تو «${a.rooz}» است، روزِ ${a.meaning}.${feast}`, href: '#bd-ancient' })
  }
  const birth = o.births.find((b) => b.offset === 0)
  if (birth) out.push({ text: `${birth.title} هم در همین روز به دنیا آمد، در ${birth.date}.`, href: birth.href })
  const event = o.events.find((e) => e.offset === 0)
  if (event) out.push({ text: `در همین روز، در ${event.date}: ${event.title.replace(/[.،؛]+$/, '')}.`, href: event.href })
  if (o.wonder) out.push({ text: o.wonder.text, href: o.wonder.href })
  return out.slice(0, STORY_MAX)
}
