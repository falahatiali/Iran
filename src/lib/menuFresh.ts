/** How long, in days before the newest entry of «تازه‌ها», a page keeps the «تازه» mark in the menus. */
export const FRESH_DAYS = 5
const DAY = 86_400_000
const t = (iso: string) => Date.parse(`${iso}T00:00:00Z`)
/** The paths of the entries dated within FRESH_DAYS of the newest one, in the list's order (newest first). */
export function freshPaths(entries: readonly { path: string; isoDate: string }[]): string[] {
  if (!entries.length) return []
  const newest = Math.max(...entries.map((e) => t(e.isoDate)))
  return [...new Set(entries.filter((e) => newest - t(e.isoDate) <= FRESH_DAYS * DAY).map((e) => e.path))]
}
