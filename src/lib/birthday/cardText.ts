/* What a birthday share card says, from the day's own data: the ancient day name (or the plain 31st), the feast or
 * festival it falls on, the most notable person born on that very day, and the date. No year: a card, like the page
 * link, carries only the day and the month. */
import type { DayCardText } from '../og/dayCard'
import { fa } from '../format'
import { cardTwin } from './political'
import type { BirthdayDay } from './types'

export const CARD_SITE = 'iiraan.com/birthday'

export function dayCardText(day: BirthdayDay, name: string | null): DayCardText {
  const a = day.ancient
  const b = day.birthday.jalali
  const big = a.named ? `من ${a.rooz}م` : `من زادهٔ ${fa(b.d)} ${day.month?.name ?? ''}م`.replace(' م', 'م')
  const fest = day.festivals[0]
  const first = a.named && a.feast && a.festival ? `زادهٔ جشن ${a.festival.name}`
    : fest ? `زادروزم با ${fest.name} یکی است`
    : a.named ? `${a.rooz}: روزِ ${a.meaning}`
    : 'روزی که در گاه‌شمار باستان نامی نداشت'
  const twin = cardTwin(day.births.filter((x) => x.offset === 0))
  const lines = [first, ...(twin ? [`هم‌روز با ${twin.title}`] : []), `${day.labels.jalali}، ${day.labels.gregorian}`]
  return {
    kicker: name ? 'شناسنامهٔ تاریخی روز' : 'شناسنامهٔ تاریخی روز من',
    name,
    big,
    lines,
    site: CARD_SITE,
    accent: a.named && a.feast ? a.festival?.accent : fest?.accent,
  }
}
