/* Keeps this browser's passport in step with the account, the same way the reading shelf does (account/sync.ts):
 *  - on sign-in: send every local stamp, take back the account's whole passport (a union: nothing is lost);
 *  - while signed in: new local stamps are sent a few seconds later;
 *  - on sign-out: the local copy is cleared, so a shared computer does not show the last reader's passport.
 * An anonymous reader never calls the server. */
import { syncPassport } from '../../server/passportApi'
import { passportStore } from '../../lib/passport/store'
import { toRecords, type StampRecord } from '../../lib/passport/state'
import { mutate } from '../comments/call'
import { sessionState, subscribeSession } from '../comments/session'
import { medalStore, refreshMedals } from '../medals/medalStore'

const BATCH = 500
const DELAY = 3000

let installed = false
let signedIn = false
let applying = false
let sent = new Set<string>()
let timer: ReturnType<typeof setTimeout> | null = null

function apply(records: StampRecord[]) {
  applying = true
  try { passportStore.merge(records) } finally { applying = false }
  sent = new Set(records.map((r) => r.id))
}

async function push(records: StampRecord[]): Promise<boolean> {
  for (let i = 0; i === 0 || i < records.length; i += BATCH) {
    const r = await mutate(syncPassport, { stamps: records.slice(i, i + BATCH) })
    if (!r.ok) return false
    if (i + BATCH >= records.length) { apply(r.stamps as StampRecord[]); void refreshMedals() }
  }
  return true
}

async function flush() {
  timer = null
  if (!signedIn) return
  const fresh = toRecords(passportStore.read()).filter((r) => !sent.has(r.id))
  if (fresh.length) await push(fresh)
}

export function installPassportSync() {
  if (installed || typeof window === 'undefined') return
  installed = true
  passportStore.subscribe(() => {
    if (applying || !signedIn || timer) return
    timer = setTimeout(() => void flush(), DELAY)
  })
  window.addEventListener('pagehide', () => { if (timer) { clearTimeout(timer); void flush() } })
  const check = () => {
    const s = sessionState()
    if (!s.loaded) return
    if (s.me && !signedIn) { signedIn = true; void push(toRecords(passportStore.read())) }
    if (!s.me && signedIn) {
      signedIn = false
      if (timer) { clearTimeout(timer); timer = null }
      sent = new Set()
      applying = true
      try { passportStore.clear() } finally { applying = false }
      medalStore.clear()
    }
  }
  subscribeSession(check)
  check()
}
