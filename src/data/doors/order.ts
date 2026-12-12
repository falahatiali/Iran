/* The order of a door's entries: by time when they have a date, else as written. */
export const entriesInOrder = <T extends { at?: number }>(door: { entries: readonly T[] }): T[] =>
  (door.entries.some((e) => e.at !== undefined) ? [...door.entries].sort((a, b) => (a.at ?? 0) - (b.at ?? 0)) : [...door.entries])
