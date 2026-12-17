/* HTTP edge of «جام جمعه». No account is needed: the player is a random key the browser keeps. The rules live in
 * ./cup/service.ts; the cup opens its own handle on the readers' database.
 *
 * CUP_CLOCK_FILE is for the end-to-end tests only: when set, the cup's clock is the instant written in that file,
 * so a test can open and close a cup. It is never set on the site. */
import fs from 'node:fs'
import { createServerFn } from '@tanstack/react-start'
import { AppError } from './comments/errors'
import { commentsDbUrl, openStore } from './comments/storage/sqlite/client'
import { checkCsrf, v, type Fail } from './http'
import { createLogger, describeError } from './log'
import { createCup, type Cup } from './cup/service'
import { cupStore } from './cup/store'

const log = createLogger('cup')

function clock(): () => number {
  const file = process.env.CUP_CLOCK_FILE
  if (!file) return Date.now
  return () => { try { const t = Date.parse(fs.readFileSync(file, 'utf8').trim()); return Number.isFinite(t) ? t : Date.now() } catch { return Date.now() } }
}

let cupPromise: Promise<Cup> | null = null
export function cup(): Promise<Cup> {
  cupPromise ??= (async () => {
    const c = createCup({ store: cupStore(await openStore(commentsDbUrl())), now: clock() })
    const sweep = () => c.sweep().catch((e) => log.warn('cup sweep failed', describeError(e)))
    void sweep()
    setInterval(() => { void sweep() }, 24 * 3600_000).unref?.()
    return c
  })()
  cupPromise.catch(() => { cupPromise = null })
  return cupPromise
}

async function answer<T>(fn: (c: Cup) => Promise<T>): Promise<({ ok: true; data: T }) | Fail> {
  try {
    return { ok: true, data: await fn(await cup()) }
  } catch (e) {
    if (e instanceof AppError) return { ok: false, error: e.code }
    log.error('cup call failed', describeError(e))
    return { ok: false, error: 'server' }
  }
}

export const getCupState = createServerFn({ method: 'POST' })
  .validator(v<{ player: string }>())
  .handler(({ data }) => answer((c) => c.state(data)))

export const enterCup = createServerFn({ method: 'POST' })
  .validator(v<{ player: string; name?: string }>())
  .handler(({ data }) => { checkCsrf(); return answer((c) => c.enter(data)) })

export const answerCup = createServerFn({ method: 'POST' })
  .validator(v<{ player: string; week: string; picks: number[] }>())
  .handler(({ data }) => { checkCsrf(); return answer((c) => c.answer(data)) })

export const getCupMine = createServerFn({ method: 'POST' })
  .validator(v<{ player: string; week: string }>())
  .handler(({ data }) => answer((c) => c.mine(data)))

export const getCupBoard = createServerFn({ method: 'POST' })
  .validator(v<{ week: string; player?: string }>())
  .handler(({ data }) => answer((c) => c.board(data)))

export const getCupPractice = createServerFn({ method: 'POST' })
  .validator(v<{ week: string }>())
  .handler(({ data }) => answer((c) => c.practice(data)))
