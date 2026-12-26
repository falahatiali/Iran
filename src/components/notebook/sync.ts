/* Keeps «دفتر من» in step with the account, the same way the daily games are (games/sync.ts):
 *  - on sign-in: send this browser's notes and removal marks, take back what the account holds;
 *  - while signed in: a change (a new line, a review, a removal) is sent a few seconds later;
 *  - on sign-out: this browser's copy is cleared, so a shared computer does not show the last reader's notes.
 * A guest never calls the server. The page and the highlight bar say `notebookChanged()` after they write. */
import { syncNotebook } from '../../server/membershipApi'
import { NOTEBOOK_KEY, parseNotebook, type Note } from '../../lib/notebook/notebook'
import { NOTEBOOK_EVENT, NOTEBOOK_GONE_KEY, type GoneMap } from '../../lib/notebook/sync'
import { mutate } from '../comments/call'
import { sessionState, subscribeSession } from '../comments/session'

const DELAY = 3000
let installed = false
let signedIn = false
let timer: ReturnType<typeof setTimeout> | null = null

const readGone = (): GoneMap => { try { const v: unknown = JSON.parse(localStorage.getItem(NOTEBOOK_GONE_KEY) ?? '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? (v as GoneMap) : {} } catch { return {} } }
const local = (): Note[] => { try { return parseNotebook(localStorage.getItem(NOTEBOOK_KEY)).notes } catch { return [] } }

/** tells the sync (and an open notebook page) that this browser's notes changed; `removedId` leaves a removal mark */
export function notebookChanged(removedId?: string) {
  try {
    if (removedId) localStorage.setItem(NOTEBOOK_GONE_KEY, JSON.stringify({ ...readGone(), [removedId]: Date.now() }))
    window.dispatchEvent(new CustomEvent(NOTEBOOK_EVENT, { detail: 'local' }))
  } catch { /* storage denied */ }
}

async function push() {
  timer = null
  if (!signedIn) return
  const r = await mutate(syncNotebook, { notes: local(), gone: readGone() })
  if (!r.ok || !signedIn) return
  try {
    localStorage.setItem(NOTEBOOK_KEY, JSON.stringify({ v: 1, notes: r.notes }))
    localStorage.removeItem(NOTEBOOK_GONE_KEY)
    window.dispatchEvent(new CustomEvent(NOTEBOOK_EVENT, { detail: 'account' }))
  } catch { /* storage denied */ }
}

export function installNotebookSync() {
  if (installed || typeof window === 'undefined') return
  installed = true
  window.addEventListener(NOTEBOOK_EVENT, (e) => {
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
      try { localStorage.removeItem(NOTEBOOK_KEY); localStorage.removeItem(NOTEBOOK_GONE_KEY); window.dispatchEvent(new CustomEvent(NOTEBOOK_EVENT, { detail: 'account' })) } catch { /* storage denied */ }
    }
  }
  subscribeSession(check)
  check()
}
