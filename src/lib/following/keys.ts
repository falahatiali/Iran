/* What a reader can follow, named by one stable key: `<kind>:<slug>`, e.g. `king:reza-shah`. The key is the same in
 * the browser's list, the account's list and the calendar link, so the three never need translating. Pure. */

export const FOLLOW_KINDS = ['king', 'dynasty', 'event', 'place', 'province'] as const
export type FollowKind = (typeof FOLLOW_KINDS)[number]
export type FollowKey = `${FollowKind}:${string}`

/** the most a list (browser, account or calendar link) carries */
export const FOLLOW_MAX = 100

export const FOLLOW_KIND_LABEL: Record<FollowKind, string> = {
  king: 'فرمانروا',
  dynasty: 'دودمان',
  event: 'رویداد',
  place: 'مکان',
  province: 'استان',
}

const KEY = /^(king|dynasty|event|place|province):[a-z0-9][a-z0-9-]{0,63}$/

export const isFollowKey = (v: unknown): v is FollowKey => typeof v === 'string' && KEY.test(v)
export const followKey = (kind: FollowKind, slug: string): FollowKey => `${kind}:${slug}`
export const kindOf = (key: FollowKey): FollowKind => key.slice(0, key.indexOf(':')) as FollowKind
export const slugOf = (key: FollowKey): string => key.slice(key.indexOf(':') + 1)

/** Untrusted input (an array, or the `~`-joined list of a link) → well-formed keys, deduplicated, in order, at most
 * FOLLOW_MAX. Anything malformed is dropped, never an error. */
export function cleanFollowKeys(raw: unknown): FollowKey[] {
  const items = Array.isArray(raw) ? raw : typeof raw === 'string' ? raw.split(/[~,\s]+/) : []
  const out = new Set<FollowKey>()
  for (const item of items) {
    if (out.size >= FOLLOW_MAX) break
    if (isFollowKey(item)) out.add(item)
  }
  return [...out]
}

/** the `f` value of a link: keys joined by `~` (every character is safe in a query, so nothing is escaped) */
export const followParam = (keys: readonly FollowKey[]): string => keys.join('~')
