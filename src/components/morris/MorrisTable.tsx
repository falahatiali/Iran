/* /games/dooz/$code: live online Twelve Men's Morris table on the arena engine. */
import { useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { fa } from '../../lib/format'
import { countStones, playerMode, type MorrisLegal, type MorrisState } from '../../lib/morris/rules'
import { createArenaTable } from '../../server/arenaApi'
import { AuthForm } from '../comments/AuthForm'
import { mutate } from '../comments/call'
import { useSession } from '../comments/session'
import '../comments/comments.css'
import { arenaErrorFa, useArenaTable } from '../arena/useArenaTable'
import { MorrisBoard } from './MorrisBoard'
import './morris.css'

const REASON_FA: Record<string, string> = {
  few_stones: 'سنگ‌های حریف به کمتر از سه رسید.',
  no_moves: 'حریف دیگر حرکتِ مجازی نداشت.',
  resign: 'با واگذاری بازی پایان یافت.',
  board_full: 'هر ۲۴ گره پر شد و بازی برابر گردید.',
  threefold: 'سه‌بار تکرار یک وضعیت: بازی برابر شد.',
  fifty_moves: '۵۰ نوبت بدون برداشتنِ سنگ: بازی برابر شد.',
}

export function MorrisTable({ code }: { code: string }) {
  const { me, loaded } = useSession()
  const go = useNavigate()
  const { view, error, offline, busy, send } = useArenaTable<MorrisState, MorrisLegal>(code, Boolean(loaded && me))
  const [selected, setSelected] = useState<number | null>(null)
  const [copied, setCopied] = useState(false)
  const [rematchBusy, setRematchBusy] = useState(false)
  const [rematchErr, setRematchErr] = useState<string | null>(null)

  const url = typeof location === 'undefined' ? '' : `${location.origin}/games/dooz/${code}`

  if (!loaded) return <div className="mr mr-stage" dir="rtl"><p className="mr-fine">در حال بارگذاری میز…</p></div>
  if (!me) {
    return (
      <div className="mr mr-stage" dir="rtl">
        <div className="mr-card">
          <h1>دوز دوازده‌سنگه · میز بازی</h1>
          <p>برای پیوستن به این میز یا تماشای آن وارد حسابت شو.</p>
          <AuthForm locale="fa" />
        </div>
      </div>
    )
  }
  if (error && !view) {
    return (
      <div className="mr mr-stage" dir="rtl">
        <div className="mr-banner is-warn">{error}</div>
        <p><Link to="/games/dooz" className="mr-btn is-quiet">بازگشت به دوز دوازده‌سنگه</Link></p>
      </div>
    )
  }
  if (!view) return <div className="mr mr-stage" dir="rtl"><p className="mr-fine">در حال اتصال به میز…</p></div>

  const st = view.state
  const mySeat = view.seat
  const legal = view.legal
  const myTurn = view.status === 'playing' && mySeat !== -1 && st.turn === mySeat

  const handleClick = (pt: number) => {
    if (!myTurn || busy) return
    if (st.phase === 'remove') {
      if (legal.some((m) => m.type === 'remove' && m.at === pt)) {
        setSelected(null)
        void send({ type: 'remove', at: pt })
      }
      return
    }
    if (st.phase === 'place') {
      if (legal.some((m) => m.type === 'place' && m.to === pt)) {
        setSelected(null)
        void send({ type: 'place', to: pt })
      }
      return
    }
    if (selected !== null && legal.some((m) => m.type === 'move' && m.from === selected && m.to === pt)) {
      const from = selected
      setSelected(null)
      void send({ type: 'move', from, to: pt })
      return
    }
    if (st.board[pt] === mySeat && legal.some((m) => m.type === 'move' && m.from === pt)) {
      setSelected(selected === pt ? null : pt)
    }
  }

  const copyLink = async () => {
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch { /* ignore */ }
  }

  const rematch = async () => {
    setRematchBusy(true); setRematchErr(null)
    const r = await mutate(createArenaTable, { game: 'morris', mode: view.mode === 'bot' ? 'bot' : 'friend', level: view.mode === 'bot' ? (view.level || 2) : undefined })
    setRematchBusy(false)
    if (r.ok) void go({ to: '/games/dooz/$code', params: { code: r.view.code } })
    else setRematchErr(arenaErrorFa(r.error))
  }

  const resultText = (() => {
    if (view.status === 'closed') return 'این میز به دلیل نبودن بازیکن بسته شد.'
    if (view.status !== 'over' || !st.result) return null
    const r = st.result
    const who = r.winner === null ? 'بازی برابر شد.' : r.winner === mySeat ? 'آفرین! تو برنده شدی.' : `${view.players[r.winner]?.name ?? 'حریف'} برنده شد.`
    return `${who} ${REASON_FA[r.reason] ?? ''}`
  })()

  return (
    <div className="mr mr-stage" dir="rtl">
      <div className="mr-topbar">
        <div>
          <p className="mr-kicker">دوز دوازده‌سنگه · میز {code}</p>
          <h1>{view.status === 'waiting' ? 'در انتظار پیوستن دوست' : view.status === 'over' ? 'پایان بازی' : myTurn ? 'نوبتِ توست' : 'نوبتِ حریف'}</h1>
        </div>
        <div className="mr-actions">
          <Link to="/games/dooz" className="mr-btn is-ghost">صفحهٔ دوز</Link>
          {view.status === 'playing' && mySeat !== -1 && (
            <button type="button" className="mr-btn is-danger" disabled={busy} onClick={() => { void send({ type: 'resign' }) }}>واگذاری</button>
          )}
        </div>
      </div>

      {offline && <div className="mr-banner is-warn">اتصال قطع شد؛ در حال تلاش دوباره…</div>}
      {(error || rematchErr) && <div className="mr-banner is-warn" role="alert">{error || rematchErr}</div>}
      {myTurn && st.phase === 'remove' && (
        <div className="mr-banner is-remove" role="status">دوز ساختی! روی یکی از سنگ‌های حریف بزن تا برداشته شود.</div>
      )}
      {resultText && (
        <div className="mr-banner" role="status">
          <p>{resultText}</p>
          <div className="mr-actions" style={{ justifyContent: 'center', marginBlockStart: '.6rem' }}>
            <button type="button" className="mr-btn" disabled={rematchBusy} onClick={() => { void rematch() }}>میز تازه</button>
            <Link to="/games/dooz" className="mr-btn is-quiet">بازگشت</Link>
          </div>
        </div>
      )}

      <div className="mr-playgrid">
        <MorrisBoard state={st} mySeat={mySeat} legal={legal} selected={selected} busy={busy || view.status !== 'playing'} onPointClick={handleClick} />

        <aside className="mr-side">
          {view.status === 'waiting' && (
            <div className="mr-invite">
              <h3>لینک دعوت برای دوستت</h3>
              <p className="mr-fine">این لینک را بفرست؛ به محض اینکه بازش کند، بازی شروع می‌شود.</p>
              <div className="mr-invite-url">{url}</div>
              <button type="button" className="mr-btn" onClick={() => { void copyLink() }}>{copied ? 'کپی شد ✓' : 'کپی لینک دعوت'}</button>
            </div>
          )}

          {([0, 1] as const).map((s) => {
            const p = view.players[s]
            const isTurn = view.status === 'playing' && st.turn === s
            const mode = playerMode(st, s)
            return (
              <div key={s} className={`mr-player${isTurn ? ' is-turn' : ''}`}>
                <div className="mr-player-head">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '.5rem', fontWeight: 800 }}>
                    <span className={`mr-dot s${s}`} /> {p ? p.name : 'منتظر حریف…'}{mySeat === s ? ' (تو)' : ''}
                  </span>
                  <span className={`mr-pill${mode === 'fly' ? ' is-fly' : ''}`}>
                    {mode === 'place' ? 'چیدن' : mode === 'fly' ? 'پرواز' : 'لغزاندن'}
                  </span>
                </div>
                <div className="mr-stats">
                  <span>در دست: <b>{fa(st.inHand[s])}</b></span>
                  <span>روی صفحه: <b>{fa(countStones(st.board, s))}</b></span>
                  <span>گرفته: <b>{fa(st.captured[s])}</b></span>
                  {p?.award != null && p.award > 0 && <span>+{fa(p.award)} امتیاز</span>}
                </div>
              </div>
            )
          })}
        </aside>
      </div>
    </div>
  )
}
