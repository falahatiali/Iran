/* The dated items of a birthday: births, events and deaths on that very day, from the dossiers of this site and from
 * Wikidata, each with its sources. Server only (the lists are large).
 *
 * "That day" has one meaning per item. From 1800 on (Qajar Iran and after) an item's day is its Solar Hijri day, so a
 * reader born on 18 Aban meets everyone born on an 18 Aban, whatever the Gregorian day was that year. Before 1800 the
 * item keeps the Gregorian day its source gives (proleptic, or as the source writes it) and is shown that way, with «م».
 * A span («۱۲ تا ۲۹ اکتبر»), an Old/New Style pair or a date with another calendar's day is never "that day". */
import { articleUrl, notables, wikidataUrl, type Notable } from '../../data/notables'
import { GREGORIAN_MONTHS, MONTHS, dayOfYear, toJalali } from '../../data/festivals/calendar'
import { allDayEntries } from '../daily/onThisDay'
import { TRIVIA, importance } from '../../lib/birthday/importance'
import type { Cited, DayItem, DayItemKind } from '../../lib/birthday/types'
import type { DayEntry } from '../../lib/daily/types'
import { fa } from '../../lib/format'

/** from this Gregorian year on, an item's day is its Solar Hijri day */
export const MODERN_FROM = 1800
/** how far «نزدیک روز تو» may reach, in days either side */
export const NEAR_DAYS = 3
export const CAP = { births: 12, events: 10, deaths: 12 } as const
/** a day with fewer births than this is filled from the days around it */
export const MIN_BIRTHS = 4
const NEAR_FILL = { births: 6, events: 4 } as const

type Day = { calendar: 'solar' | 'gregorian'; m: number; d: number }
export interface Candidate extends Omit<DayItem, 'offset'> { day: Day; ymd: string }

const yearMark = (y: number) => (y < 0 ? `${fa(-y)} پ.م` : `${fa(y)} م`)

function placed(y: number, m: number, d: number): { day: Day; date: string } {
  if (y >= MODERN_FROM) {
    const j = toJalali({ y, m, d })
    return { day: { calendar: 'solar', m: j.m, d: j.d }, date: `${fa(j.d)} ${MONTHS[j.m - 1]} ${fa(j.y)}` }
  }
  return { day: { calendar: 'gregorian', m, d }, date: `${fa(d)} ${GREGORIAN_MONTHS[m - 1]} ${yearMark(y)}` }
}

function fromEntry(e: DayEntry): Candidate | null {
  if (!e.exactDay) return null
  const sources = e.sources.filter((s): s is Cited & { url: string } => !!s.url)
  if (!sources.length) return null
  const { day, date } = placed(e.y, e.m, e.d)
  // a birth in a dossier is the dossier's person («زادن» on Abbas's page); an event or death keeps its own title
  const person = e.kind === 'birth'
  return {
    id: `site:${e.id}`, kind: e.kind, title: person ? e.page : e.title, ...(person ? {} : { about: e.page }),
    y: e.y, date, day, ymd: `${e.y}-${e.m}-${e.d}`, href: e.href, external: false,
    sourceUrl: sources[0].url, sources: sources.map((s) => ({ title: s.title, url: s.url })),
    importance: importance(e.title, { from: 'site', sources: sources.length }),
  }
}

function fromNotable(n: Notable): Candidate {
  const { day, date } = placed(n.y, n.m, n.d)
  const article = articleUrl(n)
  return {
    id: `wd:${n.q}:${n.kind}`, kind: n.kind, title: fa(n.name), ...(n.about ? { about: fa(n.about) } : {}),
    y: n.y, date, day, ymd: `${n.y}-${n.m}-${n.d}`, href: article, external: true,
    sourceUrl: article, sources: [{ title: `ویکی‌پدیا: ${n.article}`, url: article }, { title: `ویکی‌داده: ${n.q}`, url: wikidataUrl(n) }],
    importance: importance(n.name, { from: 'wikidata', links: n.links }),
  }
}

/** Every item the data holds, once: a dossier entry wins over a Wikidata item of the same kind on the same date. */
export function candidates(entries: DayEntry[], list: Notable[]): Candidate[] {
  const site = entries.map(fromEntry).filter((c): c is Candidate => !!c)
  const taken = new Set(site.map((c) => `${c.kind}|${c.ymd}`))
  return [...site, ...list.map(fromNotable).filter((c) => !taken.has(`${c.kind}|${c.ymd}`))]
}

let cache: Candidate[] | null = null
const all = () => (cache ??= candidates(allDayEntries(), notables))

const gregorianDoy = (m: number, d: number) => Math.round((Date.UTC(2000, m - 1, d) - Date.UTC(2000, 0, 1)) / 86_400_000)
const wrap = (x: number, n: number) => { const r = ((x % n) + n) % n; return r > n / 2 ? r - n : r }

/** the reader's day in both calendars (Solar Hijri month/day, and the Gregorian month/day it falls on) */
export interface ReaderDay { jm: number; jd: number; gm: number; gd: number }

/** days from the reader's day to the item's, in the item's own calendar; positive = after */
export function offsetOf(c: Pick<Candidate, 'day'>, r: ReaderDay): number {
  return c.day.calendar === 'solar'
    ? wrap(dayOfYear(c.day.m, c.day.d) - dayOfYear(r.jm, r.jd), 365)
    : wrap(gregorianDoy(c.day.m, c.day.d) - gregorianDoy(r.gm, r.gd), 366)
}

const strip = ({ day: _d, ymd: _y, ...rest }: Candidate, offset: number): DayItem => ({ ...rest, offset })
const byRank = (a: DayItem, b: DayItem) => b.importance - a.importance || a.y - b.y || a.id.localeCompare(b.id)
const byNear = (a: DayItem, b: DayItem) => Math.abs(a.offset) - Math.abs(b.offset) || byRank(a, b)

import { PORTRAITS } from '../../data/portraits'

const withPortrait = (it: DayItem): DayItem => {
  const q = /^wd:(Q\d+):birth$/.exec(it.id)?.[1]
  const p = q ? PORTRAITS[q] : undefined
  return p ? { ...it, portrait: { src: `/portraits/${q}.webp`, ...p } } : it
}

export interface DayItems { births: DayItem[]; events: DayItem[]; deaths: DayItem[] }

export function dayItems(r: ReaderDay, list: Candidate[] = all()): DayItems {
  const near: Record<DayItemKind, DayItem[]> = { birth: [], event: [], death: [] }
  const exact: Record<DayItemKind, DayItem[]> = { birth: [], event: [], death: [] }
  for (const c of list) {
    const off = offsetOf(c, r)
    if (Math.abs(off) > NEAR_DAYS) continue
    ;(off === 0 ? exact : near)[c.kind].push(strip(c, off))
  }
  const births = exact.birth.sort(byRank).slice(0, CAP.births)
  if (births.length < MIN_BIRTHS) births.push(...near.birth.sort(byNear).slice(0, NEAR_FILL.births - births.length))
  births.forEach((b, i) => { births[i] = withPortrait(b) })
  // a nearby day lends only what is worth the detour: never a cup final or a TV row
  const events = exact.event.length ? exact.event.sort(byRank).slice(0, CAP.events) : near.event.filter((e) => !TRIVIA.test(e.title)).sort(byNear).slice(0, NEAR_FILL.events)
  return { births, events, deaths: exact.death.sort(byRank).slice(0, CAP.deaths) }
}
