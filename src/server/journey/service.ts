/* «مسیر خواننده»: the site's own, first-party log of the pages a visit opened, how long each stayed in front of the
 * reader, where the visit began, where it went next and where it ended. Pure of HTTP (server/journeyApi.ts is the edge).
 *
 * What is kept, and what is not:
 *  - a visit is a random id the browser makes for itself and keeps for one browser session; the page rows carry no
 *    address and no cookie. The facts of the visit as a whole (address, place, machine) are kept once, beside it:
 *    see ./audience.ts;
 *  - the path only, never the query or the hash (a search term or a token never lands here); the admin pages, the
 *    account pages and the reader's own panel are not logged at all;
 *  - a signed-in reader's rows carry the account, go with the account when it is deleted, can be wiped by the reader,
 *    and are not written at all once the reader turns «مسیر من» off;
 *  - the edge skips every browser that sends Do Not Track or Global Privacy Control.
 *
 * What it is for: the reader sees their own road (and gets a next step from it); the admin sees which pages hold
 * readers and which lose them, and one reader's road when a bug or a question needs it. */
import { realEmail } from '../../lib/accountEmail'
import { AppError } from '../comments/errors'
import { cleanLine } from '../comments/sanitize'
import type { PageStat, PageView, ReaderPage, VisitSummary } from '../comments/storage/types'
import type { SessionUser, RequestFacts } from '../comments/service'
import type { AccountContext } from '../accounts/context'
import { allFigures, LANDMARKS, titleForPath } from '../accounts/catalog'
import { standingFor } from '../accounts/standing'
import { ADMIN_TIMEZONE, startOfDayInZone } from '../accounts/adminUsers'
import { dynasties } from '../../data/dynasties'
import { NOT_A_PLACE } from '../../lib/journeyTypes'
import { audienceService, factsWire, type Origin } from './audience'
import type {
  AdminOverview, AdminPage, AdminPages, AdminReader, AdminVisit, AdminVisits, CountRow, Coverage, JourneyPage, MyJourney, NextStep, PageRow, PageTally, StepWire, VisitRow,
} from '../../lib/journeyTypes'
import { needPermission } from '../accounts/staff'

const MIN = 60_000
const DAY = 86_400_000
/** Tehran has kept UTC+3:30 all year since 1401 (2022) */
const TEHRAN_MS = 12_600_000

export const JOURNEY = {
  /** the most pages one visit may log */
  maxSeq: 400,
  /** the longest one page can count as read in one go */
  maxMs: 30 * MIN,
  /** page opens per address per hour, kept in this process (a flood guard, not a quota) */
  perIpHour: 1200,
  /** raw rows of signed-in readers older than this are summed per day and forgotten (LOG_KEEP_MEMBER_DAYS) */
  keep: 400 * DAY,
  /** the same for guests, who are most of the log (LOG_KEEP_GUEST_DAYS) */
  keepGuest: 90 * DAY,
  /** a page is the end of its visit only once the visit has been quiet this long */
  settle: 30 * MIN,
  titleMax: 120,
  page: 40,
  heatDays: 119,
  visitRe: /^[A-Za-z0-9_-]{16,32}$/,
  devices: ['mobile', 'tablet', 'desktop'] as readonly string[],
} as const

/** the Tehran day of a time, YYYY-MM-DD */
export const tehranDay = (ms: number) => new Date(ms + TEHRAN_MS).toISOString().slice(0, 10)

/** How long raw log rows stay, in days. The owner can tighten or widen both without a release; a guest's rows never
 * stay longer than a member's, and neither window goes under a week (the reports of the last week read raw rows). */
export function logKeepDays(env: Record<string, string | undefined> = process.env): { guest: number; member: number } {
  const days = (v: string | undefined, fallback: number) => { const n = Number(v); return v != null && v.trim() !== '' && Number.isInteger(n) && n >= 7 && n <= 3650 ? n : fallback }
  const member = days(env.LOG_KEEP_MEMBER_DAYS, JOURNEY.keep / DAY)
  return { guest: Math.min(days(env.LOG_KEEP_GUEST_DAYS, JOURNEY.keepGuest / DAY), member), member }
}
/** The two cut-off times, each at the start of a Tehran day: a day leaves the raw log whole, so its daily sum is
 * written once. */
export function logWindow(now: number, env: Record<string, string | undefined> = process.env): { guestBefore: number; memberBefore: number } {
  const startOfDay = (ms: number) => Math.floor((ms + TEHRAN_MS) / DAY) * DAY - TEHRAN_MS
  const keep = logKeepDays(env)
  return { guestBefore: startOfDay(now - keep.guest * DAY), memberBefore: startOfDay(now - keep.member * DAY) }
}

/** A path worth logging, or null: one of the site's own paths, never the admin or the account pages. */
export function journeyPath(raw: unknown): string | null {
  if (typeof raw !== 'string' || raw.length > 400 || !raw.startsWith('/')) return null
  let p = raw.split(/[?#]/)[0]
  try { p = decodeURI(p) } catch { return null }
  p = p.normalize('NFC')
  if (p.length > 1) p = p.replace(/\/+$/, '')
  if (p.length > 200 || !/^\/(?:[\p{L}\p{N}][\p{L}\p{N}\p{M}._~‌-]*(?:\/[\p{L}\p{N}$][\p{L}\p{N}\p{M}._~‌-]*)*)?$/u.test(p)) return null
  if (/^\/(?:admin|account|me)(?:\/|$)/.test(p) || p.startsWith('/_')) return null
  return p
}

const hostOf = (raw: unknown): string | null => {
  if (typeof raw !== 'string' || raw.length > 120) return null
  const h = raw.trim().toLowerCase().replace(/^www\./, '')
  return /^[a-z0-9](?:[a-z0-9.-]{0,98}[a-z0-9])?$/.test(h) && h.includes('.') ? h : null
}
const whole = (v: unknown, max: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(0, Math.round(v))) : 0)
const pct = (part: number, all: number) => (all > 0 ? Math.round((part / all) * 100) : 0)

/** days in a row with a visit, ending on `today` or the day before */
export function streakOf(days: string[], today: string): number {
  const have = new Set(days)
  const back = (d: string, n: number) => new Date(Date.parse(`${d}T00:00:00Z`) - n * DAY).toISOString().slice(0, 10)
  let start = have.has(today) ? 0 : have.has(back(today, 1)) ? 1 : -1
  if (start < 0) return 0
  let n = 0
  while (have.has(back(today, start))) { n++; start++ }
  return n
}

/** the pages a reader's road is measured against: every dynasty, the rulers with a full dossier, the landmark pages */
const SHELVES: { id: string; label: string; pages: { path: string; title: string }[] }[] = [
  { id: 'dynasties', label: 'دودمان‌ها', pages: dynasties.map((d) => ({ path: `/dynasty/${d.slug}`, title: d.name })) },
  { id: 'figures', label: 'فرمانروایان با پروندهٔ کامل', pages: allFigures().filter((f) => f.featured).map((f) => ({ path: f.path, title: f.name })) },
  { id: 'landmarks', label: 'صفحه‌های شاخص', pages: LANDMARKS.map((l) => ({ path: l.path, title: l.title })) },
]
const NOT_A_STEP = NOT_A_PLACE

export function journeyService(ctx: Pick<AccountContext, 'db' | 'now' | 'ipKey' | 'config'>) {
  const { db, now, ipKey, config } = ctx
  const log = db.journey
  const flood = new Map<string, { at: number; n: number }>()
  const tooMany = (ip: string) => {
    const t = now(), key = ipKey(ip)
    const hit = flood.get(key)
    if (!hit || t - hit.at > 60 * MIN || t < hit.at) { if (flood.size > 20_000) flood.clear(); flood.set(key, { at: t, n: 1 }); return false }
    hit.n++
    return hit.n > JOURNEY.perIpHour
  }
  const audience = audienceService(ctx, { tehranDay, visitRe: JOURNEY.visitRe, path: journeyPath })
  const needUser = (u: SessionUser | null): SessionUser => { if (!u) throw new AppError('unauthorized'); return u }
  const needAdmin = (u: SessionUser | null): SessionUser => needPermission(u, 'analytics.view')
  const span = (days: number) => ({ since: now() - days * DAY, settled: now() - JOURNEY.settle })
  const daysOf = (v: unknown) => ([1, 7, 30, 90, 365] as const).find((d) => d === v) ?? 30

  async function titler(paths: (string | null | undefined)[]) {
    const known = await log.titles(paths.filter((p): p is string => !!p))
    return (p: string) => known.get(p) ?? (p === '/' ? 'خانه' : titleForPath(p))
  }
  const row = (s: PageStat, title: (p: string) => string): PageRow => ({ ...s, title: title(s.path), exitRate: pct(s.exits, s.views) })
  const tally = (p: ReaderPage, title: (p: string) => string): PageTally => ({ path: p.path, title: title(p.path), views: p.views, ms: p.ms, days: p.days, lastAt: p.lastAt, scroll: p.scroll })
  const step = (v: PageView, title: (p: string) => string): StepWire => ({
    id: v.id, path: v.path, title: title(v.path), at: v.startedAt, ms: v.ms, scroll: v.scroll, visit: v.visitId, first: v.prevPath == null, last: v.nextPath == null,
  })
  async function visitRows(list: VisitSummary[]): Promise<VisitRow[]> {
    const title = await titler(list.flatMap((v) => [v.entry, v.exit]))
    const people = new Map((await db.users.findByIds([...new Set(list.flatMap((v) => (v.userId != null ? [v.userId] : [])))])).map((u) => [u.id, u]))
    const facts = await audience.facts(list.map((v) => v.visitId))
    return list.map((v) => {
      const u = v.userId != null ? people.get(v.userId) : undefined
      const f = facts.get(v.visitId)
      return {
        id: v.visitId, startedAt: v.startedAt, lastAt: v.lastAt, pages: v.pages, ms: v.ms, entry: v.entry, entryTitle: title(v.entry), exit: v.exit, exitTitle: title(v.exit),
        device: v.device, refHost: v.refHost, reader: u ? { id: u.id, name: u.displayName || u.username || 'خواننده', username: u.username } : null, facts: f ? factsWire(f) : null,
      }
    })
  }
  const shares = (list: { label: string; path: string | null; count: number }[]): CountRow[] => {
    const all = list.reduce((a, x) => a + x.count, 0)
    return list.map((x) => ({ ...x, share: pct(x.count, all) }))
  }

  async function summary(userId: number, on: boolean): Promise<MyJourney> {
    const t = now()
    const [totals, days, top, recent, standing] = await Promise.all([
      log.readerTotals(userId), log.readerDays(userId, t - JOURNEY.heatDays * DAY), log.readerPages(userId, { sort: 'views', limit: 24 }),
      log.readerPages(userId, { sort: 'recent', limit: 6 }), standingFor(db, userId),
    ])
    // where readers who stood where this reader last stood went next, and this reader has not been
    const from = recent.filter((p) => !NOT_A_STEP.test(p.path)).slice(0, 3)
    const seen = new Set(from.length ? await log.readerPaths(userId, 5000) : [])
    const found = new Map<string, { count: number; from: string }>()
    for (const p of from) {
      for (const nb of await log.neighbors(p.path, { since: t - 90 * DAY, settled: t, dir: 'next', limit: 8 })) {
        if (!nb.path || seen.has(nb.path) || NOT_A_STEP.test(nb.path) || journeyPath(nb.path) == null) continue
        const had = found.get(nb.path)
        if (!had || had.count < nb.count) found.set(nb.path, { count: nb.count, from: p.path })
      }
    }
    const steps = [...found].sort((a, b) => b[1].count - a[1].count).slice(0, 4)
    const title = await titler([...top.map((p) => p.path), ...steps.flatMap(([p, x]) => [p, x.from])])
    const next: NextStep[] = steps.map(([path, x]) => ({ path, title: title(path), why: `خوانندگان پس از «${title(x.from)}» به اینجا رفته‌اند` }))
    const tallies = top.filter((p) => !NOT_A_STEP.test(p.path)).slice(0, 12).map((p) => tally(p, title))
    return {
      on, totals, days, top: tallies, devoted: tallies.filter((p) => p.days >= 3 && !NOT_A_STEP.test(p.path)).slice(0, 4), next,
      streak: streakOf(days.map((d) => d.day), tehranDay(t)), standing,
    }
  }

  return {
    /** A page opened (and, in the same call, the page before it left). Never fails the page: a bad ping is dropped. */
    async logView(user: SessionUser | null, input: unknown, req: RequestFacts & Partial<Origin>): Promise<{ kept: boolean }> {
      const i = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>
      const visitId = typeof i.v === 'string' && JOURNEY.visitRe.test(i.v) ? i.v : null
      const seq = typeof i.n === 'number' && Number.isInteger(i.n) && i.n >= 0 && i.n < JOURNEY.maxSeq ? i.n : null
      const path = journeyPath(i.p)
      if (!visitId || seq == null) return { kept: false }
      if (user?.journeyOff || tooMany(req.ip)) return { kept: false }
      const prev = seq > 0 ? journeyPath(i.r) : null
      const t = now()
      // the page before: its time and furthest point, and the name it showed (also when this page is not one we log)
      const e = i.e && typeof i.e === 'object' ? (i.e as Record<string, unknown>) : null
      if (e && typeof e.n === 'number' && Number.isInteger(e.n) && e.n >= 0 && e.n < JOURNEY.maxSeq) {
        await log.finish(visitId, e.n, { ms: whole(e.ms, JOURNEY.maxMs), scroll: whole(e.sc, 100) })
        const name = cleanLine(e.t, JOURNEY.titleMax)
        if (name && prev) await log.setTitle(prev, name, t)
      }
      if (!path) return { kept: false }
      const device = JOURNEY.devices.includes(i.d as string) ? (i.d as string) : 'desktop'
      const refHost = seq === 0 ? hostOf(i.h) : null
      const own = hostOf(new URL(config.siteUrl).host)
      await log.record({
        visitId, seq, userId: user?.id ?? null, path, prevPath: prev, refHost: refHost && refHost !== own ? refHost : null, device, startedAt: t, day: tehranDay(t),
      })
      await audience.noteVisit(user, visitId, i, device, refHost && refHost !== own ? refHost : null, { ip: req.ip, userAgent: req.userAgent, geo: req.geo })
      return { kept: true }
    },

    /** The page is still open, or was just left: its time so far and the furthest point seen. */
    async logLeave(user: SessionUser | null, input: unknown, req: RequestFacts): Promise<{ kept: boolean }> {
      const i = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>
      const visitId = typeof i.v === 'string' && JOURNEY.visitRe.test(i.v) ? i.v : null
      const seq = typeof i.n === 'number' && Number.isInteger(i.n) && i.n >= 0 && i.n < JOURNEY.maxSeq ? i.n : null
      if (!visitId || seq == null || user?.journeyOff || tooMany(req.ip)) return { kept: false }
      await log.finish(visitId, seq, { ms: whole(i.ms, JOURNEY.maxMs), scroll: whole(i.sc, 100) })
      const path = journeyPath(i.p)
      const name = cleanLine(i.t, JOURNEY.titleMax)
      if (path && name) await log.setTitle(path, name, now())
      return { kept: true }
    },

    /** A step inside a feature. The same rules as a page: nothing for a reader who turned the log off, nothing in a flood. */
    async logStep(user: SessionUser | null, input: unknown, req: RequestFacts): Promise<{ kept: boolean }> {
      if (user?.journeyOff || tooMany(req.ip)) return { kept: false }
      return audience.noteStep(user, input)
    },

    /* ---------- the reader's own road ---------- */

    async myJourney(user: SessionUser | null): Promise<MyJourney> {
      const u = needUser(user)
      return summary(u.id, !u.journeyOff)
    },
    async myJourneySteps(user: SessionUser | null, input: unknown): Promise<JourneyPage> {
      const u = needUser(user)
      const before = Number((input as { before?: unknown } | null)?.before)
      const views = await log.readerViews(u.id, { before: Number.isInteger(before) && before > 0 ? before : undefined, limit: JOURNEY.page })
      const title = await titler(views.map((v) => v.path))
      return { steps: views.map((v) => step(v, title)), next: views.length === JOURNEY.page ? views[views.length - 1].id : null }
    },
    async clearMyJourney(user: SessionUser | null): Promise<Record<string, never>> {
      const id = needUser(user).id
      await log.clearReader(id)
      await db.audience.clearReader(id)
      return {}
    },

    /* ---------- the admin's reports ---------- */

    async adminOverview(user: SessionUser | null, input: unknown): Promise<AdminOverview> {
      needAdmin(user)
      const days = daysOf((input as { days?: unknown } | null)?.days)
      const t = now()
      const s = span(days)
      const today = startOfDayInZone(t, ADMIN_TIMEZONE)
      const [cur, wider, daily, top, leaving, landing, flows, devices, sources, hours, active, recent, total, todayCount, week, month, comments, contributions, reports] = await Promise.all([
        log.totals(s), log.totals({ since: t - 2 * days * DAY, settled: s.settled }), log.daily({ since: s.since }),
        log.pages({ ...s, sort: 'views', limit: 10, offset: 0 }), log.pages({ ...s, sort: 'exitRate', limit: 8, offset: 0 }), log.pages({ ...s, sort: 'entries', limit: 8, offset: 0 }),
        log.flows({ since: s.since, limit: 10 }), log.breakdown('device', { since: s.since, limit: 5 }), log.breakdown('refHost', { since: s.since, limit: 8 }),
        log.breakdown('hour', { since: s.since, limit: 24 }), log.activeReaders({ since: s.since, limit: 8 }), log.visits({ limit: 8 }),
        db.users.countForAdmin(), db.users.countForAdmin({ createdSince: today }), db.users.countForAdmin({ createdSince: t - 7 * DAY }), db.users.countForAdmin({ createdSince: t - 30 * DAY }),
        db.comments.countByStatus(), db.contributions.list({ status: 'pending', limit: 200 }), db.posts.openReports(100),
      ])
      const title = await titler([...top, ...leaving, ...landing].map((p) => p.path).concat(flows.flatMap((f) => [f.from, f.to])))
      const people = new Map((await db.users.findByIds(active.map((a) => a.userId))).map((u) => [u.id, u]))
      const DEVICE: Record<string, string> = { mobile: 'گوشی', tablet: 'تبلت', desktop: 'رایانه' }
      const perHour = Array.from({ length: 24 }, (_, h) => hours.find((x) => Number(x.value) === h)?.count ?? 0)
      // «before» is the stretch of the same length just before this one: the wider span minus this one
      const before = { views: wider.views - cur.views, visits: Math.max(0, wider.visits - cur.visits), readers: Math.max(0, wider.readers - cur.readers), ms: wider.ms - cur.ms, bounces: Math.max(0, wider.bounces - cur.bounces), pages: wider.pages }
      return {
        days, now: cur, before, daily,
        top: top.map((p) => row(p, title)),
        // a page nobody has left yet has nothing to say here
        leaving: leaving.filter((p) => p.exits > 0).map((p) => row(p, title)),
        landing: landing.filter((p) => p.entries > 0).map((p) => row(p, title)),
        flows: flows.map((f) => ({ ...f, fromTitle: title(f.from), toTitle: title(f.to) })),
        devices: shares(devices.map((d) => ({ label: DEVICE[d.value] ?? d.value, path: null, count: d.count }))),
        sources: shares(sources.map((d) => ({ label: d.value, path: null, count: d.count }))),
        hours: perHour,
        people: { total, today: todayCount, week, month },
        active: active.flatMap((a) => { const u = people.get(a.userId); return u ? [{ id: u.id, name: u.displayName || u.username || 'خواننده', username: u.username, views: a.views, ms: a.ms, lastAt: a.lastAt }] : [] }),
        recent: await visitRows(recent),
        queue: { comments: comments.pending, contributions: contributions.length, reports: reports.length },
        weight: { ...(await db.audience.weight()), keepDays: logKeepDays().member, guestDays: logKeepDays().guest },
      }
    },

    async adminPages(user: SessionUser | null, input: unknown): Promise<AdminPages> {
      needAdmin(user)
      const i = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>
      const days = daysOf(i.days)
      const s = span(days)
      const search = typeof i.search === 'string' ? i.search.trim().slice(0, 80) : ''
      const sort = (['views', 'time', 'exits', 'exitRate', 'entries'] as const).find((x) => x === i.sort) ?? 'views'
      const limit = 30
      const offset = Math.min(5000, Math.max(0, Math.floor(Number(i.offset) || 0)))
      const [items, total] = await Promise.all([
        log.pages({ ...s, search: search || undefined, sort, limit, offset }), log.countPages({ since: s.since, search: search || undefined }),
      ])
      const title = await titler(items.map((p) => p.path))
      return { days, items: items.map((p) => row(p, title)), total, limit, offset }
    },

    async adminPage(user: SessionUser | null, input: unknown): Promise<AdminPage> {
      needAdmin(user)
      const i = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>
      const path = journeyPath(i.path)
      if (!path) throw new AppError('invalid_input')
      const days = daysOf(i.days)
      const s = span(days)
      const [stat, daily, from, to] = await Promise.all([
        log.pageStat(path, s), log.daily({ since: s.since, path }), log.neighbors(path, { ...s, dir: 'prev', limit: 12 }), log.neighbors(path, { ...s, dir: 'next', limit: 12 }),
      ])
      const title = await titler([path, ...from.map((x) => x.path), ...to.map((x) => x.path)])
      const named = (list: typeof from, none: string) => shares(list.map((x) => ({ label: x.path ? title(x.path) : none, path: x.path, count: x.count })))
      return { days, page: stat ? row(stat, title) : null, daily, from: named(from, 'آغاز بازدید از همین صفحه'), to: named(to, 'پایان بازدید در همین صفحه') }
    },

    async adminVisits(user: SessionUser | null, input: unknown): Promise<AdminVisits> {
      needAdmin(user)
      const i = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>
      const before = Number(i.before)
      const limit = 25
      // narrowed by place, machine or address: the facts pick the visits
      if (i.facts === true) {
        const hit = await audience.audienceVisitIds(i, limit)
        return { items: await visitRows(await log.visitsByIds(hit.ids)), next: hit.next }
      }
      const list = await log.visits({
        before: Number.isFinite(before) && before > 0 ? before : undefined, limit,
        signedIn: i.who === 'readers' ? true : i.who === 'guests' ? false : undefined,
      })
      return { items: await visitRows(list), next: list.length === limit ? list[list.length - 1].startedAt : null }
    },

    async adminVisit(user: SessionUser | null, input: unknown): Promise<AdminVisit> {
      needAdmin(user)
      const id = (input as { id?: unknown } | null)?.id
      if (typeof id !== 'string' || !JOURNEY.visitRe.test(id)) throw new AppError('invalid_input')
      const views = await log.visit(id)
      if (!views.length) return { visit: null, steps: [], events: [] }
      const title = await titler(views.map((v) => v.path))
      const [visit] = await visitRows([{
        visitId: id, userId: views.find((v) => v.userId != null)?.userId ?? null, startedAt: views[0].startedAt, lastAt: views[views.length - 1].startedAt, pages: views.length,
        ms: views.reduce((a, v) => a + v.ms, 0), entry: views[0].path, exit: views[views.length - 1].path, device: views[0].device, refHost: views[0].refHost,
      }])
      const events = await audience.eventRows((await db.audience.events({ visitId: id, limit: 200 })).reverse())
      return { visit, steps: views.map((v) => step(v, title)), events }
    },

    /** One reader, for the admin: who they are, what they earned, the pages they opened and the ones they never did. */
    async adminReader(user: SessionUser | null, input: unknown): Promise<AdminReader> {
      needAdmin(user)
      const id = Number((input as { id?: unknown } | null)?.id)
      const u = Number.isInteger(id) && id > 0 ? await db.users.findById(id) : null
      if (!u) throw new AppError('not_found')
      const [mine, follows, posts, comments, favorites, visits, reading, paths] = await Promise.all([
        summary(u.id, !u.journeyOff), db.follows.counts(u.id), db.posts.standing(u.id), db.comments.countByUser(u.id), db.favorites.list(u.id),
        log.visits({ userId: u.id, limit: 12 }), db.reading.list(u.id, 30), log.readerPaths(u.id, 5000),
      ])
      const seen = new Set([...paths, ...reading.map((r) => r.path)])
      const coverage: Coverage[] = SHELVES.map((s) => {
        const missing = s.pages.filter((p) => !seen.has(p.path))
        return { id: s.id, label: s.label, total: s.pages.length, seen: s.pages.length - missing.length, missing: missing.slice(0, 40) }
      })
      return {
        user: {
          id: u.id, email: realEmail(u.email), name: u.displayName || u.username || 'بدون نام', username: u.username, blocked: u.blocked, isAdmin: config.adminEmails.has(u.email),
          createdAt: u.createdAt, lastLoginAt: u.lastLoginAt, verified: u.emailVerifiedAt != null, profilePublic: u.profilePublic, journeyOff: u.journeyOff, bio: u.bio,
        },
        standing: mine.standing,
        social: { followers: follows.followers, following: follows.following, posts: posts.posts, comments, favorites: favorites.length, likesGiven: posts.liked },
        totals: mine.totals, days: mine.days, top: mine.top, coverage, visits: await visitRows(visits),
        reading: reading.map((r) => ({ path: r.path, title: r.title, percent: r.percent, updatedAt: r.updatedAt, done: r.completedAt != null })),
        events: await audience.eventRows(await db.audience.events({ userId: u.id, limit: 40 })),
      }
    },
    async adminReaderSteps(user: SessionUser | null, input: unknown): Promise<JourneyPage> {
      needAdmin(user)
      const i = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>
      const id = Number(i.id), before = Number(i.before)
      if (!Number.isInteger(id) || id <= 0) throw new AppError('invalid_input')
      const views = await log.readerViews(id, { before: Number.isInteger(before) && before > 0 ? before : undefined, limit: JOURNEY.page })
      const title = await titler(views.map((v) => v.path))
      return { steps: views.map((v) => step(v, title)), next: views.length === JOURNEY.page ? views[views.length - 1].id : null }
    },

    adminAudience: audience.adminAudience,
    adminFeatures: audience.adminFeatures,
    adminFeatureEvents: audience.adminFeatureEvents,
  }
}
