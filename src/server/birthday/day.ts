/* What the site's sourced data holds for one birthday: the dated entries of «امروز در تاریخ», the notables and events
 * of that day (Wikidata), the festivals of that day, the next festival, the month's name-day feast and the meaning of
 * its name, and, with a year, who reigned then. Nothing here is new text: every line is read from a data module with its sources. Server only. */
import { dynasties } from '../../data/dynasties'
import { dynastySources, sources as allSources } from '../../data/sources'
import { CATALOG } from '../../data/festivals/catalog'
import { festivals as festivalRepo } from '../../data/festivals/repository'
import { SOURCES as FESTIVAL_SOURCES } from '../../data/festivals/sources'
import { MONTHS, GREGORIAN_MONTHS, startIn, type JalaliDate } from '../../data/festivals/calendar'
import { upcoming } from '../../data/festivals/upcoming'
import type { FestivalSummary } from '../../data/festivals/types'
import { onThisDay } from '../daily/onThisDay'
import { birthdayNotables } from './notables'
import { daysIn, fromKey, keyOf, type ResolvedBirthday } from '../../lib/birthday/date'
import type { BirthdayDay, BirthdayFestival, BirthYear, Cited } from '../../lib/birthday/types'
import { fa } from '../../lib/format'

/** The rulers of this dynasty are not listed as "who reigned the year you were born"; see docs/birthday.md. */
export const NO_REIGN_CARD = new Set(['islamic-republic'])

const lite = (f: FestivalSummary): BirthdayFestival => ({ slug: f.slug, name: f.name, tagline: f.tagline, dateLabel: f.dateLabel, accent: f.accent, icon: f.icon })
const listed = () => CATALOG.filter((f) => festivalRepo.has(f.slug))

/** Festivals that start on this Solar Hijri day in year `y` (the moving ones, like Chaharshanbe Suri, by that year). */
export function festivalsOn(j: { m: number; d: number }, y: number): FestivalSummary[] {
  return listed().filter((f) => { const s = startIn(f.date, y); return !!s && s.m === j.m && s.d === j.d })
}

/** The first festival strictly after the birthday. */
export function festivalAfter(j: JalaliDate): { festival: FestivalSummary; days: number } | null {
  const next = upcoming(listed(), j).find((o) => o.days > 0)
  return next ? { festival: next.festival, days: next.days } : null
}

/** Each month's own feast, the day whose name is the month's name (Mehregan for Mehr), in the order of the year. */
export const MONTH_FEASTS = ['farvardgan', 'ordibeheshtgan', 'khordadgan', 'tirgan', 'amordadgan', 'shahrivargan', 'mehregan', 'abangan', 'azargan', 'deygan', 'bahmangan', 'sepandarmazgan'] as const

export function monthFeast(m: number): FestivalSummary | null {
  return listed().find((f) => f.slug === MONTH_FEASTS[m - 1]) ?? null
}

const festivalCite = (id: string, at: string): Cited | null => {
  const s = FESTIVAL_SOURCES.find((x) => x.id === id)
  return s ? { title: [s.author, s.title].filter(Boolean).join('، '), url: s.url, at } : null
}

export function birthYear(gy: number, jy: number): BirthYear {
  const rulers = dynasties.filter((d) => !NO_REIGN_CARD.has(d.slug)).flatMap((d) => d.rulers
    .filter((r) => r.start <= gy && (r.end ?? Number.POSITIVE_INFINITY) >= gy)
    .map((r) => ({ id: r.id, name: r.name, start: r.start, end: r.end, dynastySlug: d.slug, dynastyName: d.name, accent: d.accent })))
  const events = dynasties.flatMap((d) => d.events.filter((e) => e.year === gy)
    .map((e) => ({ id: e.id, year: e.year, title: e.title, dynastySlug: d.slug, dynastyName: d.name })))
  const slugs = [...new Set([...rulers.map((r) => r.dynastySlug), ...events.map((e) => e.dynastySlug)])]
  const ids = [...new Set(slugs.flatMap((s) => (dynastySources[s] ?? []).slice(0, 2)))]
  const sources = ids.map((id) => allSources.find((s) => s.id === id)).filter((s) => !!s)
    .map((s) => ({ title: [s!.author, s!.title].filter(Boolean).join('، '), url: s!.url }))
  return { jalali: jy, gregorian: gy, rulers, events, sources }
}

/** Everything for one resolved birthday. `today` sets the year a birthday without one is read in. */
export async function birthdayDay(b: ResolvedBirthday, today: JalaliDate): Promise<BirthdayDay> {
  const y = b.jalali.y ?? today.y
  const j: JalaliDate = { y, m: b.jalali.m, d: b.jalali.d }
  const feast = monthFeast(j.m)
  let month: BirthdayDay['month'] = null
  if (feast) {
    const page = await festivalRepo.get(feast.slug)
    if (page) {
      month = {
        m: j.m, name: MONTHS[j.m - 1], feast: lite(feast), meaning: page.name_meaning.text,
        sources: page.name_meaning.cites.map((c) => festivalCite(c.id, c.at)).filter((c): c is Cited => !!c),
      }
    }
  }
  const after = festivalAfter(j)
  return {
    birthday: b,
    labels: { jalali: `${fa(j.d)} ${MONTHS[j.m - 1]}`, gregorian: `${fa(b.gregorian.d)} ${GREGORIAN_MONTHS[b.gregorian.m - 1]}` },
    history: onThisDay(b.gregorian.m, b.gregorian.d),
    festivals: festivalsOn(j, y).map(lite),
    nextFestival: after ? { festival: lite(after.festival), days: after.days } : null,
    month,
    year: b.jalali.y != null && b.gregorian.y != null ? birthYear(b.gregorian.y, b.jalali.y) : null,
    notables: birthdayNotables(b.gregorian.m, b.gregorian.d),
  }
}

/** The days with something of their own (a dated entry on that day, or a festival): the ones in the sitemap.
 * The other days are still pages, but they show the nearest days, so they stay out of search (noindex). */
export function indexableBirthdayKeys(today: JalaliDate): string[] {
  const out: string[] = []
  for (let m = 1; m <= 12; m++) for (let d = 1; d <= daysIn('jalali', m); d++) {
    const b = fromKey(keyOf({ m, d }), today)!
    if (onThisDay(b.gregorian.m, b.gregorian.d).match === 'exact' || festivalsOn({ m, d }, today.y).length) out.push(b.key)
  }
  return out
}
