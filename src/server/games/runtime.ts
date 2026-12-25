/* Server-only runtime helpers for unified game statistics and arena match telemetry sync.
 * Kept separate from gameStatsApi.ts so client bundles only see createServerFn RPC stubs. */
import { getRequestHeader } from '@tanstack/react-start/server'
import { commentsDbUrl, openStore } from '../comments/storage/sqlite/client'
import { createGameStatsService, extractClientContext, type GameStatsService } from './stats'

let statsPromise: Promise<GameStatsService> | null = null
let statsInstance: GameStatsService | null = null

export function getGameStats(): Promise<GameStatsService> {
  statsPromise ??= (async () => {
    statsInstance = createGameStatsService(await openStore(commentsDbUrl()))
    return statsInstance
  })()
  statsPromise.catch(() => { statsPromise = null })
  return statsPromise
}

export function invalidateGameStatsCache(): void {
  statsInstance?.invalidateCache()
}

export function requestClientContext() {
  return extractClientContext((name) => getRequestHeader(name))
}

/** What a play may keep about who played it, under the same opt-outs as the page log: a browser that sends Do Not
 * Track or Global Privacy Control leaves no place and no device; a member who turned «ثبت مسیر من» off leaves
 * neither those nor the account. The play itself is still counted, so the public player counts stay right. */
export function playPrivacy<C>(header: (name: string) => string | undefined, user: { id: number; journeyOff?: boolean } | null, client: () => C): { userId: number | null; client: C | undefined } {
  const off = user?.journeyOff === true
  const quiet = off || header('sec-gpc') === '1' || header('dnt') === '1'
  return { userId: user && !off ? user.id : null, client: quiet ? undefined : client() }
}
export const requestPlayPrivacy = (user: { id: number; journeyOff?: boolean } | null) => playPrivacy((name) => getRequestHeader(name), user, requestClientContext)

/** Sync an arena match's telemetry (opponent, moves, duration, geo, device) into game_plays without blocking UX. */
export async function syncArenaTelemetry(code: string): Promise<void> {
  try {
    const client = requestClientContext()
    await (await getGameStats()).syncArenaMatch(code, client)
  } catch {
    invalidateGameStatsCache()
  }
}

// Lightweight in-memory sliding-window rate limiter per IP for play events (120 events / 5 min)
const RATE_WINDOW_MS = 5 * 60_000
const RATE_MAX = 120
const buckets = new Map<string, number[]>()

export function allowGamePlayEvent(key: string, now = Date.now()): boolean {
  const arr = buckets.get(key)
  const cutoff = now - RATE_WINDOW_MS
  const fresh = arr ? arr.filter((t) => t > cutoff) : []
  if (fresh.length >= RATE_MAX) {
    buckets.set(key, fresh)
    return false
  }
  fresh.push(now)
  buckets.set(key, fresh)
  if (buckets.size > 4000) {
    for (const [k, v] of buckets) {
      if (v.length === 0 || v[v.length - 1] <= cutoff) buckets.delete(k)
    }
  }
  return true
}
