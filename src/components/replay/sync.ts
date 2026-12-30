/* Keeps «نامه می‌رسد» in step with the account, like «دفتر من» (notebook/sync.ts): on sign-in the browser's
 * journeys are sent and the account's taken back; a change is sent a few seconds later; on sign-out the local copy
 * is cleared. A guest never calls the server. */
import { syncReplay } from '../../server/membershipApi'
import { REPLAY_EVENT } from '../../lib/replay/journeys'
import { mutate } from '../comments/call'
import { sessionState, subscribeSession } from '../comments/session'
import { readJourneys, writeJourneys } from './store'

const DELAY = 3000
let installed = false
let signedIn = false
let timer: ReturnType<typeof setTimeout> | null = null

async function push() {
  timer = null
  if (!signedIn) return
  const r = await mutate(syncReplay, { journeys: readJourneys() })
  if (!r.ok || !signedIn) return
  writeJourneys(r.journeys)
}

export function installReplaySync() {
  if (installed || typeof window === 'undefined') return
  installed = true
  window.addEventListener(REPLAY_EVENT, (e) => {
    if ((e as CustomEvent).detail !== 'local' || !signedIn || timer) return
    timer = setTimeout(() => void push(), DELAY)
  })
  window.addEventListener('pagehide', () => { if (timer) { clearTimeout(timer); void push() } })
  const check = () => {
    const s = sessionState()
    if (!s.loaded) return
    if (s.me && !signedIn) { signedIn = true; void push() }
    if (!s.me && signedIn) {
      signedIn = false
      if (timer) { clearTimeout(timer); timer = null }
      writeJourneys({})
    }
  }
  subscribeSession(check)
  check()
}
