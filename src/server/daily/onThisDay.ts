/* «امروز در تاریخ ایران»: every exact day the site's sourced data already states, indexed by month and day.
 * Nothing here is written by hand: each entry is a dated event, timeline beat or document taken from a dossier,
 * with the date text, title and source list exactly as the dossier has them. Server only (the dossiers are large). */
import { featuredKings } from '../../data/featured'
import type { FeaturedSource } from '../../data/featured/types'
import { timeline as mashTimeline, documents as mashDocs } from '../../data/mashruteh'
import { mashrutehSources } from '../../data/mashruteh/sources'
import { days as mordadDays, mordadSources } from '../../data/mordad28'
import { timeline as jashnTimeline, jashnSources } from '../../data/jashn2500'
import { story as deyStory, deySources } from '../../data/dey1404'
import { isSingleDay, parseDay } from '../../lib/daily/parseDate'
import type { DayEntry, DayEntryKind, OnThisDay } from '../../lib/daily/types'

const SOURCE_LIMIT = 3

function classify(title: string): DayEntryKind {
  if (/زاده شد|زادروز|تولد|به دنیا آمد|(^|\s)زادن(\s|$)/.test(title)) return 'birth'
  if (/مرگ|درگذشت|کشته|ترور|اعدام|قتل|به دار|کشتن|شهادت/.test(title)) return 'death'
  return 'event'
}

type Src = { title: string; url?: string }
const featuredSrc = (list: FeaturedSource[]) => {
  const by = new Map(list.map((s) => [s.id, s]))
  return (ids: readonly string[]): Src[] => ids.map((id) => by.get(id)).filter((s): s is FeaturedSource => !!s)
    .slice(0, SOURCE_LIMIT).map((s) => ({ title: [s.author, s.title].filter(Boolean).join('، '), url: s.url }))
}

interface Raw { id: string; when: string; whenEn?: string; title: string; body?: string; href: string; page: string; sources: Src[]; contextYear?: number }

function collect(): Raw[] {
  const out: Raw[] = []
  for (const king of Object.values(featuredKings)) {
    const src = featuredSrc(king.sources)
    const href = `/king/${king.slug}`
    const events = [...king.events, ...(king.campaign?.events ?? [])]
    for (const e of events) {
      out.push({ id: `${king.slug}:${e.id}`, when: e.when.fa, whenEn: e.when.en, title: e.title.fa, body: e.body.fa, href, page: king.name.fa, sources: src(e.sources) })
    }
    for (const s of king.dossier) {
      for (const [i, t] of (s.timeline ?? []).entries()) {
        out.push({ id: `${king.slug}:${s.id}:${i}`, when: t.when.fa, whenEn: t.when.en, title: t.text.fa, href: `${href}#${s.id}`, page: king.name.fa, sources: src(s.sources) })
      }
    }
  }
  const mash = featuredSrc(mashrutehSources)
  for (const t of mashTimeline) out.push({ id: `mashruteh:${t.id}`, when: t.when.fa, whenEn: t.when.en, title: t.title.fa, body: t.body.fa, href: '/event/mashruteh', page: 'انقلاب مشروطه', sources: mash(t.sources) })
  for (const d of mashDocs) out.push({ id: `mashruteh:${d.id}`, when: d.date.fa, whenEn: d.date.en, title: d.title.fa, body: d.body.fa, href: '/event/mashruteh', page: 'انقلاب مشروطه', sources: mash(d.sources) })
  const mordad = featuredSrc(mordadSources)
  for (const day of mordadDays) for (const [i, mo] of day.moments.entries()) {
    const own = parseDay(mo.time.en)
    out.push({ id: `28-mordad:${day.id}:${i}`, when: own ? mo.time.fa : `${day.date.fa} · ${mo.time.fa}`, whenEn: own ? mo.time.en : day.date.en, contextYear: 1953, title: mo.title.fa, body: mo.body.fa, href: '/event/28-mordad', page: '۲۸ مرداد ۱۳۳۲', sources: mordad(mo.sources) })
  }
  const jashn = featuredSrc(jashnSources)
  for (const t of jashnTimeline) out.push({ id: `jashn-2500:${t.id}`, when: t.when.fa, whenEn: t.when.en, title: t.title.fa, body: t.body.fa, href: '/event/jashn-2500', page: 'جشن‌های ۲۵۰۰ ساله', sources: jashn(t.sources), contextYear: 1971 })
  const dey = new Map(deySources.map((s) => [s.id, s]))
  for (const s of deyStory) {
    out.push({ id: `dey-1404:${s.id}`, when: s.date, title: s.title, body: s.text, href: '/event/dey-1404', page: 'جاویدنامان دی ۱۴۰۴', sources: s.sources.map((id) => dey.get(id)).filter((x) => !!x).slice(0, SOURCE_LIMIT).map((x) => ({ title: x!.title, url: x!.url })) })
  }
  return out
}

const clip = (s: string | undefined, n = 220) => {
  if (!s) return undefined
  const t = s.replace(/\s+/g, ' ').trim()
  return t.length <= n ? t : `${t.slice(0, t.lastIndexOf(' ', n))}…`
}

let cache: DayEntry[] | null = null
/** Every exact-day entry the data holds, deduplicated by page + day + title. */
export function allDayEntries(): DayEntry[] {
  if (cache) return cache
  const seen = new Set<string>()
  const list: DayEntry[] = []
  const ids = new Map<string, number>()
  for (const r of collect()) {
    if (!r.sources.length) continue
    const day = (r.whenEn && parseDay(r.whenEn)) || parseDay(r.when)
    if (!day) continue
    const y = day.y ?? r.contextYear ?? null
    if (y === null) continue
    const key = `${r.href.split('#')[0]}|${y}-${day.m}-${day.d}|${r.title}`
    if (seen.has(key)) continue
    seen.add(key)
    const n = ids.get(r.id) ?? 0
    ids.set(r.id, n + 1)
    const exactDay = isSingleDay(r.when) && (!r.whenEn || isSingleDay(r.whenEn))
    list.push({ id: n ? `${r.id}~${n}` : r.id, y, m: day.m, d: day.d, exactDay, when: r.when, title: r.title, body: clip(r.body), kind: classify(r.title), href: r.href, page: r.page, sources: r.sources })
  }
  cache = list.sort((a, b) => a.m - b.m || a.d - b.d || a.y - b.y)
  return cache
}

let exactCache: DayEntry[] | null = null
/** The entries whose source gives one exact day: the ones a day list («امروز در تاریخ», birthdays, anniversaries) may
 * show on that day. The others stay in `allDayEntries` for what only needs the year. */
export const exactDayEntries = (): DayEntry[] => (exactCache ??= allDayEntries().filter((e) => e.exactDay))

const dayOfYear = (m: number, d: number) => Math.floor((Date.UTC(2001, m - 1, d) - Date.UTC(2001, 0, 1)) / 86_400_000)

/** Entries on this month and day; if none, the nearest within a week (either side); if still none, this month. */
export function onThisDay(m: number, d: number, list: DayEntry[] = exactDayEntries()): OnThisDay {
  const exact = list.filter((e) => e.m === m && e.d === d)
  if (exact.length) return { match: 'exact', entries: exact }
  const t = dayOfYear(m, d)
  const dist = (e: DayEntry) => { const x = Math.abs(dayOfYear(e.m, e.d) - t); return Math.min(x, 365 - x) }
  const near = list.filter((e) => dist(e) <= 7).sort((a, b) => dist(a) - dist(b) || a.y - b.y)
  if (near.length) {
    const best = dist(near[0])
    return { match: 'near', entries: near.filter((e) => dist(e) === best || near.indexOf(e) < 4).slice(0, 6) }
  }
  const month = list.filter((e) => e.m === m)
  if (month.length) return { match: 'month', entries: month.slice(0, 6) }
  return { match: 'none', entries: [] }
}
