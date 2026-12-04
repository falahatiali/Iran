/** Rules for the Dey 1404 memorial: lighting a candle and suggesting a narrative or source.
 * Pure over an injected repo, clock and secret, so it is tested without HTTP or a database. */
import { createHmac } from 'node:crypto'
import type { MemorialRepo, SuggestionKind } from './types'

export class MemorialError extends Error {
  constructor(public code: 'unknown_person' | 'rate_limited' | 'invalid' | 'too_fast' | 'spam') { super(code) }
}

export const LIMITS = {
  candlesPerHour: 60,
  suggestionsPerHour: 3,
  suggestionsPerDay: 10,
  suggestionsPerDayAll: 300,
  bodyMin: 20,
  bodyMax: 3000,
  /** a form filled faster than this is a bot */
  minFillMs: 3000,
  keepMs: 2 * 24 * 3600_000,
} as const

const HOUR = 3600_000
const DAY = 24 * HOUR

export interface MemorialDeps {
  repo: MemorialRepo
  now: () => number
  /** keys the visitor hashes; rotate it and old hashes mean nothing */
  secret: string
  isPerson: (id: string) => boolean
}

/** Tehran calendar day of `ms`, used to rotate visitor hashes daily. */
const tehranDay = (ms: number) => new Date(ms + 3.5 * HOUR).toISOString().slice(0, 10)

/* Strip control characters (keep newlines and tabs), normalise and trim. */
const isControl = (c: number) => (c < 32 && c !== 9 && c !== 10 && c !== 13) || c === 127 || (c >= 0x202a && c <= 0x202e) || (c >= 0x2066 && c <= 0x2069)
const clean = (s: string) => [...s.normalize('NFC')].filter((ch) => !isControl(ch.codePointAt(0)!)).join('').trim()

export function cleanUrl(raw: string | undefined | null): string | null {
  const s = (raw ?? '').trim()
  if (!s) return null
  if (s.length > 500) throw new MemorialError('invalid')
  let u: URL
  try { u = new URL(s) } catch { throw new MemorialError('invalid') }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') throw new MemorialError('invalid')
  u.username = ''; u.password = ''
  return u.toString()
}

export function createMemorial({ repo, now, secret, isPerson }: MemorialDeps) {
  const visitor = (ip: string, salt: string) => createHmac('sha256', secret).update(`${tehranDay(now())}|${salt}|${ip}`).digest('base64url').slice(0, 22)
  const limited = async (bucket: string, max: number, windowMs: number) => (await repo.rate.count(bucket, now() - windowMs)) >= max

  return {
    async counts(ids: readonly string[]) {
      const valid = [...new Set(ids)].filter(isPerson).slice(0, 200)
      return { counts: await repo.candles.counts(valid), total: await repo.candles.total() }
    },

    /** One candle per person per visitor per day; repeats are not an error, just not counted. */
    async light(personId: string, ip: string) {
      if (!isPerson(personId)) throw new MemorialError('unknown_person')
      const who = visitor(ip, 'c')
      const bucket = `c:${who}`
      if (await limited(bucket, LIMITS.candlesPerHour, HOUR)) throw new MemorialError('rate_limited')
      await repo.rate.hit(bucket, now())
      const added = await repo.candles.light(personId, `${who}:${personId}`, now())
      const count = (await repo.candles.counts([personId]))[personId] ?? 0
      return { count, added }
    },

    /** Stored as pending and never published by code: a person reviews every one. */
    async suggest(input: { kind: string; personId?: string | null; page: string; body: string; sourceUrl?: string | null; website?: string; elapsedMs: number }, ip: string) {
      if (input.website) throw new MemorialError('spam') // honeypot
      if (!(input.elapsedMs >= LIMITS.minFillMs)) throw new MemorialError('too_fast')
      const kind: SuggestionKind = input.kind === 'source' ? 'source' : input.kind === 'narrative' ? 'narrative' : (() => { throw new MemorialError('invalid') })()
      const body = clean(input.body ?? '')
      if (body.length < LIMITS.bodyMin || body.length > LIMITS.bodyMax) throw new MemorialError('invalid')
      const sourceUrl = cleanUrl(input.sourceUrl)
      if (kind === 'source' && !sourceUrl) throw new MemorialError('invalid')
      const personId = input.personId ? (isPerson(input.personId) ? input.personId : (() => { throw new MemorialError('unknown_person') })()) : null
      const page = /^\/event\/dey-1404(\/[a-z-]+)?$/.test(input.page) ? input.page : '/event/dey-1404'
      const who = visitor(ip, 's')
      if (await limited(`s:${who}`, LIMITS.suggestionsPerHour, HOUR)) throw new MemorialError('rate_limited')
      if (await limited(`sd:${who}`, LIMITS.suggestionsPerDay, DAY)) throw new MemorialError('rate_limited')
      if (await limited('s:all', LIMITS.suggestionsPerDayAll, DAY)) throw new MemorialError('rate_limited')
      const at = now()
      await Promise.all([repo.rate.hit(`s:${who}`, at), repo.rate.hit(`sd:${who}`, at), repo.rate.hit('s:all', at)])
      await repo.suggestions.create({ kind, personId, page, body, sourceUrl, createdAt: at })
      return { ok: true as const }
    },

    housekeeping: () => repo.prune(now() - LIMITS.keepMs),
  }
}
export type Memorial = ReturnType<typeof createMemorial>
