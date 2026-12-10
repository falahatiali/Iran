/* Every localStorage touch that must survive a blocked storage goes through here: a browser that blocks storage (private mode, a
 * sandboxed frame, a full quota) reads as "nothing saved" and writes are dropped, so the page falls back to the
 * new-visitor view instead of throwing. */
export type KeyValue = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

/** this browser's localStorage, or null when it cannot be used */
export function browserStorage(): KeyValue | null {
  try {
    if (typeof window === 'undefined') return null
    const s = window.localStorage
    const probe = '__iiraan_probe__'
    s.setItem(probe, '1')
    s.removeItem(probe)
    return s
  } catch {
    return null
  }
}

export function readJson(s: KeyValue | null, key: string): unknown {
  if (!s) return null
  try {
    const raw = s.getItem(key)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function writeJson(s: KeyValue | null, key: string, value: unknown): void {
  if (!s) return
  try { s.setItem(key, JSON.stringify(value)) } catch { /* full or blocked: the page goes on */ }
}

export function remove(s: KeyValue | null, key: string): void {
  if (!s) return
  try { s.removeItem(key) } catch { /* blocked */ }
}
