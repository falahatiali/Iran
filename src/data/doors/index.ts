import { DOOR_METAS } from './manifest'
import { DOOR_DATA } from './entries'
import type { Door, DoorEntry } from './types'
export * from './types'
export { DOOR_METAS } from './manifest'
export { entryDescription } from './description'

export const DOORS: readonly Door[] = DOOR_METAS.map((m) => ({ ...m, ...DOOR_DATA[m.key].intro, entries: DOOR_DATA[m.key].entries }))
export const doorByKey = (key: string): Door | undefined => DOORS.find((d) => d.key === key)
export const entryBySlug = (door: Door, slug: string): DoorEntry | undefined => door.entries.find((e) => e.slug === slug)
export const entriesInOrder = (door: Door): DoorEntry[] => (door.entries.some((e) => e.at !== undefined) ? [...door.entries].sort((a, b) => (a.at ?? 0) - (b.at ?? 0)) : [...door.entries])
