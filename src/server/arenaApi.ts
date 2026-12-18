/* HTTP edge of the games arena («تخته‌نرد» first). Every call needs a signed-in reader except the standings. The rules
 * live in ./arena/service.ts; the arena opens its own handle on the readers' database (the same file as the accounts). */
import { createServerFn } from '@tanstack/react-start'
import { AppError } from './comments/errors'
import { commentsDbUrl, openStore } from './comments/storage/sqlite/client'
import { checkCsrf, current, guard, signedIn, v } from './http'
import { createLogger, describeError } from './log'
import { createArena, type Arena, type Player } from './arena/service'
import { invalidateGameStatsCache, syncArenaTelemetry } from './games/runtime'
import { arenaStore } from './arena/store'
import type { CommentsService } from './comments/service'

const log = createLogger('arena')

let arenaPromise: Promise<Arena> | null = null
export function getArena(): Promise<Arena> {
  arenaPromise ??= (async () => {
    const a = createArena({ store: arenaStore(await openStore(commentsDbUrl())) })
    const sweep = () => a.sweep().catch((e) => log.warn('arena sweep failed', describeError(e)))
    void sweep()
    setInterval(() => { void sweep() }, 3 * 60_000).unref?.()
    return a
  })()
  arenaPromise.catch(() => { arenaPromise = null })
  return arenaPromise
}

async function player(s: CommentsService): Promise<Player> {
  const u = await signedIn(s)
  if (u.blocked) throw new AppError('blocked')
  return { id: u.id, displayName: u.displayName }
}

/** the lobby of a game: the standings for everyone, and the reader's own tables and rank when signed in */
export const getArenaLobby = createServerFn({ method: 'POST' })
  .validator(v<{ game: string }>())
  .handler(async ({ data }) => guard(async (s) => {
    const a = await getArena()
    const u = await current(s)
    const p = u && !u.blocked ? { id: u.id, displayName: u.displayName } : null
    const board = await a.standings(p, data.game)
    const lobby = p ? await a.lobby(p, data.game) : null
    return { board, active: lobby?.active ?? [], counts: lobby?.counts ?? null }
  }))

export const createArenaTable = createServerFn({ method: 'POST' })
  .validator(v<{ game: string; mode: string; level?: number }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); const view = await (await getArena()).create(await player(s), data); void syncArenaTelemetry(view.code); return { view } }))

/** open a link: takes the free seat if there is one */
export const openArenaTable = createServerFn({ method: 'POST' })
  .validator(v<{ code: string }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); const view = await (await getArena()).join(await player(s), data.code); void syncArenaTelemetry(view.code); return { view } }))

export const getArenaTable = createServerFn({ method: 'POST' })
  .validator(v<{ code: string }>())
  .handler(async ({ data }) => guard(async (s) => ({ view: await (await getArena()).view(await player(s), data.code) })))

export const actArenaTable = createServerFn({ method: 'POST' })
  .validator(v<{ code: string; action: unknown }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); const view = await (await getArena()).act(await player(s), data.code, data.action); if (view.status === 'over' || view.status === 'closed') void syncArenaTelemetry(view.code); return { view } }))

/** Hold the request until the table moves past `version`, for at most twenty seconds; then answer with the new table. */
export const waitArenaTable = createServerFn({ method: 'POST' })
  .validator(v<{ code: string; version: number }>())
  .handler(async ({ data }) => guard(async (s) => {
    const a = await getArena()
    const p = await player(s)
    const moved = await a.changed(p, data.code, Number(data.version) || 0, 20_000)
    return moved ? { moved: true as const, view: await a.view(p, data.code) } : { moved: false as const }
  }))

export const queueArena = createServerFn({ method: 'POST' })
  .validator(v<{ game: string }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); const res = await (await getArena()).queue(await player(s), data.game); if (res.code) void syncArenaTelemetry(res.code); else invalidateGameStatsCache(); return res }))

export const queueArenaStatus = createServerFn({ method: 'POST' })
  .handler(async () => guard(async (s) => (await getArena()).queueStatus(await player(s))))

export const queueArenaLeave = createServerFn({ method: 'POST' })
  .handler(async () => guard(async (s) => { checkCsrf(); await (await getArena()).queueLeave(await player(s)); return {} }))
