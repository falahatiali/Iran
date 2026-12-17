/* «زندگی من کنار تاریخ»: a reader's years, from the year of birth to this year, beside what the site's sourced
 * data holds for Iran in each of them. Shapes shared by server and screens, the address of a life line, and the
 * words that travel with it. Pure. Nothing here is new history: every line is an entry of the site with its source. */
import type { BirthCalendar } from '../birthday/date'
import { MIN_YEAR } from '../birthday/date'
import type { Cited } from '../birthday/types'

export interface LifeQuery { calendar: BirthCalendar; year: number }

/** `1365` is a Solar Hijri year, `1986g` a Gregorian one. */
export const LIFE_PARAM = /^(\d{4})(g?)$/
export function parseLifeParam(raw: unknown, thisJalaliYear: number): LifeQuery | null {
  const m = LIFE_PARAM.exec(typeof raw === 'string' ? raw : '')
  if (!m) return null
  const calendar: BirthCalendar = m[2] ? 'gregorian' : 'jalali'
  const year = Number(m[1])
  const max = calendar === 'jalali' ? thisJalaliYear : thisJalaliYear + 621
  return year >= MIN_YEAR[calendar] && year <= max ? { calendar, year } : null
}
export const lifeParam = (q: LifeQuery) => `${q.year}${q.calendar === 'gregorian' ? 'g' : ''}`
export const lifePagePath = (q: LifeQuery) => `/life/${lifeParam(q)}`

export interface LifeEvent {
  id: string
  title: string
  /** the exact date as the source writes it, when the entry has one */
  when?: string
  /** the page the entry comes from, and its address (a page of this site, or the Persian Wikipedia article) */
  page: string
  href: string
  sources: Cited[]
}
export interface LifeYear {
  /** the age reached in this year */
  age: number
  jalali: number
  /** the Gregorian year this Solar Hijri year begins in */
  gregorian: number
  /** the entries of the year, the weightiest first (at most SHOWN_PER_YEAR) */
  events: LifeEvent[]
  /** how many more the site holds for the year */
  more: number
}
export interface LifeRuler { id: string; name: string; dynastyName: string; href: string; fromAge: number; toAge: number | null }
export interface LifeHighlight extends LifeEvent { age: number; jalali: number }
export interface LifeLine {
  query: LifeQuery
  /** the Solar Hijri year of birth and this year */
  born: number
  now: number
  age: number
  years: LifeYear[]
  /** rulers whose reign, as the site's data gives it, touches the life */
  rulers: LifeRuler[]
  /** all entries the site holds for these years */
  total: number
  /** a few of the weightiest, one a year at most, oldest first: what the card shows */
  highlights: LifeHighlight[]
}
export const SHOWN_PER_YEAR = 4
export const HIGHLIGHTS = 4

/** The chapters a life line is cut into. Plain age bands, only to make a long line walkable. */
export const STAGES = [
  { id: 'child', from: 0, to: 11, label: 'کودکی' },
  { id: 'teen', from: 12, to: 17, label: 'نوجوانی' },
  { id: 'young', from: 18, to: 29, label: 'جوانی' },
  { id: 'thirties', from: 30, to: 44, label: 'سی تا چهل‌وچهار سالگی' },
  { id: 'middle', from: 45, to: 59, label: 'چهل‌وپنج تا پنجاه‌ونه سالگی' },
  { id: 'later', from: 60, to: 200, label: 'شصت سالگی به بعد' },
] as const
export type Stage = (typeof STAGES)[number]
export const stageOf = (age: number): Stage => STAGES.find((s) => age >= s.from && age <= s.to) ?? STAGES[STAGES.length - 1]

const fa = (n: number) => n.toLocaleString('fa-IR', { useGrouping: false })
export const ageLabel = (age: number) => (age === 0 ? 'سال تولد' : `${fa(age)} سالگی`)
export const bornLabel = (l: Pick<LifeLine, 'query' | 'born'>) => (l.query.calendar === 'gregorian' ? `متولد ${fa(l.query.year)} میلادی` : `متولد ${fa(l.born)}`)

export const LIFE_SIZES = {
  story: { w: 1080, h: 1920, label: 'استوری' },
  post: { w: 1080, h: 1350, label: 'پست' },
  square: { w: 1080, h: 1080, label: 'مربع' },
  wide: { w: 1200, h: 630, label: 'پیوند' },
} as const
export type LifeSize = keyof typeof LIFE_SIZES
export const isLifeSize = (s: string): s is LifeSize => s in LIFE_SIZES
export const lifeImagePath = (q: LifeQuery, size: LifeSize) => `/card/life/${lifeParam(q)}/${size}`
export const lifeFileName = (q: LifeQuery, size: LifeSize) => `iiraan-life-${lifeParam(q)}-${size}.png`

export function lifeText(l: LifeLine): string {
  const first = l.highlights[0]
  return `زندگی من کنار تاریخ ایران (${bornLabel(l)}): ${fa(l.total)} رویداد منبع‌دار در ${fa(l.age + 1)} سال.${first ? ` مثلاً در ${ageLabel(first.age)}: ${first.title}.` : ''} خط زندگی خودت را بساز:`
}
export const LIFE_STORE = 'ih.life.year'
