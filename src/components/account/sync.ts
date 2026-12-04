/* Keeps the browser's reading progress and hearts in step with the account. The browser side is the shared
 * progress store (lib/progress/store), seen through lib/progress/shelf.
 *  - on sign-in: push everything local, take back the merged list (the server keeps the furthest point);
 *  - while signed in: local writes are pushed a few seconds later, in one batch;
 *  - on sign-out: local copies are cleared, so a shared computer does not show the last reader's shelf. */
import { logout } from '../../server/commentsApi'
import { setFavorite, syncFavorites, syncReading } from '../../server/libraryApi'
import { favoriteShelf as favoriteStore, readingShelf as readingStore, type ProgressEntry } from '../../lib/progress/shelf'
import { mutate } from '../comments/call'
import { broadcastAuth, sessionState, setSession, subscribeSession } from '../comments/session'

let installed = false
let signedIn = false
let applying = false
const dirty = new Set<string>()
let timer: ReturnType<typeof setTimeout> | null = null

function applyServer(items: ProgressEntry[]) {
  applying = true
  try { readingStore.merge(items) } finally { applying = false }
}

async function mergeAll() {
  const local = readingStore.all()
  // the server takes 100 per call; the last answer is the whole merged list
  for (let i = 0; i === 0 || i < local.length; i += 100) {
    const r = await mutate(syncReading, { entries: local.slice(i, i + 100) })
    if (!r.ok) break
    if (i + 100 >= local.length) applyServer(r.items)
  }
  const f = await mutate(syncFavorites, { slugs: favoriteStore.all() })
  if (f.ok) { applying = true; try { favoriteStore.replaceAll(f.figures.map((x) => x.slug)) } finally { applying = false } }
}

async function flush() {
  timer = null
  if (!signedIn || !dirty.size) return
  const entries = [...dirty].map((k) => readingStore.get(k)).filter((e): e is ProgressEntry => !!e)
  dirty.clear()
  const r = await mutate(syncReading, { entries })
  if (!r.ok && r.error !== 'unauthorized') entries.forEach((e) => dirty.add(e.key)) // try again with the next change
}

export function installAccountSync() {
  if (installed || typeof window === 'undefined') return
  installed = true
  let known = readingStore.all()
  readingStore.subscribe(() => {
    const now = readingStore.all()
    if (!applying) {
      const before = new Map(known.map((e) => [e.key, e]))
      for (const e of now) { const b = before.get(e.key); if (!b || b.percent !== e.percent || b.updatedAt !== e.updatedAt) dirty.add(e.key) }
      if (signedIn && dirty.size && !timer) timer = setTimeout(() => void flush(), 4000)
    }
    known = now
  })
  window.addEventListener('pagehide', () => { if (dirty.size) void flush() })
  const check = () => {
    const s = sessionState()
    if (!s.loaded) return
    const now = !!s.me
    if (now && !signedIn) { signedIn = true; void mergeAll() }
    if (!now && signedIn) signedIn = false
  }
  subscribeSession(check)
  check()
}

/** heart a figure: always local; also on the account when signed in */
export async function toggleFavorite(slug: string, on: boolean) {
  favoriteStore.set(slug, on)
  if (sessionState().me) {
    const r = await mutate(setFavorite, { slug, on })
    if (!r.ok && r.error !== 'unauthorized') { favoriteStore.set(slug, !on); return false }
  }
  return true
}

export async function signOut() {
  if (timer) { clearTimeout(timer); timer = null }
  await flush().catch(() => undefined) // nothing read on this device is lost by signing out
  const r = await mutate(logout, undefined as never)
  if (!r.ok) return false
  signedIn = false
  dirty.clear()
  applying = true
  try { readingStore.clear(); favoriteStore.replaceAll([]) } finally { applying = false }
  setSession({ me: null })
  broadcastAuth()
  return true
}
