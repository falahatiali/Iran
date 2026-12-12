/* Keeps this browser's daily games in step with the account, the same way the passport does (passport/sync.ts):
 *  - on sign-in: send every local day, take back all the account holds (the fuller record of each day wins);
 *  - while signed in: a day that changes is sent a few seconds later;
 *  - on sign-out: the local copy is cleared, so a shared computer does not show the last reader's games.
 * An anonymous reader never calls the server. */
import { syncGames } from '../../server/gamesApi'
import { EMPTY_STATE, type ChistanState } from '../../lib/chistan/game'
import { keysOf, mergeRecords, sizeOf, toChistanState, toQuizState, unseen, type GameRecord } from '../../lib/games/record'
import { progressStore } from '../../lib/progress/store'
import { quizStore } from '../../lib/retention/quizStore'
import { mutate } from '../comments/call'
import { sessionState, subscribeSession } from '../comments/session'

const DELAY = 3000

let installed = false
let signedIn = false
let applying = false
let sent = new Set<string>()
let timer: ReturnType<typeof setTimeout> | null = null

const local = (): GameRecord => ({ chistan: progressStore().get<ChistanState>('chistan', EMPTY_STATE).days ?? {}, quiz: quizStore.read().days })

function apply(account: GameRecord) {
  const mine = local()
  // on a tie the account's record stands (it was there first)
  const merged = mergeRecords(account, mine)
  applying = true
  try {
    if (JSON.stringify(merged.chistan) !== JSON.stringify(mine.chistan)) progressStore().set('chistan', toChistanState(merged.chistan))
    if (JSON.stringify(merged.quiz) !== JSON.stringify(mine.quiz)) quizStore.write(toQuizState(merged.quiz))
  } finally { applying = false }
  sent = keysOf(merged)
}

async function push(record: GameRecord): Promise<boolean> {
  const r = await mutate(syncGames, { record })
  if (!r.ok) return false
  apply(r.record)
  return true
}

async function flush() {
  timer = null
  if (!signedIn) return
  const fresh = unseen(local(), sent)
  if (sizeOf(fresh)) await push(fresh)
}

export function installGameSync() {
  if (installed || typeof window === 'undefined') return
  installed = true
  const changed = () => {
    if (applying || !signedIn || timer) return
    timer = setTimeout(() => void flush(), DELAY)
  }
  progressStore().subscribe((key) => { if (key === 'chistan') changed() })
  quizStore.subscribe(changed)
  window.addEventListener('pagehide', () => { if (timer) { clearTimeout(timer); void flush() } })
  const check = () => {
    const s = sessionState()
    if (!s.loaded) return
    if (s.me && !signedIn) { signedIn = true; void push(local()) }
    if (!s.me && signedIn) {
      signedIn = false
      if (timer) { clearTimeout(timer); timer = null }
      sent = new Set()
      applying = true
      try { progressStore().set('chistan', EMPTY_STATE); quizStore.clear() } finally { applying = false }
    }
  }
  subscribeSession(check)
  check()
}
