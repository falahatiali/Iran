/* HTTP edge of «دوئل دوستان». No account is needed: the player is a random key the browser keeps. The rules live in
 * ./duel/service.ts; the duel opens its own handle on the readers' database (the same file as the accounts). */
import { createServerFn } from '@tanstack/react-start'
import { AppError } from './comments/errors'
import { commentsDbUrl, openStore } from './comments/storage/sqlite/client'
import { checkCsrf, v, type Fail } from './http'
import { createLogger, describeError } from './log'
import { createDuels, type Duels } from './duel/service'
import { duelStore } from './duel/store'
import type { DuelView } from '../lib/duel/model'

const log = createLogger('duel')

let duelsPromise: Promise<Duels> | null = null
export function duels(): Promise<Duels> {
  duelsPromise ??= (async () => {
    const d = createDuels({ store: duelStore(await openStore(commentsDbUrl())) })
    const sweep = () => d.sweep().catch((e) => log.warn('duel sweep failed', describeError(e)))
    void sweep()
    setInterval(() => { void sweep() }, 6 * 3600_000).unref?.()
    return d
  })()
  duelsPromise.catch(() => { duelsPromise = null })
  return duelsPromise
}

async function answer(fn: (d: Duels) => Promise<DuelView>): Promise<({ ok: true; duel: DuelView }) | Fail> {
  try {
    return { ok: true, duel: await fn(await duels()) }
  } catch (e) {
    if (e instanceof AppError) return { ok: false, error: e.code }
    log.error('duel call failed', describeError(e))
    return { ok: false, error: 'server' }
  }
}

export const getDuel = createServerFn({ method: 'POST' })
  .validator(v<{ code: string; player: string }>())
  .handler(({ data }) => answer((d) => d.get(data)))

export const makeDuel = createServerFn({ method: 'POST' })
  .validator(v<{ player: string; seed: number; name?: string; picks: number[]; ms: number }>())
  .handler(({ data }) => { checkCsrf(); return answer((d) => d.make(data)) })

export const playDuel = createServerFn({ method: 'POST' })
  .validator(v<{ code: string; player: string; name?: string; picks: number[]; ms: number }>())
  .handler(({ data }) => { checkCsrf(); return answer((d) => d.play(data)) })
