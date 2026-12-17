/* «مخاطبان»: who the visitors are, as far as the site can honestly tell, and the steps they take inside a feature.
 *
 * One row of facts per visit, written with its first page:
 *  - the address the request came from (kept whole: the admin asked to see it), and the country, region, city and
 *    zone the edge network (Cloudflare) attaches to that address. Without those headers the place stays empty;
 *  - the system and the browser by family and version, read from the User-Agent line (the line itself is not kept);
 *  - the device's own clock zone, language and screen size, as the browser says them;
 *  - how the visit reached us (`net`): a guess from the address's country against the device's clock. A visitor whose
 *    address is abroad while the clock is on Tehran time is most likely in Iran behind a VPN. It is a likelihood,
 *    never a fact, and every screen that shows it says so;
 *  - the campaign tags of the first address (utm_source, utm_medium, utm_campaign), or the host the visit came from.
 *
 * The same opt-outs as the journey log apply (the edge and the browser drop the call before it gets here). */
import { AppError } from '../comments/errors'
import { cleanLine } from '../comments/sanitize'
import type { FactsFilter, FeatureEvent, VisitFacts } from '../comments/storage/types'
import type { SessionUser } from '../comments/service'
import type { AccountContext } from '../accounts/context'
import { parseUserAgent } from '../../lib/userAgent'
import {
  FEATURE_RE, guessNet, NETS, STEP_RE,
  type AdminAudience, type AdminFeatures, type AudienceFilter, type EventWire, type FeatureEvents, type FeatureRow, type Net, type Slice, type VisitFactsWire,
} from '../../lib/audience'

const DAY = 86_400_000
/** what the edge knows about the request, beyond the journey ping itself */
export interface Origin {
  ip: string
  userAgent?: string
  /** from the edge network's headers; every field may be missing */
  geo?: { country?: string; region?: string; city?: string; zone?: string }
}

const word = (v: unknown, max: number, re: RegExp) => (typeof v === 'string' && v.length <= max && re.test(v) ? v : null)
const ZONE = /^[A-Za-z][A-Za-z0-9_+-]*(?:\/[A-Za-z0-9_+-]+){0,2}$/
const TAG = /^[\p{L}\p{N}][\p{L}\p{N} ._~+-]{0,59}$/u

/** an IPv4 or IPv6 address as text, or null */
export function cleanIp(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  const ip = raw.trim().replace(/^\[|\]$/g, '').replace(/^::ffff:(?=\d+\.\d+\.\d+\.\d+$)/i, '')
  if (/^(?:\d{1,3}\.){3}\d{1,3}$/.test(ip)) return ip.split('.').every((p) => Number(p) <= 255) ? ip : null
  return ip.length <= 45 && ip.includes(':') && /^[0-9a-f:.]+$/i.test(ip) ? ip.toLowerCase() : null
}
/** a place name from a header: some proxies hand UTF-8 over as Latin-1, so «Tehrān» arrives as mojibake */
export function placeName(raw: unknown): string | null {
  if (typeof raw !== 'string' || !raw.trim()) return null
  let s = raw
  if (/[Â-ô][\u0080-¿]/.test(s)) { const fixed = Buffer.from(s, 'latin1').toString('utf8'); if (!fixed.includes('�')) s = fixed }
  try { if (/%[0-9A-Fa-f]{2}/.test(s)) s = decodeURIComponent(s) } catch { /* keep as is */ }
  return cleanLine(s, 80) || null
}

export const factsWire = (f: VisitFacts): VisitFactsWire => ({
  ip: f.ip, country: f.country, region: f.region, city: f.city, os: f.os, osVersion: f.osVersion, browser: f.browser, browserVersion: f.browserVersion,
  zone: f.zone, lang: f.lang, screen: f.screen, net: (NETS as readonly string[]).includes(f.net) ? (f.net as Net) : 'unknown', source: f.source, medium: f.medium, campaign: f.campaign,
})

/** the admin's filter, cleaned: only known keys, short plain values */
export function cleanFilter(raw: unknown): { wire: AudienceFilter; repo: FactsFilter } {
  const i = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const wire: AudienceFilter = {}
  const take = (k: Exclude<keyof AudienceFilter, 'who'>) => { const v = i[k]; if (typeof v === 'string' && v.trim() && v.length <= 80) wire[k] = v.trim() }
  for (const k of ['country', 'city', 'device', 'os', 'browser', 'net', 'lang', 'source', 'campaign'] as const) take(k)
  const ip = cleanIp(i.ip)
  if (ip) wire.ip = ip
  if (i.who === 'readers' || i.who === 'guests') wire.who = i.who
  const { who, ...rest } = wire
  return { wire, repo: { ...rest, signedIn: who === 'readers' ? true : who === 'guests' ? false : undefined } }
}

/** `{ id: 3, score: 12 }` as «id=3 score=12»: ids, counts and scores only, never a sentence */
export function flatProps(raw: unknown): string | null {
  if (typeof raw === 'string') return cleanLine(raw, 160) || null
  if (!raw || typeof raw !== 'object') return null
  const out: string[] = []
  for (const [k, v] of Object.entries(raw as Record<string, unknown>).slice(0, 8)) {
    if (!/^[A-Za-z][A-Za-z0-9_-]{0,23}$/.test(k)) continue
    const val = typeof v === 'number' && Number.isFinite(v) ? String(Math.round(v * 100) / 100) : typeof v === 'boolean' ? (v ? '1' : '0') : typeof v === 'string' ? cleanLine(v, 40).replace(/\s+/g, '_') : ''
    if (val) out.push(`${k}=${val}`)
  }
  return out.join(' ').slice(0, 160) || null
}

export function audienceService(ctx: Pick<AccountContext, 'db' | 'now'>, rules: { tehranDay: (ms: number) => string; visitRe: RegExp; path: (raw: unknown) => string | null }) {
  const { db, now } = ctx
  const aud = db.audience
  const needAdmin = (u: SessionUser | null): SessionUser => { if (!u) throw new AppError('unauthorized'); if (!u.isAdmin) throw new AppError('forbidden'); return u }
  const daysOf = (v: unknown) => ([1, 7, 30, 90, 365] as const).find((d) => d === v) ?? 30
  const slices = (list: { value: string; visits: number; people: number }[], all: number): Slice[] => list.map((x) => ({ ...x, share: all > 0 ? Math.round((x.visits / all) * 100) : 0 }))

  async function eventRows(list: FeatureEvent[]): Promise<EventWire[]> {
    const people = new Map((await db.users.findByIds([...new Set(list.flatMap((e) => (e.userId != null ? [e.userId] : [])))])).map((u) => [u.id, u]))
    const facts = await aud.facts(list.flatMap((e) => (e.visitId ? [e.visitId] : [])))
    return list.map((e) => {
      const u = e.userId != null ? people.get(e.userId) : undefined
      const f = e.visitId ? facts.get(e.visitId) : undefined
      return {
        id: e.id, feature: e.feature, step: e.step, detail: e.detail, path: e.path, at: e.at, visit: e.visitId,
        reader: u ? { id: u.id, name: u.displayName || u.username || 'خواننده', username: u.username } : null, facts: f ? factsWire(f) : null,
      }
    })
  }

  return {
    /** The facts of a visit, from its ping and from the request. Called with every page; only the first one writes. */
    async noteVisit(user: SessionUser | null, visitId: string, ping: Record<string, unknown>, device: string, refHost: string | null, origin: Origin): Promise<void> {
      const t = now()
      const ua = parseUserAgent(origin.userAgent, ping.tc === true)
      if (ua.bot) return
      const country = word(origin.geo?.country?.toUpperCase(), 2, /^[A-Z][A-Z0-9]$/)
      const ipZone = word(origin.geo?.zone, 64, ZONE)
      const zone = word(ping.z, 64, ZONE)
      const utm = ping.u && typeof ping.u === 'object' ? (ping.u as Record<string, unknown>) : {}
      const tag = (v: unknown) => (typeof v === 'string' ? word(v.trim().toLowerCase(), 60, TAG) : null)
      await aud.saveVisit({
        visitId, userId: user?.id ?? null, startedAt: t, day: rules.tehranDay(t), ip: cleanIp(origin.ip), country: country === 'XX' ? null : country,
        region: placeName(origin.geo?.region), city: placeName(origin.geo?.city), ipZone,
        device: ua.device === 'tablet' ? 'tablet' : device, os: ua.os ?? '', osVersion: ua.osVersion ?? '', browser: ua.browser ?? '', browserVersion: ua.browserVersion ?? '',
        zone, lang: word(typeof ping.l === 'string' ? ping.l.toLowerCase() : null, 12, /^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/), screen: word(ping.s, 11, /^\d{2,5}x\d{2,5}$/),
        net: guessNet({ country, ipZone, zone }, t), source: tag(utm.s) ?? refHost, medium: tag(utm.m), campaign: tag(utm.c),
      })
    },

    /** A step inside a feature («yalda-card», «share»). Never fails the page: a bad ping is dropped. */
    async noteStep(user: SessionUser | null, input: unknown): Promise<{ kept: boolean }> {
      const i = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>
      const feature = word(i.f, 40, FEATURE_RE), step = word(i.s, 40, STEP_RE)
      if (!feature || !step) return { kept: false }
      const t = now()
      await aud.addEvent({
        visitId: word(i.v, 32, rules.visitRe), userId: user?.id ?? null, feature, step, detail: flatProps(i.d), path: rules.path(i.p), at: t, day: rules.tehranDay(t),
      })
      return { kept: true }
    },

    facts: (ids: string[]) => aud.facts(ids),
    eventRows,

    async adminAudience(user: SessionUser | null, input: unknown): Promise<AdminAudience> {
      needAdmin(user)
      const i = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>
      const days = daysOf(i.days)
      const { wire, repo } = cleanFilter(i.filter)
      const q = { since: now() - days * DAY, filter: repo }
      const top = (field: Parameters<typeof aud.breakdown>[0], limit: number) => aud.breakdown(field, { ...q, limit })
      const [totals, net, countries, cities, devices, os, browsers, langs, sources, campaigns] = await Promise.all([
        aud.totals(q), top('net', 5), top('country', 15), top('city', 25), top('device', 5), top('os', 10), top('browser', 12), top('lang', 8), top('source', 12), top('campaign', 12),
      ])
      const all = totals.visits
      return {
        days, filter: wire, totals, hasCities: totals.cities > 0 || !!wire.city,
        net: slices(net, all), countries: slices(countries, all), cities: slices(cities, all), devices: slices(devices, all), os: slices(os, all),
        browsers: slices(browsers, all), langs: slices(langs, all), sources: slices(sources, all), campaigns: slices(campaigns, all),
      }
    },

    /** the visits that match a filter, newest first */
    async audienceVisitIds(input: unknown, limit: number): Promise<{ ids: string[]; next: number | null }> {
      const i = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>
      const before = Number(i.before)
      const days = i.days == null ? null : daysOf(i.days)
      const list = await aud.visitIds({
        since: days ? now() - days * DAY : undefined, before: Number.isFinite(before) && before > 0 ? before : undefined, filter: cleanFilter(i.filter).repo, limit,
      })
      return { ids: list.map((x) => x.visitId), next: list.length === limit ? list[list.length - 1].startedAt : null }
    },

    async adminFeatures(user: SessionUser | null, input: unknown): Promise<AdminFeatures> {
      needAdmin(user)
      const days = daysOf((input as { days?: unknown } | null)?.days)
      const counts = await aud.stepCounts({ since: now() - days * DAY })
      const by = new Map<string, FeatureRow>()
      for (const c of counts) {
        const f = by.get(c.feature) ?? { feature: c.feature, events: 0, visits: 0, people: 0, lastAt: 0, steps: [] }
        f.steps.push({ step: c.step, events: c.events, visits: c.visits, people: c.people, lastAt: c.lastAt })
        // a feature's reach is its widest step (most often the first one): steps overlap, so they are not added up
        f.events += c.events; f.visits = Math.max(f.visits, c.visits); f.people = Math.max(f.people, c.people); f.lastAt = Math.max(f.lastAt, c.lastAt)
        by.set(c.feature, f)
      }
      return { days, features: [...by.values()].sort((a, b) => b.events - a.events || (a.feature < b.feature ? -1 : 1)) }
    },

    async adminFeatureEvents(user: SessionUser | null, input: unknown): Promise<FeatureEvents> {
      needAdmin(user)
      const i = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>
      const before = Number(i.before)
      const limit = 40
      const list = await aud.events({ feature: word(i.feature, 40, FEATURE_RE) ?? undefined, before: Number.isInteger(before) && before > 0 ? before : undefined, limit })
      return { items: await eventRows(list), next: list.length === limit ? list[list.length - 1].id : null }
    },
  }
}
