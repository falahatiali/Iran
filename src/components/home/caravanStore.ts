/* The home page's view of the caravan key: read once in the browser, written through safeStorage. A tiny external
 * store so the components that show the same journey (fire, stamps, continue card) agree after every change. */
import { useSyncExternalStore } from 'react'
import { EMPTY_CARAVAN, readCaravan, writeCaravan, type CaravanState } from '../../lib/home/caravan'
import { browserStorage } from '../../lib/safeStorage'

let current: CaravanState | null = null
const listeners = new Set<() => void>()

function load(): CaravanState {
  if (!current) current = readCaravan(browserStorage())
  return current
}

export const caravanStore = {
  get: load,
  set(next: CaravanState) {
    current = next
    writeCaravan(browserStorage(), next)
    for (const l of listeners) l()
  },
  /** forget the cached copy (the test panel writes storage directly) */
  reset() { current = null },
  subscribe(l: () => void) { listeners.add(l); return () => { listeners.delete(l) } },
}

/** the journey after hydration; null on the server and in the first client render */
export function useCaravan(): CaravanState | null {
  return useSyncExternalStore(caravanStore.subscribe, load, () => null)
}

export { EMPTY_CARAVAN }
