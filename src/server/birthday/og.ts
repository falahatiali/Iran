/* One share card per day of the Solar Hijri year (/og/birthday/<MM-DD>.jpg), from the same data the page shows. */
import type { OgCard } from '../../lib/og/card'
import { daysIn, fromKey, keyOf } from '../../lib/birthday/date'
import { fa } from '../../lib/format'
import { MONTHS, GREGORIAN_MONTHS, type JalaliDate } from '../../data/festivals/calendar'
import { onThisDay } from '../daily/onThisDay'
import { festivalsOn, monthFeast } from './day'

export function birthdayCards(today: JalaliDate): OgCard[] {
  const cards: OgCard[] = []
  for (let m = 1; m <= 12; m++) for (let d = 1; d <= daysIn('jalali', m); d++) {
    const b = fromKey(keyOf({ m, d }), today)!
    const fest = festivalsOn({ m, d }, today.y)[0]
    const h = onThisDay(b.gregorian.m, b.gregorian.d)
    const exact = h.match === 'exact' ? h.entries : []
    const feast = monthFeast(m)
    const sub = fest ? `هم‌روز با ${fest.name}؛ ${fest.tagline}`
      : exact[0] ? `در چنین روزی: ${exact[0].page}، ${exact[0].title}`
      : `ماه ${MONTHS[m - 1]}${feast ? `؛ جشن این ماه: ${feast.name}` : ''}`
    cards.push({
      kind: 'birthday', id: b.key, accent: fest?.accent,
      kicker: 'تولد تو در تاریخ ایران',
      title: `${fa(d)} ${MONTHS[m - 1]}`,
      sub,
      chips: [`${fa(b.gregorian.d)} ${GREGORIAN_MONTHS[b.gregorian.m - 1]}`, ...(exact.length ? [`${fa(exact.length)} رویداد در چنین روزی`] : []), 'iiraan.com/birthday'],
    })
  }
  return cards
}
