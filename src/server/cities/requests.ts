/** «زادگاه من» request log, for the admin page /admin/cities: which cities people open, and which searches find no city.
 * Anonymous by design: the table holds only the time, the kind, the city slug and (for unmatched searches) the typed text.
 * Abuse is limited by a global hourly cap and a per-visitor cap held in memory only (a keyed hash that is never stored). */
import { createHmac, randomBytes } from 'node:crypto'
import type { SessionUser } from '../comments/service'
import type { CityRequest, Storage } from '../comments/storage/types'
import { AppError } from '../comments/errors'
import { isKnownCitySlug } from './generated'
import { normalize } from '../../lib/search'

export const CITY_LOG_LIMITS = { perVisitorHour: 60, globalHour: 3000, top: 50, recent: 50, queryMax: 60 } as const
const HOUR = 3_600_000
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse|curl|wget|python-requests/i

export interface CityReport {
  totals: { views: number; unmatched: number }
  today: { views: number; unmatched: number }
  topCities: { slug: string; name: string; count: number; lastAt: number }[]
  topUnmatched: { query: string; count: number; lastAt: number }[]
  recent: (CityRequest & { name: string | null })[]
}

/** Typed search text as stored: normalized Persian, trimmed, at most queryMax characters; null when nothing is left. */
export function cleanQuery(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  const q = normalize(raw.slice(0, 200)).replace(/[^\p{L}\p{M}\p{N} \u200C-]/gu, '').trim().slice(0, CITY_LOG_LIMITS.queryMax).trim()
  return q.length >= 2 ? q : null
}

const memoryKey = randomBytes(32)
const hits = new Map<string, number[]>()
let globalHits: number[] = []

function allow(visitor: string, now: number): boolean {
  globalHits = globalHits.filter((t) => now - t < HOUR)
  if (globalHits.length >= CITY_LOG_LIMITS.globalHour) return false
  const mine = (hits.get(visitor) ?? []).filter((t) => now - t < HOUR)
  if (mine.length >= CITY_LOG_LIMITS.perVisitorHour) { hits.set(visitor, mine); return false }
  mine.push(now)
  hits.set(visitor, mine)
  globalHits.push(now)
  if (hits.size > 20_000) for (const [k, v] of hits) if (!v.some((t) => now - t < HOUR)) hits.delete(k)
  return true
}

export function cityRequests(db: Storage, opts: { now?: () => number; cityName: (slug: string) => string | null }) {
  const now = opts.now ?? Date.now
  return {
    /** Records one request. Returns false when nothing was stored (bot, over a limit, invalid input). */
    async recordCityRequest(raw: { kind?: unknown; slug?: unknown; query?: unknown }, req: { ip: string; userAgent?: string }): Promise<boolean> {
      const t = now()
      if (BOT.test(req.userAgent ?? '')) return false
      const kind = raw.kind === 'view' || raw.kind === 'unmatched' ? raw.kind : null
      if (!kind) return false
      let slug: string | null = null
      let query: string | null = null
      if (kind === 'view') {
        if (typeof raw.slug !== 'string' || !isKnownCitySlug(raw.slug)) return false
        slug = raw.slug
      } else {
        query = cleanQuery(raw.query)
        if (!query) return false
      }
      const visitor = createHmac('sha256', memoryKey).update(req.ip).digest('hex').slice(0, 16)
      if (!allow(visitor, t)) return false
      await db.cityRequests.add({ createdAt: t, kind, citySlug: slug, query })
      return true
    },

    async cityReport(user: SessionUser | null): Promise<CityReport> {
      if (!user) throw new AppError('unauthorized')
      if (!user.isAdmin) throw new AppError('forbidden')
      const t = now()
      const tehranDayStart = t - ((t + 12_600_000) % 86_400_000)
      const [totals, today, topCities, topUnmatched, recent] = await Promise.all([
        db.cityRequests.totals({}),
        db.cityRequests.totals({ since: tehranDayStart }),
        db.cityRequests.topCities({ limit: CITY_LOG_LIMITS.top }),
        db.cityRequests.topUnmatched({ limit: CITY_LOG_LIMITS.top }),
        db.cityRequests.recent({ limit: CITY_LOG_LIMITS.recent }),
      ])
      return {
        totals, today,
        topCities: topCities.map((c) => ({ ...c, name: opts.cityName(c.slug) ?? c.slug })),
        topUnmatched,
        recent: recent.map((r) => ({ ...r, name: r.citySlug ? opts.cityName(r.citySlug) : null })),
      }
    },
  }
}
