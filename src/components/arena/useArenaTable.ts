/* Shared live-table hook for arena games (Twelve Men's Morris, Live Moshaereh).
 * Keeps one long-polling request open (waitArenaTable), refreshes immediately when returning to the tab,
 * tracks server clock skew for accurate countdowns, and translates every server error code to Persian. */
import { useCallback, useEffect, useRef, useState } from 'react'
import type { ArenaView } from '../../lib/arena/types'
import { actArenaTable, getArenaTable, openArenaTable, waitArenaTable } from '../../server/arenaApi'
import { mutate } from '../comments/call'

export function arenaErrorFa(code: string): string {
  switch (code) {
    case 'unauthorized': return 'برای نشستن سر میز، اول وارد حسابت شو.'
    case 'blocked': return 'این حساب بسته شده است.'
    case 'not_found': return 'این میز وجود ندارد یا پیش‌تر پاک شده است.'
    case 'game_closed': return 'این میز دیگر باز نیست.'
    case 'game_over': return 'این بازی تمام شده است.'
    case 'forbidden': return 'تو روی این میز نمی‌نشینی؛ فقط تماشاگر هستی.'
    case 'not_your_turn': return 'الان نوبتِ حریف است.'
    case 'bad_phase': return 'الان وقتِ این کار نیست.'
    case 'illegal_move': return 'این حرکت مجاز نیست.'
    case 'too_many_games': return 'شش میز باز داری؛ یکی را تمام کن تا تازه بسازی.'
    case 'too_many_requests': return 'کمی آهسته‌تر؛ یک لحظه صبر کن و دوباره بزن.'
    case 'verse_not_found': return 'این بیت در گنجینهٔ شعرهای سایت پیدا نشد؛ از پیشنهادها یا جستجو کمک بگیر.'
    case 'wrong_letter': return 'حرفِ آغاز این بیت با حرفِ خواسته‌شده یکی نیست.'
    case 'verse_already_used': return 'این بیت پیش‌تر در همین بازی خوانده شده است.'
    case 'invalid_input': return 'ورودی درست نیست.'
    default: return 'خطایی پیش آمد؛ یک بار دیگر امتحان کن.'
  }
}

const FATAL = new Set(['not_found', 'unauthorized', 'blocked'])
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

export function useArenaTable<S, L>(code: string, enabled: boolean) {
  const [view, setView] = useState<ArenaView<S, L> | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [offline, setOffline] = useState(false)
  const [busy, setBusy] = useState(false)
  const [skew, setSkew] = useState(0)
  const latest = useRef<ArenaView<S, L> | null>(null)
  const gone = useRef(false)

  const ingest = useCallback((v: ArenaView<unknown, unknown>) => {
    const typed = v as ArenaView<S, L>
    setSkew(typed.now - Date.now())
    if (latest.current && typed.version < latest.current.version) return
    latest.current = typed
    setView(typed)
  }, [])

  useEffect(() => {
    if (!enabled) return
    gone.current = false
    let stop = false
    ;(async () => {
      const first = await mutate(openArenaTable, { code })
      if (stop) return
      if (!first.ok) { setError(arenaErrorFa(first.error)); return }
      ingest(first.view)
      let fails = 0
      while (!stop) {
        const cur = latest.current
        if (!cur || cur.status === 'over' || cur.status === 'closed') break
        try {
          const res = await waitArenaTable({ data: { code, version: cur.version } })
          if (stop) break
          if (res.ok) { fails = 0; setOffline(false); if (res.moved) ingest(res.view) }
          else if (FATAL.has(res.error)) { setError(arenaErrorFa(res.error)); break }
          else { fails++; await sleep(Math.min(8000, 900 * fails)) }
        } catch {
          fails++; setOffline(true); await sleep(Math.min(8000, 900 * fails))
        }
      }
    })()
    const back = () => {
      if (document.visibilityState !== 'visible' || stop) return
      void getArenaTable({ data: { code } }).then((r) => { if (r.ok) ingest(r.view) }).catch(() => {})
    }
    document.addEventListener('visibilitychange', back)
    return () => { stop = true; gone.current = true; document.removeEventListener('visibilitychange', back) }
  }, [code, enabled, ingest])

  const refreshNow = useCallback(async () => {
    const r = await getArenaTable({ data: { code } }).catch(() => null)
    if (r && r.ok) ingest(r.view)
  }, [code, ingest])

  const send = useCallback(async (action: Record<string, unknown>): Promise<boolean> => {
    if (!latest.current || busy) return false
    setBusy(true); setError(null)
    const res = await mutate(actArenaTable, { code, action })
    setBusy(false)
    if (res.ok) { ingest(res.view); return true }
    setError(arenaErrorFa(res.error))
    await refreshNow()
    return false
  }, [busy, code, ingest, refreshNow])

  return { view, error, offline, busy, skew, send, refreshNow, clearError: () => setError(null) }
}
