/* The names of the home page's three ways in, apart from their stories (lib/home/caravanPaths), so the journey's
 * state can be read, merged and synced without loading them. */
export type PathId = 'kings' | 'shahnameh' | 'roots'
export const PATH_IDS: readonly PathId[] = ['kings', 'shahnameh', 'roots']
export const isPathId = (v: unknown): v is PathId => typeof v === 'string' && (PATH_IDS as readonly string[]).includes(v)

/** the stops that are lists or front pages, which the reading log does not follow (kept here so the root can tell,
 * without loading the paths, whether the caravan has anything to say on a page; a test holds it to the paths) */
export const LIST_STOPS: readonly string[] = ['/shahnameh', '/library/khayyam', '/library/saadi', '/library/hafez', '/civilizations', '/provinces']
