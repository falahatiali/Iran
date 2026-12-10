/* One link-preview card per day of the Solar Hijri year (/og/birthday/<MM-DD>.jpg), drawn at build time from the same
 * day the page shows; the lines are the share card's (lib/birthday/cardText.ts). */
import type { OgCard } from '../../lib/og/card'
import { daysIn, fromKey, keyOf } from '../../lib/birthday/date'
import { dayCardText } from '../../lib/birthday/cardText'
import type { JalaliDate } from '../../data/festivals/calendar'
import { birthdayDay } from './day'

export async function birthdayCards(today: JalaliDate): Promise<OgCard[]> {
  const cards: OgCard[] = []
  for (let m = 1; m <= 12; m++) for (let d = 1; d <= daysIn('jalali', m); d++) {
    const b = fromKey(keyOf({ m, d }), today)!
    const day = await birthdayDay(b, today)
    const t = dayCardText(day, null)
    const [first, ...rest] = t.lines
    cards.push({
      kind: 'birthday', id: b.key, accent: t.accent,
      kicker: 'شناسنامهٔ تاریخی روز تو',
      title: day.ancient.named ? `${day.labels.jalali}، ${day.ancient.rooz}` : day.labels.jalali,
      sub: [first, ...rest.slice(0, -1)].join('؛ '),
      chips: [day.labels.gregorian, t.site],
    })
  }
  return cards
}
