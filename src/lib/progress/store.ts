/* The reader's own progress (game results, last reading position, journeys), kept behind one small interface.
 * Today it lives in localStorage on this device; when accounts can hold it, a synced store implements the same
 * interface and nothing else changes. Values are plain JSON under a namespaced key. */

export interface ProgressStore {
  get<T>(key: ProgressKey, fallback: T): T
  set<T>(key: ProgressKey, value: T): void
  /** called after any write, with the key; for a future account sync and for live UI updates */
  subscribe(fn: (key: ProgressKey) => void): () => void
}

/** Every namespace the site writes. A sync service reads this list to know what to upload. */
export const PROGRESS_KEYS = ['chistan', 'reading', 'journeys', 'passport'] as const
/** Namespaces that only the account feature writes (favorite figures, see lib/progress/shelf.ts; followed keys, see
 * lib/following/store.ts); same store, same sync. */
export const ACCOUNT_KEYS = ['favorites', 'follows'] as const
export type ProgressKey = (typeof PROGRESS_KEYS)[number] | (typeof ACCOUNT_KEYS)[number]

const PREFIX = 'iiraan-progress:'

/** A store over any Web Storage (localStorage in the browser, a Map-backed fake in tests). */
export function createStorageStore(storage: Pick<Storage, 'getItem' | 'setItem'> | null): ProgressStore {
  const subs = new Set<(key: ProgressKey) => void>()
  const memory = new Map<string, string>()
  const read = (k: string) => { try { return storage ? storage.getItem(k) : memory.get(k) ?? null } catch { return memory.get(k) ?? null } }
  const write = (k: string, v: string) => { try { if (storage) storage.setItem(k, v); else memory.set(k, v) } catch { memory.set(k, v) } }
  return {
    get<T>(key: ProgressKey, fallback: T): T {
      const raw = read(PREFIX + key)
      if (!raw) return fallback
      try { return JSON.parse(raw) as T } catch { return fallback }
    },
    set<T>(key: ProgressKey, value: T) {
      write(PREFIX + key, JSON.stringify(value))
      for (const fn of subs) fn(key)
    },
    subscribe(fn) { subs.add(fn); return () => { subs.delete(fn) } },
  }
}

let shared: ProgressStore | null = null
/** The store for this browser. Safe to call during SSR (falls back to memory). */
export function progressStore(): ProgressStore {
  if (shared) return shared
  let ls: Storage | null
  try { ls = typeof window !== 'undefined' ? window.localStorage : null } catch { ls = null }
  shared = createStorageStore(ls)
  if (typeof window !== 'undefined') {
    // another tab wrote: tell this tab's listeners
    window.addEventListener('storage', (e) => {
      const k = e.key?.startsWith(PREFIX) ? (e.key.slice(PREFIX.length) as ProgressKey) : null
      if (k && ([...PROGRESS_KEYS, ...ACCOUNT_KEYS] as readonly string[]).includes(k)) shared?.set(k, shared.get(k, null))
    })
  }
  return shared
}
