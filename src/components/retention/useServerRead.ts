/* A public read for a part of the page that appears after the reveal: null until it arrives, and null for good if it
 * fails (the part then hides itself; the rest of the page never depends on it). */
import { useEffect, useState } from 'react'

export function useServerRead<T>(read: () => Promise<T | null>, deps: readonly unknown[]): T | null {
  const [value, setValue] = useState<T | null>(null)
  useEffect(() => {
    let live = true
    setValue(null)
    read().then((v) => { if (live) setValue(v) }).catch(() => undefined)
    return () => { live = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return value
}
