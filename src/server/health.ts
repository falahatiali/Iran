/* GET /healthz: for an uptime monitor. 200 `{"ok":true}` when the server can read both of its databases, 503 with
 * the names of the failed checks otherwise (names only; the reasons go to the log). Never cached. */
import { createLogger, type Logger } from './log'

export type HealthChecks = Record<string, () => Promise<unknown>>

const withTimeout = <T>(p: Promise<T>, ms: number): Promise<T> =>
  new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`timed out after ${ms} ms`)), ms)
    p.then((v) => { clearTimeout(timer); resolve(v) }, (e: unknown) => { clearTimeout(timer); reject(e instanceof Error ? e : new Error(String(e))) })
  })

export async function healthResponse(checks: HealthChecks, o: { timeoutMs?: number; log?: Logger } = {}): Promise<Response> {
  const log = o.log ?? defaultLog
  const failed: string[] = []
  await Promise.all(Object.entries(checks).map(async ([name, check]) => {
    try { await withTimeout(Promise.resolve().then(check), o.timeoutMs ?? 3000) } catch (e) {
      failed.push(name)
      log.error('health check failed', e, { check: name })
    }
  }))
  const ok = failed.length === 0
  return new Response(JSON.stringify(ok ? { ok } : { ok, failed: failed.sort() }), {
    status: ok ? 200 : 503,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' },
  })
}

/** the site's own checks: the content database answers with its dynasties, the readers' database answers a lookup */
export async function siteHealth(): Promise<Response> {
  return healthResponse({
    content: async () => {
      const { getRepositories } = await import('./db/factory')
      if (!(await getRepositories().dynasties.list()).length) throw new Error('no dynasties')
    },
    readers: async () => {
      const { service } = await import('./http')
      await (await service()).sessionUser('health-check')
    },
  })
}

const defaultLog = createLogger('health')
