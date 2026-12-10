/* The browser's list of followed keys, newest first, in the shared progress store ('follows'). Works with no account;
 * while signed in, components/following/sync keeps it in step with the account. SSR-safe: empty on the server. */
import { progressStore } from '../progress/store'
import { cleanFollowKeys, type FollowKey } from './keys'

const KEY = 'follows'

export const followStore = {
  all: (): FollowKey[] => (typeof window === 'undefined' ? [] : cleanFollowKeys(progressStore().get<unknown>(KEY, []))),
  has: (key: FollowKey) => followStore.all().includes(key),
  set(key: FollowKey, on: boolean) {
    const rest = followStore.all().filter((k) => k !== key)
    progressStore().set(KEY, on ? [key, ...rest] : rest)
  },
  replaceAll(keys: readonly FollowKey[]) { progressStore().set(KEY, cleanFollowKeys([...keys])) },
  subscribe: (fn: () => void) => progressStore().subscribe((k) => { if (k === KEY) fn() }),
}
