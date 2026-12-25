/* HTTP edge for public game player counts (/games) and the rich admin games report (/admin/games).
 * Only exports createServerFn RPC endpoints so client imports stay strictly clean. */
import { createServerFn } from '@tanstack/react-start'
import { isAdminGamesRange, type AdminGamesRange, type AdminGamesReport, type PublicGameStats } from '../lib/games/catalog'
import { needPermission } from './accounts/staff'
import { allowGamePlayEvent, getGameStats, requestPlayPrivacy } from './games/runtime'
import { current, facts, guard, obj } from './http'

/** Public counts for /games: returns ONLY deduplicated unique player counts per game slug. */
export const getPublicGameStats = createServerFn({ method: 'POST' })
  .handler(async () => guard(async (): Promise<{ counts: PublicGameStats }> => {
    const counts = await (await getGameStats()).publicCounts()
    return { counts }
  }))

type RecordBody = {
  playKey: string
  gameId: string
  mode?: string
  level?: number
  playerToken?: string
  meta?: Record<string, string | number | boolean>
}

/** Fire-and-forget start of a game play (solo, daily, quiz, adventure). */
export const recordGamePlay = createServerFn({ method: 'POST' })
  .validator((d: RecordBody) => obj<RecordBody>(d))
  .handler(async ({ data }) => guard(async (s) => {
    const f = facts()
    if (!allowGamePlayEvent(`gp:${f.ip}`)) return { recorded: false }
    const who = requestPlayPrivacy(await current(s))
    return (await getGameStats()).recordPlay({
      playKey: data.playKey,
      gameId: data.gameId,
      mode: data.mode,
      level: data.level,
      userId: who.userId,
      playerToken: data.playerToken,
      client: who.client,
      meta: data.meta,
    })
  }))

type FinishBody = {
  playKey: string
  gameId: string
  mode?: string
  outcome: string
  endReason?: string
  level?: number
  score?: number
  movesCount?: number
  durationMs?: number
  playerToken?: string
  meta?: Record<string, string | number | boolean>
}

/** Fire-and-forget completion of a game play. */
export const finishGamePlay = createServerFn({ method: 'POST' })
  .validator((d: FinishBody) => obj<FinishBody>(d))
  .handler(async ({ data }) => guard(async (s) => {
    const f = facts()
    if (!allowGamePlayEvent(`gp:${f.ip}`)) return { updated: false }
    const who = requestPlayPrivacy(await current(s))
    return (await getGameStats()).finishPlay({
      playKey: data.playKey,
      gameId: data.gameId,
      mode: data.mode,
      outcome: data.outcome,
      endReason: data.endReason,
      level: data.level,
      score: data.score,
      movesCount: data.movesCount,
      durationMs: data.durationMs,
      userId: who.userId,
      playerToken: data.playerToken,
      client: who.client,
      meta: data.meta,
    })
  }))

/** Rich admin analytics report for /admin/games (requires analytics.view). */
export const adminGamesReport = createServerFn({ method: 'POST' })
  .validator((d: { range?: string }) => obj<{ range?: string }>(d))
  .handler(async ({ data }) => guard(async (s): Promise<{ report: AdminGamesReport }> => {
    needPermission(await current(s), 'analytics.view')
    const range: AdminGamesRange = isAdminGamesRange(data.range) ? data.range : '30d'
    const report = await (await getGameStats()).adminReport(range)
    return { report }
  }))
