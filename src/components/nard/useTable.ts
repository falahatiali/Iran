/* The live side of a table: opens it, keeps one waiting request out so a move on the other side arrives within a
 * moment, and turns what arrives into a show: the other player's dice are thrown, their checkers slide one by one.
 * The server's table is always the truth; the pieces on the screen are only a picture of it that is brought back in
 * line after every show, so a missed event or a dropped connection can cost a jump, never a wrong board. */
import { useCallback, useEffect, useRef, useState } from 'react'
import type { ArenaView } from '../../lib/arena/types'
import { openingFresh } from '../../lib/nard/game'
import { boardOf, moveOne, piecesOf, sameBoard, undoOne, type Piece } from '../../lib/nard/pieces'
import { startBoard, type Move } from '../../lib/nard/rules'
import { actArenaTable, getArenaTable, openArenaTable, waitArenaTable } from '../../server/arenaApi'
import { mutate } from '../comments/call'
import type { DiceShow } from './Dice'
import { sounds } from './sound'

export const ERRORS: Record<string, string> = {
  not_your_turn: 'نوبت تو نیست.',
  bad_phase: 'الان نمی‌شود این کار را کرد.',
  illegal_move: 'این حرکت مجاز نیست.',
  nothing_to_undo: 'چیزی برای برگرداندن نیست.',
  must_play: 'هنوز تاسی داری که باید بازی کنی.',
  game_over: 'این بازی تمام شده است.',
  game_closed: 'این بازی بسته شده است.',
  forbidden: 'تو در این بازی نیستی.',
  not_found: 'بازی‌ای با این نشانی پیدا نشد.',
  too_many_requests: 'کمی آهسته‌تر. چند لحظهٔ دیگر دوباره بزن.',
  too_many_games: 'بازی‌های باز تو زیاد است. یکی را تمام کن یا چند دقیقه صبر کن.',
  unauthorized: 'برای بازی باید وارد حساب خود شوی.',
  blocked: 'این حساب بسته شده است.',
  network: 'به سرور نرسیدم. اینترنت را ببین.',
  csrf: 'نشست تو تازه شد. یک بار دیگر بزن.',
}
export const say = (code: string) => ERRORS[code] ?? 'کار پیش نرفت. دوباره بزن.'
const FATAL = new Set(['not_found', 'unauthorized', 'blocked', 'forbidden'])
/** the opening throw on show: one die for each player; `winner` is set once the higher one is known, `tie` when they match */
export interface OpeningShow { dice: [number, number]; key: number; tie: boolean; winner: 0 | 1 | null }

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

export function useTable(code: string, enabled: boolean) {
  const [shown, setShown] = useState<ArenaView | null>(null)
  const [pieces, setPieces] = useState<Piece[]>([])
  const [dice, setDice] = useState<DiceShow>({ values: null, key: 0, rolling: false })
  const [moving, setMoving] = useState<ReadonlySet<string>>(new Set())
  const [notice, setNotice] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [offline, setOffline] = useState(false)
  const [busy, setBusy] = useState(false)
  const [showing, setShowing] = useState(false)
  const [opening, setOpening] = useState<OpeningShow | null>(null)

  const latest = useRef<ArenaView | null>(null)
  const piecesRef = useRef<Piece[]>([])
  const seq = useRef(-1)
  const selfMoves = useRef(0)
  const queue = useRef<ArenaView[]>([])
  const draining = useRef(false)
  const throws = useRef(0)
  const skew = useRef(0)
  const gone = useRef(false)
  const openingDone = useRef(false)
  /** the steps shown since the turn's throw, newest last, so «غلط کردم» can put the last checker back where it stood */
  const stepsShown = useRef<{ seat: 0 | 1; from: number | 'bar'; to: number | 'off'; hit: boolean }[]>([])

  const setP = (p: Piece[]) => { piecesRef.current = p; setPieces(p) }
  const lastThrow = (v: ArenaView): [number, number] | null => {
    for (let i = v.state.events.length - 1; i >= 0; i--) { const e = v.state.events[i]; if (e.kind === 'roll' || e.kind === 'open') return e.dice }
    return null
  }

  const snap = (v: ArenaView) => {
    setP(piecesOf(v.state.board))
    // a table still waiting for its second player has had no throw yet; the first throw is shown when play begins
    const d = v.status === 'waiting' ? null : lastThrow(v)
    setDice({ values: d, key: 0, rolling: false })
    // (-1 until the opening has been shown, so that it is not skipped when the table fills)
    seq.current = v.status === 'waiting' && !openingDone.current ? -1 : v.state.seq
  }

  const play = async (v: ArenaView) => {
    const st = v.state
    const fresh = !openingDone.current && v.status === 'playing' && openingFresh(v.state)
    if (fresh) {
      // a new table is shown from its very first position: the throw for the first move, then every move made since
      openingDone.current = true
      setP(piecesOf(startBoard())); seq.current = 0; selfMoves.current = 0
      setDice({ values: null, key: 0, rolling: false })
      setShown({ ...v, state: { ...v.state, board: startBoard(), turns: [0, 0], phase: 'move', dice: [], left: [], start: null, steps: [] }, legal: [] })
    } else if (v.status !== 'waiting') openingDone.current = true
    const events = seq.current < 0 ? [] : st.events.filter((e) => e.n > seq.current)
    const gap = events.length > 0 && events[0].n > seq.current + 1
    if (seq.current < 0 || gap || events.length > 40) { snap(v); selfMoves.current = 0; stepsShown.current = [] }
    else {
      for (const e of events) {
        if (gone.current) return
        if (e.kind === 'open') {
          // «تعیین بازیکن اول»: each player throws one die; the higher starts (a tie is thrown again), then the game begins
          const [x, y] = e.dice
          setDice({ values: null, key: 0, rolling: false })
          setOpening({ dice: e.dice, key: ++throws.current, tie: x === y, winner: null }); sounds.dice(); await sleep(1900)
          if (gone.current) return
          setOpening({ dice: e.dice, key: throws.current, tie: x === y, winner: x === y ? null : x > y ? 0 : 1 }); await sleep(x === y ? 1500 : 2000)
          setOpening(null)
          if (x !== y) { setDice({ values: e.dice, key: ++throws.current, rolling: false }); sounds.dice(); await sleep(1100) }
        }
        else if (e.kind === 'roll') {
          stepsShown.current = []
          if (e.seat !== v.seat) await sleep(650)
          setDice({ values: e.dice, key: ++throws.current, rolling: false }); sounds.dice(); await sleep(1250)
        } else if (e.kind === 'move') {
          stepsShown.current.push({ seat: e.seat, from: e.from, to: e.to, hit: e.hit })
          if (e.seat === v.seat && selfMoves.current > 0) { selfMoves.current--; continue }
          const r = moveOne(piecesRef.current, e.seat, e)
          if (!r) { snap(v); break }
          setP(r.pieces); setMoving(new Set(r.moved)); if (e.hit) sounds.hit(); else sounds.knock()
          await sleep(e.hit ? 520 : 420)
        } else if (e.kind === 'undo') {
          // the last step is taken back: that checker goes where it stood, and a checker it hit comes back from the bar
          const last = stepsShown.current.pop()
          const r = last ? undoOne(piecesRef.current, last.seat, last) : null
          if (!r) { snap(v); stepsShown.current = []; break }
          setP(r.pieces); setMoving(new Set(r.moved)); sounds.knock()
          await sleep(380)
        } else if (e.kind === 'end') {
          stepsShown.current = []
          // the other player has handed the turn over: a small chime says it is yours
          if (v.seat !== -1 && e.seat !== v.seat) sounds.turn()
        } else if (e.kind === 'pass') {
          stepsShown.current = []
          setNotice(e.seat === v.seat ? 'حرکتی نداشتی؛ نوبت به حریف رسید.' : 'حریف حرکتی نداشت؛ نوبت توست.')
          await sleep(1500); setNotice(null)
        }
      }
      seq.current = st.seq
      if (!sameBoard(boardOf(piecesRef.current), st.board)) setP(piecesOf(st.board))
    }
    setMoving(new Set())
    setDice((d) => ({ ...d, rolling: false }))
    setShown(v)
    if (v.status === 'over' && v.seat !== -1 && st.result) (st.result.winner === v.seat ? sounds.win : sounds.lose)()
  }

  const drain = async () => {
    if (draining.current) return
    draining.current = true
    setShowing(true)
    try {
      while (queue.current.length && !gone.current) await play(queue.current.shift()!)
    } finally { draining.current = false; setShowing(false) }
  }

  const ingest = useCallback((v: ArenaView) => {
    if (latest.current && v.version < latest.current.version) return
    if (latest.current && v.version === latest.current.version && v.status === latest.current.status) { skew.current = v.now - Date.now(); return }
    latest.current = v
    skew.current = v.now - Date.now()
    queue.current.push(v)
    void drain()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!enabled) return
    gone.current = false
    let stop = false
    void (async () => {
      const first = await mutate(openArenaTable, { code })
      if (stop) return
      if (!first.ok) { setError(say(first.error)); return }
      ingest(first.view)
      let fails = 0
      while (!stop) {
        const cur = latest.current
        if (!cur || cur.status === 'over' || cur.status === 'closed') break
        try {
          const res = await waitArenaTable({ data: { code, version: cur.version } })
          if (stop) break
          if (res.ok) { fails = 0; setOffline(false); if (res.moved) ingest(res.view) }
          else if (FATAL.has(res.error)) { setError(say(res.error)); break }
          else { fails++; await sleep(Math.min(8000, 900 * fails)) }
        } catch {
          fails++; setOffline(true); await sleep(Math.min(8000, 900 * fails))
        }
      }
    })()
    // coming back to the tab (a phone that slept): ask at once, do not wait for the next turn of the loop
    const back = () => {
      if (document.visibilityState !== 'visible' || stop) return
      void getArenaTable({ data: { code } }).then((r) => { if (r.ok) ingest(r.view) }).catch(() => {})
    }
    document.addEventListener('visibilitychange', back)
    return () => { stop = true; gone.current = true; document.removeEventListener('visibilitychange', back) }
  }, [code, enabled, ingest])

  /** one action by the player; `optimistic` slides the checker at once */
  const send = useCallback(async (action: Record<string, unknown>, move?: Move) => {
    const cur = latest.current
    if (!cur || busy || draining.current) return
    setBusy(true); setError(null)
    if (move && cur.seat !== -1) {
      const r = moveOne(piecesRef.current, cur.seat, move)
      if (r) { selfMoves.current++; setP(r.pieces); setMoving(new Set(r.moved)); sounds.knock() }
    }
    if (action.type === 'roll') { setDice((d) => ({ ...d, rolling: true })); sounds.dice() }
    const res = await mutate(actArenaTable, { code, action })
    setBusy(false)
    if (res.ok) ingest(res.view)
    else {
      selfMoves.current = 0
      setError(say(res.error)); setDice((d) => ({ ...d, rolling: false }))
      const r = await getArenaTable({ data: { code } }).catch(() => null)
      if (r && r.ok) { latest.current = null; ingest(r.view) }
    }
  }, [busy, code, ingest])

  return { view: shown, pieces, dice, opening, moving, notice, error, offline, busy, showing, send, skew, clearError: () => setError(null) }
}
