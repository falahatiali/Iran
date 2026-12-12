/* Loads a door's data on demand, so the entries stay out of the bundle every page loads. */
import type { Door, DoorEntry } from './types'

/** A door without its entry texts: enough for the entry page's links to the next and previous entry. */
export type DoorLite = Omit<Door, 'entries'> & { entries: readonly Pick<DoorEntry, 'slug' | 'name' | 'at'>[] }

export async function loadDoor(key: string): Promise<Door> {
  const { doorByKey } = await import('./index')
  const d = doorByKey(key)
  if (!d) throw new Error(`door ${key}`)
  return d
}

export async function loadEntry(key: string, slug: string): Promise<{ door: DoorLite; entry: DoorEntry } | null> {
  const d = await loadDoor(key)
  const entry = d.entries.find((e) => e.slug === slug)
  if (!entry) return null
  return { door: { ...d, entries: d.entries.map((e) => ({ slug: e.slug, name: e.name, at: e.at })) }, entry }
}
