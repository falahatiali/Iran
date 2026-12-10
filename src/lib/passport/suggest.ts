/* «مُهر بعدی»: which unread dynasties to suggest. Pure.
 * First the dynasties that bring the nearest badge closer, then the next ones in time after the latest stamped
 * dynasty, then from the beginning of the history. */
import { allDynasties, type PassportCatalog, type PassportDynasty } from './catalog'
import type { BadgeProgress } from './badges'
import { nearestBadge } from './badges'
import { dynastyStamp, type StampId } from './stamps'

export type SuggestionReason = { kind: 'badge'; badge: string; left: number } | { kind: 'next' } | { kind: 'start' }
export interface Suggestion { dynasty: PassportDynasty; reason: SuggestionReason }

export function nextStamps(c: PassportCatalog, held: ReadonlySet<StampId>, progress: readonly BadgeProgress[], limit = 3): Suggestion[] {
  const list = allDynasties(c)
  const open = (d: PassportDynasty) => !held.has(dynastyStamp(d.slug))
  const out: Suggestion[] = []
  const add = (d: PassportDynasty | undefined, reason: SuggestionReason) => {
    if (d && open(d) && out.length < limit && !out.some((s) => s.dynasty.slug === d.slug)) out.push({ dynasty: d, reason })
  }
  const near = nearestBadge(progress)
  if (near) {
    for (const id of near.missing) add(list.find((d) => dynastyStamp(d.slug) === id), { kind: 'badge', badge: near.badge.name, left: near.need - near.have })
  }
  const last = list.reduce((i, d, k) => (held.has(dynastyStamp(d.slug)) ? k : i), -1)
  if (last >= 0) for (const d of list.slice(last + 1)) add(d, { kind: 'next' })
  for (const d of list) add(d, { kind: last >= 0 ? 'next' : 'start' })
  return out
}
