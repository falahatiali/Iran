/* HTTP edge of the Dey 1404 memorial: same-origin checks, client IP, error shaping. Rules: ./memorial/service.ts. */
import { randomBytes } from 'node:crypto'
import { createServerFn } from '@tanstack/react-start'
import { getRequestHeader, getRequestIP } from '@tanstack/react-start/server'
import names from '../data/dey1404/names.json'
import { readConfig } from './comments/config'
import { createMemorial, MemorialError, type Memorial } from './memorial/service'
import { engageDbUrl, sqliteRepo } from './memorial/sqlite'
import { createLogger, describeError } from './log'

const log = createLogger('memorial')

const proxyHops = readConfig().proxyHops
const ids = new Set((names as unknown as [string][]).map((r) => r[0]))

let memo: Promise<Memorial> | null = null
function memorial(): Promise<Memorial> {
  memo ??= (async () => {
    // A restart with no configured secret only lets a visitor light again that day; nothing else depends on it.
    const secret = process.env.MEMORIAL_SECRET?.trim() || process.env.AUTH_SECRET?.trim() || randomBytes(32).toString('base64url')
    const m = createMemorial({ repo: await sqliteRepo(engageDbUrl()), now: Date.now, secret, isPerson: (id) => ids.has(id) })
    const keepHouse = () => m.housekeeping().catch((e) => log.warn('housekeeping failed', describeError(e)))
    void keepHouse()
    setInterval(() => { void keepHouse() }, 6 * 3600_000).unref?.()
    return m
  })()
  memo.catch(() => { memo = null })
  return memo
}

function clientIp(): string {
  const xff = (getRequestHeader('x-forwarded-for') ?? '').split(',').map((s) => s.trim()).filter(Boolean)
  if (proxyHops > 0 && xff.length >= proxyHops) return xff[xff.length - proxyHops]
  return getRequestIP() ?? 'unknown'
}

/** Writes come only from our own pages. */
function sameOrigin() {
  const site = getRequestHeader('sec-fetch-site')
  if (site && site !== 'same-origin' && site !== 'none') throw new MemorialError('invalid')
  const origin = getRequestHeader('origin')
  const host = getRequestHeader('x-forwarded-host') ?? getRequestHeader('host')
  if (origin && host && origin !== 'null') {
    const sameHost = (() => { try { return new URL(origin).host === host } catch { return false } })()
    if (!sameHost) throw new MemorialError('invalid')
  }
}

type Result<T> = ({ ok: true } & T) | { ok: false; error: string }
async function run<T extends object>(f: () => Promise<T>): Promise<Result<T>> {
  try { return { ok: true, ...(await f()) } } catch (e) {
    if (e instanceof MemorialError) return { ok: false, error: e.code }
    log.error('server function failed', e)
    return { ok: false, error: 'server' }
  }
}

export const getCandles = createServerFn({ method: 'GET' })
  .validator((d: { ids: string[] }) => ({ ids: Array.isArray(d?.ids) ? d.ids.filter((x) => typeof x === 'string').slice(0, 200) : [] }))
  .handler(({ data }) => run(async () => (await memorial()).counts(data.ids)))

export const lightCandle = createServerFn({ method: 'POST' })
  .validator((d: { id: string }) => ({ id: typeof d?.id === 'string' ? d.id.slice(0, 20) : '' }))
  .handler(({ data }) => run(async () => { sameOrigin(); return (await memorial()).light(data.id, clientIp()) }))

export interface SuggestInput { kind: string; personId?: string | null; page: string; body: string; sourceUrl?: string | null; website?: string; elapsedMs: number }
export const suggestMemorial = createServerFn({ method: 'POST' })
  .validator((d: SuggestInput) => ({
    kind: String(d?.kind ?? ''), personId: typeof d?.personId === 'string' ? d.personId.slice(0, 20) : null, page: String(d?.page ?? '').slice(0, 80),
    body: String(d?.body ?? '').slice(0, 4000), sourceUrl: typeof d?.sourceUrl === 'string' ? d.sourceUrl.slice(0, 600) : null,
    website: typeof d?.website === 'string' ? d.website.slice(0, 200) : '', elapsedMs: Number(d?.elapsedMs) || 0,
  }))
  .handler(({ data }) => run(async () => { sameOrigin(); return (await memorial()).suggest(data, clientIp()) }))
