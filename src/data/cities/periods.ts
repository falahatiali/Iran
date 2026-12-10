/** The layers of a city dig, from the surface down, with the colour of their soil. Pure data. */
import type { CityPeriodId } from './types'

export interface CityPeriod {
  id: CityPeriodId
  name: string
  /** the span shown on the depth gauge */
  span: string
  /** shown even when a city has nothing in it yet, as an honest empty layer */
  core: boolean
  /** soil: band colour, its darker edge, and the ink that reads on it */
  soil: { base: string; edge: string; ink: string }
  /** a dynasty page on this site for the layer, when there is one */
  dynasty?: string
}

export const CITY_PERIODS: readonly CityPeriod[] = [
  { id: 'today', name: 'امروز', span: 'سدهٔ پانزدهم خورشیدی', core: true, soil: { base: '#c9a46c', edge: '#b38d57', ink: '#2a1d0e' } },
  { id: 'pahlavi', name: 'پهلوی', span: '۱۳۰۴–۱۳۵۷ خورشیدی', core: false, soil: { base: '#b98f5a', edge: '#a27a48', ink: '#24180b' }, dynasty: 'pahlavis' },
  { id: 'qajar', name: 'قاجار', span: '۱۷۸۹–۱۹۲۵ م', core: true, soil: { base: '#a87a4a', edge: '#91653a', ink: '#1f1408' }, dynasty: 'qajars' },
  { id: 'zand', name: 'زندیان', span: '۱۷۵۱–۱۷۹۴ م', core: false, soil: { base: '#976a3f', edge: '#805632', ink: '#f6ead6' }, dynasty: 'zands' },
  { id: 'safavid', name: 'صفوی', span: '۱۵۰۱–۱۷۳۶ م', core: true, soil: { base: '#875c36', edge: '#714b2b', ink: '#f6ead6' }, dynasty: 'safavids' },
  { id: 'early-islamic', name: 'سده‌های نخست اسلامی', span: 'از ۶۵۱ م', core: true, soil: { base: '#764e2e', edge: '#623f24', ink: '#f6ead6' }, dynasty: 'caliphate' },
  { id: 'sasanian', name: 'ساسانی', span: '۲۲۴–۶۵۱ م', core: true, soil: { base: '#654228', edge: '#52351f', ink: '#f6ead6' }, dynasty: 'sasanians' },
  { id: 'achaemenid', name: 'هخامنشی', span: '۵۵۰–۳۳۰ پ.م', core: true, soil: { base: '#533622', edge: '#422a1a', ink: '#f6ead6' }, dynasty: 'achaemenids' },
  { id: 'prehistoric', name: 'پیش از تاریخ', span: 'پیش از هزارهٔ یکم پ.م', core: true, soil: { base: '#3f291b', edge: '#2f1f14', ink: '#f6ead6' } },
]

/** Sites whose sources give no period of the dig: shown after the oldest layer, never placed by guesswork. */
export const UNKNOWN_PERIOD: CityPeriod = {
  id: 'unknown', name: 'دورهٔ نامعلوم', span: 'دوره‌اش در منبع نیامده', core: false,
  soil: { base: '#2b2622', edge: '#1d1a17', ink: '#f6ead6' },
}

export const PERIOD_IDS: readonly CityPeriodId[] = CITY_PERIODS.map((p) => p.id)

export function cityPeriod(id: CityPeriodId): CityPeriod {
  const p = CITY_PERIODS.find((x) => x.id === id)
  if (!p) throw new Error(`unknown city period ${id}`)
  return p
}

export const FIND_TYPE_NAMES = { building: 'بنا', person: 'شخص', event: 'رویداد', artefact: 'یافته' } as const
