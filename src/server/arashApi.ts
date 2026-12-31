/* HTTP edge of «آرش کمانگیر». Every call needs a signed-in reader except the board. The rules live in
 * ./arash/service.ts; the game opens its own handle on the readers' database (the same one as the accounts). */
import { createServerFn } from '@tanstack/react-start'
import { AppError } from './comments/errors'
import { openReaders } from './db/readers'
import { checkCsrf, current, facts, guard, signedIn, v } from './http'
import { createLogger, describeError } from './log'
import { createArash, type Arash, type ArashUser } from './arash/service'
import { arashStore } from './arash/store'
import type { CommentsService } from './comments/service'

const log = createLogger('arash')

let arashPromise: Promise<Arash> | null = null
export function getArash(): Promise<Arash> {
  arashPromise ??= (async () => {
    const a = createArash({ store: arashStore(await openReaders()) })
    const sweep = () => a.sweep().catch((e) => log.warn('arash sweep failed', describeError(e)))
    void sweep()
    setInterval(() => { void sweep() }, 30 * 60_000).unref?.()
    return a
  })()
  arashPromise.catch(() => { arashPromise = null })
  return arashPromise
}

async function player(s: CommentsService): Promise<ArashUser> {
  const u = await signedIn(s)
  if (u.blocked) throw new AppError('blocked')
  return { id: u.id, displayName: u.displayName }
}
const device = (): string => (/Mobi|Android|iPhone/i.test(facts().userAgent ?? '') ? 'mobile' : 'desktop')

export const arashHome = createServerFn({ method: 'POST' })
  .handler(async () => guard(async (s) => ({ home: await (await getArash()).home(await player(s)) })))

export const arashStart = createServerFn({ method: 'POST' })
  .validator(v<{ stage: string; build?: string }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return { run: await (await getArash()).start(await player(s), { ...data, device: device() }) } }))

export const arashSubmit = createServerFn({ method: 'POST' })
  .validator(v<{ code: string; log: number[]; claimed?: number }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return { done: await (await getArash()).submit(await player(s), data) } }))

export const arashUpgrade = createServerFn({ method: 'POST' })
  .validator(v<{ track: string }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return { home: await (await getArash()).upgrade(await player(s), data) } }))

export const arashBoard = createServerFn({ method: 'POST' })
  .validator(v<{ board?: string }>())
  .handler(async ({ data }) => guard(async (s) => {
    const u = await current(s)
    return { board: await (await getArash()).board(u && !u.blocked ? { id: u.id, displayName: u.displayName } : null, data) }
  }))
