/** «ایران در جیب»: dynasties a reader keeps for reading without a connection. The pages live in the browser's own
 * cache (public/sw.js); this file keeps the list of what was saved, in localStorage only. */

export const POCKET_KEY = 'iiraan-pocket'
const MAX_PACKS = 60
const MAX_URLS = 60

export interface Pack { at: number; pages: number }
export interface PocketState { v: 1; packs: Record<string, Pack> }

const SLUG = /^[a-z0-9-]{1,60}$/

export function parsePocket(raw: string | null): PocketState {
  const empty: PocketState = { v: 1, packs: {} }
  if (!raw) return empty
  try {
    const j = JSON.parse(raw) as { v?: unknown; packs?: Record<string, { at?: unknown; pages?: unknown }> }
    if (j.v !== 1 || !j.packs || typeof j.packs !== 'object') return empty
    const packs: Record<string, Pack> = {}
    for (const [slug, p] of Object.entries(j.packs).slice(0, MAX_PACKS)) {
      if (SLUG.test(slug) && typeof p?.at === 'number' && typeof p.pages === 'number') packs[slug] = { at: p.at, pages: p.pages }
    }
    return { v: 1, packs }
  } catch { return empty }
}

/** The pages of one pack: the hub, the dynasty and each of its rulers. */
export function packUrls(slug: string, rulerIds: readonly string[]): string[] {
  return ['/pocket', `/dynasty/${slug}`, ...rulerIds.map((id) => `/king/${id}`)].slice(0, MAX_URLS)
}

export const pocketSupported = () => typeof navigator !== 'undefined' && 'serviceWorker' in navigator && typeof caches !== 'undefined'

function ask(reg: ServiceWorkerRegistration, msg: object): Promise<{ saved?: number; failed?: number }> {
  return new Promise((resolve, reject) => {
    const worker = reg.active
    if (!worker) return reject(new Error('no active worker'))
    const ch = new MessageChannel()
    ch.port1.onmessage = (e) => resolve(e.data as { saved?: number; failed?: number })
    worker.postMessage(msg, [ch.port2])
    setTimeout(() => reject(new Error('timeout')), 120_000)
  })
}

async function ready(): Promise<ServiceWorkerRegistration> {
  await navigator.serviceWorker.register('/sw.js')
  return navigator.serviceWorker.ready
}

export async function savePack(urls: string[]): Promise<{ saved: number; failed: number }> {
  const r = await ask(await ready(), { type: 'save', urls })
  return { saved: r.saved ?? 0, failed: r.failed ?? 0 }
}

export async function removePack(urls: string[]): Promise<void> {
  await ask(await ready(), { type: 'remove', urls })
}
