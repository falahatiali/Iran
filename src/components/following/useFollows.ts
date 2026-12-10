/* The browser's followed list as React state: empty during SSR and the first render, so the page never mismatches. */
import { useSyncExternalStore } from 'react'
import { followStore } from '../../lib/following/store'
import type { FollowKey } from '../../lib/following/keys'

const EMPTY: FollowKey[] = []
let last: { raw: string; keys: FollowKey[] } = { raw: '', keys: EMPTY }

/** a stable array while the list is unchanged (useSyncExternalStore compares snapshots by identity) */
function snapshot(): FollowKey[] {
  const keys = followStore.all()
  const raw = keys.join('~')
  if (raw !== last.raw) last = { raw, keys }
  return last.keys
}

export const useFollows = (): FollowKey[] => useSyncExternalStore(followStore.subscribe, snapshot, () => EMPTY)
export const useIsFollowing = (key: FollowKey): boolean => useSyncExternalStore(followStore.subscribe, () => followStore.has(key), () => false)
