/* «برگ امروز»: the one leaf of a Solar Hijri day. Its lead is, in this order, a leaf written for that day
 * (data/today/leaves.ts), the day's entry from a dossier of this site, or the most widely covered Wikidata item of
 * that very day. The rest of the day follows as a short list. Nothing is borrowed from a nearby day: an item is on
 * the leaf only when its source gives this day (server/birthday/items.ts decides what "this day" means). Server only. */
import { toGregorian, isLeapJalali } from '../../data/festivals/calendar'
import { GREGORIAN_MONTHS_FA } from '../../lib/daily/calendar'
import { daysIn, keyOf, type MonthDay } from '../../lib/birthday/date'
import type { DayItem } from '../../lib/birthday/types'
import { fa } from '../../lib/format'
import { neighbours } from '../../lib/today/day'
import type { Leaf, LeafItem, LeafLead } from '../../lib/today/types'
import { WRITTEN_LEAVES } from '../../data/today/leaves'
import { allDayEntries } from '../daily/onThisDay'
import { dayItems, MODERN_FROM } from '../birthday/items'

export const ALSO_CAP = 6

/** the latest year up to `from` that has this day (30 Esfand needs a leap year) */
function yearWith(md: MonthDay, from: number) {
  let y = from
  while (md.d > daysIn('jalali', md.m, y) && !isLeapJalali(y)) y--
  return y
}

const TITLE = { birth: 'زادروز', death: 'درگذشت' } as const
const yearOf = (it: DayItem) => (it.y < 0 ? `${fa(-it.y)} پ.م` : it.y >= MODERN_FROM ? it.date.split(' ').at(-1)! : `${fa(it.y)} م`)

/* Which item opens the leaf. This is a history site, so the past comes first: a dossier entry of this site, then an
 * event before 1979, then a person of the past (born by 1930, or dead before 1979), then people of letters, art and
 * science, and only then everyone else; office-holders and sport go last. Within a rank, the wider reach wins. */
const CULTURE = /شاعر|نویسنده|نقاش|موسیقی|آهنگساز|خواننده|نوازنده|کارگردان|بازیگر|دانشمند|ریاضی|پزشک|معمار|پژوهشگر|فیلسوف|مورخ|تاریخ‌نگار|هنرمند|خوشنویس|عکاس|مترجم|فیزیک|شیمی|ستاره‌شناس|زبان‌شناس|باستان‌شناس|مجسمه/
const OFFICE = /سیاست|روحانی|مرجع|آیت‌الله|نظامی|فرمانده|رئیس‌جمهور|وزیر|نماینده|قاضی|سپاه|امام جمعه|فقیه|مجتهد/
const WORLD = /روابط|انتخابات|جنگ جهانی|ستیز/
export function leadRank(it: DayItem): number {
  if (it.id.startsWith('site:')) return 6
  if (it.importance <= 1) return 0
  // a world war or a row between states has a huge reach and is not this day's story of Iran
  if (it.kind === 'event') return it.y < 1979 && it.importance <= 60 && !WORLD.test(it.title) ? 5 : 2
  if (it.kind === 'birth' ? it.y <= 1930 : it.y < 1979) return 4
  const about = it.about ?? ''
  if (OFFICE.test(about)) return 1
  return CULTURE.test(about) ? 3 : 2
}

/** the items of the very day, best first */
export function ofTheDay(md: MonthDay, jy: number): { items: DayItem[]; g: { y: number; m: number; d: number } } {
  const g = toGregorian({ y: yearWith(md, jy), m: md.m, d: md.d })
  const { births, events, deaths } = dayItems({ jm: md.m, jd: md.d, gm: g.m, gd: g.d })
  const items = [...events, ...births, ...deaths].filter((it) => it.offset === 0)
    .sort((a, b) => leadRank(b) - leadRank(a) || b.importance - a.importance || a.y - b.y || a.id.localeCompare(b.id))
  return { items, g }
}

function lead(it: DayItem, gy: number): LeafLead {
  const own = it.id.startsWith('site:')
  const entry = own ? allDayEntries().find((e) => `site:${e.id}` === it.id) : undefined
  const written = WRITTEN_LEAVES.find((w) => `site:${w.entry}` === it.id)
  const person = it.kind !== 'event' && !own
  return {
    id: it.id, kind: it.kind, own,
    title: written?.title ?? (person ? `${TITLE[it.kind as 'birth' | 'death']} ${it.title}` : it.title),
    text: written?.story ?? (own ? entry?.body : it.about),
    ...(written ? { lens: written.lens } : {}),
    date: it.date, ago: Math.max(0, it.y < 0 ? gy - it.y - 1 : gy - it.y), sourceCalendar: it.y < MODERN_FROM,
    href: it.href, hrefLabel: own ? `داستان کامل: ${entry?.page ?? it.about ?? ''}`.trim() : 'در ویکی‌پدیا بخوان', external: it.external,
    sources: it.sources.slice(0, 3),
    ...(it.portrait ? { portrait: it.portrait } : {}),
  }
}

const light = (it: DayItem): LeafItem => ({ id: it.id, kind: it.kind, title: it.title, ...(it.about ? { about: it.about } : {}), year: yearOf(it), href: it.href, external: it.external })

/** The leaf of one day, read in Solar Hijri year `jy` (which sets the Gregorian day it falls on and the «سال پیش»). */
export function buildLeaf(md: MonthDay, jy: number): Leaf {
  const key = keyOf(md)
  const { items, g } = ofTheDay(md, jy)
  const written = WRITTEN_LEAVES.find((w) => w.key === key)
  const first = (written && items.find((it) => it.id === `site:${written.entry}`)) || items[0]
  if (!first) throw new Error(`no leaf for ${key}`)
  return {
    key, m: md.m, d: md.d,
    gregorian: `${fa(g.d)} ${GREGORIAN_MONTHS_FA[g.m - 1]}`,
    lead: lead(first, g.y),
    also: items.filter((it) => it !== first).slice(0, ALSO_CAP).map(light),
    total: items.length,
    ...neighbours(md),
  }
}
