import { useCallback, useEffect, useState } from 'react'
import { progressStore, type ProgressKey } from './store'

/** One progress namespace as React state. `null` until mounted, so prerendered HTML never differs from hydration. */
export function useProgress<T>(key: ProgressKey, fallback: T): [T | null, (next: T) => void] {
  const [v, setV] = useState<T | null>(null)
  useEffect(() => {
    const s = progressStore()
    setV(s.get(key, fallback))
    return s.subscribe((k) => { if (k === key) setV(s.get(key, fallback)) })
    // fallback is a constant per call site
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  const save = useCallback((next: T) => progressStore().set(key, next), [key])
  return [v, save]
}
