/* Keeps this browser's caravan journey (path, fire, camp) in step with the account, the same way the passport does
 * (passport/sync.ts):
 *  - on sign-in: send the local journey, take back the account's (merged on the server: nothing is lost);
 *  - while signed in: a change here is sent a few seconds later;
 *  - on sign-out: the local copy is cleared, so a shared computer does not keep the last reader's journey.
 * An anonymous reader never calls the server: the journey stays in the browser and needs no account. */
import { mergeCaravan, type CaravanState } from '../../lib/home/caravan'
import { syncCaravan } from '../../server/caravanApi'
import { mutate } from '../comments/call'
import { sessionState, subscribeSession } from '../comments/session'
import { caravanStore } from './caravanStore'

const DELAY = 3000

let installed = false
let signedIn = false
let applying = false
let busy = false
/** the journey the account is known to hold, as text */
let known = ''
let timer: ReturnType<typeof setTimeout> | null = null

const text = (c: CaravanState) => JSON.stringify(c)

function schedule() {
  if (!timer && signedIn) timer = setTimeout(() => void push(), DELAY)
}

async function push() {
  if (timer) { clearTimeout(timer); timer = null }
  if (!signedIn || busy) return
  const sent = caravanStore.get()
  if (text(sent) === known) return
  busy = true
  try {
    const r = await mutate(syncCaravan, { state: sent })
    if (!r.ok || !signedIn) return
    known = text(r.state)
    // whatever changed here while the call was away is kept, and goes up with the next call
    const now = caravanStore.get()
    const next = now === sent ? r.state : mergeCaravan(now, r.state)
    if (text(next) !== text(now)) { applying = true; try { caravanStore.set(next) } finally { applying = false } }
    if (text(next) !== known) schedule()
  } finally { busy = false }
}

export function installCaravanSync() {
  if (installed || typeof window === 'undefined') return
  installed = true
  caravanStore.subscribe(() => { if (!applying) schedule() })
  window.addEventListener('pagehide', () => { if (timer) void push() })
  const check = () => {
    const s = sessionState()
    if (!s.loaded) return
    if (s.me && !signedIn) { signedIn = true; known = ''; void push() }
    if (!s.me && signedIn) {
      signedIn = false
      if (timer) { clearTimeout(timer); timer = null }
      known = ''
      applying = true
      try { caravanStore.clear() } finally { applying = false }
    }
  }
  subscribeSession(check)
  check()
}
