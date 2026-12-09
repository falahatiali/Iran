/* Share cards of the return-visit features: one per Solar Hijri day that has a birthday twin on that very
 * Solar Hijri day
 * (/og/twin/<MM-DD>.jpg), and the one card of «تولدهای ما» (/og/compare/all.jpg; its link carries no names). */
import type { OgCard } from '../../lib/og/card'
import { fa } from '../../lib/format'
import { GREGORIAN_MONTHS, MONTHS, type JalaliDate } from '../../data/festivals/calendar'
import { twinDays } from './twins'

export function twinCards(today: JalaliDate): OgCard[] {
  return twinDays(today).map(({ key, result }): OgCard => {
    const [m, d] = key.split('-').map(Number)
    // only same-Solar-Hijri-day twins: they do not move with the year, so the card always matches the page
    const [first, ...rest] = result.twins.filter((t) => t.match === 'jalali')
    const g = first.born
    return {
      kind: 'twin', id: key, accent: '#40e0d0',
      kicker: 'هم‌زادروز تو در تاریخ ایران',
      title: `${fa(d)} ${MONTHS[m - 1]}`,
      sub: `${first.name}، ${first.role}${rest.length ? `؛ و ${rest.slice(0, 2).map((t) => t.name).join(' و ')}` : ''}`,
      chips: [`زاده ${fa(g.d)} ${GREGORIAN_MONTHS[g.m - 1]} ${fa(g.y)}`, `${fa(rest.length + 1)} هم‌زادروز`, 'iiraan.com/birthday'],
    }
  })
}

export const compareCard = (): OgCard => ({
  kind: 'compare', id: 'all',
  kicker: 'تولد تو در تاریخ ایران',
  title: 'تولدهای ما در تاریخ ایران',
  sub: 'زادروز خودت و دوستان و خانواده‌ات را کنار هم بگذار و ببین در هر روز در تاریخ ایران چه گذشته است.',
  chips: ['با منبع', 'iiraan.com/birthday/compare'],
})
