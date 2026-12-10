/* Keeps the browser's followed list (lib/following/store) in step with the account, the way components/account/sync
 * does for hearts:
 *  - on sign-in: send the browser's list, take back the account's merged list;
 *  - while signed in: each follow or unfollow also goes to the account;
 *  - on sign-out: the browser's copy is cleared, so a shared computer does not show the last reader's list.
 * Signed out, the browser's list is the whole story and nothing is sent anywhere. */
import { setEntryFollow, syncEntryFollows } from '../../server/followingApi'
import { followStore } from '../../lib/following/store'
import type { FollowKey } from '../../lib/following/keys'
import { mutate } from '../comments/call'
import { sessionState, subscribeSession } from '../comments/session'

let installed = false
let signedIn = false

async function mergeOnSignIn() {
  const r = await mutate(syncEntryFollows, { keys: followStore.all() })
  if (r.ok) followStore.replaceAll(r.keys)
}

export function installFollowSync() {
  if (installed || typeof window === 'undefined') return
  installed = true
  const check = () => {
    const s = sessionState()
    if (!s.loaded) return
    const now = !!s.me
    if (now && !signedIn) { signedIn = true; void mergeOnSignIn() }
    if (!now && signedIn) { signedIn = false; followStore.replaceAll([]) }
  }
  subscribeSession(check)
  check()
}

/** follow or unfollow: always in this browser; also in the account when signed in (undone here if the account refuses) */
export async function toggleFollow(key: FollowKey, on: boolean): Promise<boolean> {
  followStore.set(key, on)
  if (!sessionState().me) return true
  const r = await mutate(setEntryFollow, { key, on })
  if (r.ok) return true
  if (r.error !== 'unauthorized') { followStore.set(key, !on); return false }
  return true
}
