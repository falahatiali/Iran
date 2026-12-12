/* The reader's medals in the browser: what the account says they hold, and which unlocks are still to be shown.
 * Filled by the passport sync (it calls `refreshMedals` after the account has the new stamps) and by the medals pages.
 * Empty for a reader without an account: the medals are for readers who have one. */
import { markMedalsSeen, syncMedals } from '../../server/medalsApi'
import type { MedalWire } from '../../server/medals/service'
import { mutate } from '../comments/call'

type Listener = () => void
let medals: readonly MedalWire[] = []
let loaded = false
const listeners = new Set<Listener>()
const emit = () => listeners.forEach((f) => f())
const set = (next: readonly MedalWire[], isLoaded = true) => { medals = next; loaded = isLoaded; emit() }

export const medalStore = {
  subscribe(fn: Listener) { listeners.add(fn); return () => { listeners.delete(fn) } },
  all: () => medals,
  isLoaded: () => loaded,
  /** unlocks not yet shown, oldest first */
  fresh: () => medals.filter((m) => !m.seen),
  /** forgets everything (signing out: a shared computer must not show the last reader's medals) */
  clear() { set([], false) },
}

let inflight: Promise<void> | null = null

/** Asks the account to work out the reader's medals from its passport, and takes the answer. Calls in a row share one request. */
export function refreshMedals(): Promise<void> {
  inflight ??= (async () => {
    const r = await mutate(syncMedals, undefined)
    if (r.ok) set((r as { medals: MedalWire[] }).medals)
  })().finally(() => { inflight = null })
  return inflight
}

/** The reader has seen these unlocks. They leave the queue at once; the account is told in the background. */
export async function acknowledgeMedals(ids: readonly string[]): Promise<void> {
  if (!ids.length) return
  const gone = new Set(ids)
  set(medals.map((m) => (gone.has(m.id) ? { ...m, seen: true } : m)))
  const r = await mutate(markMedalsSeen, { ids: [...ids] })
  if (r.ok) set((r as { medals: MedalWire[] }).medals)
}
