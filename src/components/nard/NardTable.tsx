/* The table page: the board, the dice, the two players, and what the moment asks (wait for a friend, throw, move, watch). */
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import type { ArenaView } from '../../lib/arena/types'
import { fa } from '../../lib/format'
import { pips, type Move, type Seat } from '../../lib/nard/rules'
import type { Spot } from '../../lib/nard/pieces'
import { AuthForm } from '../comments/AuthForm'
import { useSession } from '../comments/session'
import '../comments/comments.css'
import { Board, TALL, WIDE, diceLeft } from './Board'
import { Dice, OpeningDice } from './Dice'
import { setSound, soundOn } from './sound'
import { useTable } from './useTable'
import './nard.css'

const MULT = ['', '', 'مارس: بُردِ دوبرابر', 'مارسِ سنگین: بُردِ سه‌برابر']

function clock(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000))
  return `${fa(Math.floor(s / 60))}:${fa(String(s % 60).padStart(2, '0'))}`
}

/** seat 0 plays the ivory checkers, seat 1 the garnet ones */
const PIECE = ['مهرهٔ سفید', 'مهرهٔ قرمز']
const ORDINAL = ['', 'اول', 'دوم', 'سوم', 'چهارم', 'پنجم', 'ششم', 'هفتم', 'هشتم', 'نهم', 'دهم']
/** «دستِ اول», «دستِ دوم», … and plain numbers after the tenth */
export const handName = (n: number): string => `دستِ ${ORDINAL[n] ?? fa(n)}`

/** One line of the information above the board: who, with which checkers, and, for the player on turn, which hand
 * this is and that it is theirs to play. */
function Strip({ view, seat, turn }: { view: ArenaView; seat: Seat; turn: boolean }) {
  const p = view.players[seat]
  const st = view.state
  const you = view.seat === seat
  return (
    <div className={`nd-strip${turn ? ' is-turn' : ''}`} data-seat={seat}>
      <span className={`nd-swatch nd-swatch-${seat}`} aria-hidden="true" />
      <div className="nd-strip-who">
        <b>{p ? p.name : 'منتظر حریف…'}{you && ' (تو)'} <span className="nd-arrow" aria-hidden="true">←</span> <span className="nd-piece">{PIECE[seat]}</span></b>
        <small className="nd-chips">
          {p && !p.bot && (p.online || you ? <span className="nd-on">آنلاین</span> : <span className="nd-away">قطع</span>)}
          {p?.bot && <span>رایانه</span>}
          {turn && <span className="nd-chip">{handName(st.turns[seat] + 1)}</span>}
          {turn && <span className="nd-chip is-go" data-testid="nard-turn">{you ? 'نوبت توئه' : view.seat === -1 ? 'نوبت اوست' : 'نوبت حریفه'}</span>}
        </small>
      </div>
      <div className="nd-strip-n"><b>{fa(pips(st.board, seat))}</b><small>گام تا پایان</small></div>
      <div className="nd-strip-n"><b>{fa(st.board.off[seat])}<i>/۱۵</i></b><small>بیرون‌رفته</small></div>
    </div>
  )
}

/** a phone held upright gets the upright board */
function useNarrow(): boolean {
  const [narrow, setNarrow] = useState(false)
  useEffect(() => {
    const m = window.matchMedia('(max-width: 640px)')
    const on = () => setNarrow(m.matches)
    on()
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return narrow
}

function ShareBox({ code, mode }: { code: string; mode: string }) {
  const [copied, setCopied] = useState(false)
  const url = typeof location === 'undefined' ? '' : `${location.origin}/games/nard/${code}`
  const text = 'بیا تخته‌نرد بازی کنیم: '
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2200) } catch { /* the field below can be copied by hand */ }
  }
  const share = () => { void navigator.share?.({ title: 'تخته‌نرد', text, url }).catch(() => {}) }
  return (
    <div className="nd-share">
      <input readOnly value={url} onFocus={(e) => e.currentTarget.select()} aria-label="نشانی بازی" dir="ltr" />
      <div className="nd-share-row">
        <button type="button" className="nd-btn" onClick={copy}>{copied ? 'کپی شد ✓' : 'کپی نشانی'}</button>
        {typeof navigator !== 'undefined' && 'share' in navigator && <button type="button" className="nd-btn is-quiet" onClick={share}>فرستادن…</button>}
        <a className="nd-btn is-quiet" href={`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer">تلگرام</a>
        <a className="nd-btn is-quiet" href={`https://wa.me/?text=${encodeURIComponent(text + url)}`} target="_blank" rel="noopener noreferrer">واتساپ</a>
      </div>
      {mode === 'friend' && <p className="nd-fine">هر کسی که این نشانی را باز کند همین بازی را می‌بیند. نفر دوم می‌نشیند و بقیه فقط تماشا می‌کنند.</p>}
    </div>
  )
}

export function NardTable({ code }: { code: string }) {
  const { me, loaded } = useSession()
  const t = useTable(code, !!me)
  const { view } = t
  const [sel, setSel] = useState<Spot | null>(null)
  const [sound, setSoundState] = useState(true)
  const [confirmQuit, setConfirmQuit] = useState(false)
  const [tick, setTick] = useState(0)
  const [undone, setUndone] = useState(false)
  const narrow = useNarrow()
  const auto = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => setSoundState(soundOn()), [])
  useEffect(() => { const id = setInterval(() => setTick((x) => x + 1), 1000); return () => clearInterval(id) }, [])

  const playing = view?.status === 'playing'
  const myTurn = !!view && playing && view.seat !== -1 && view.state.turn === view.seat && !t.showing
  const canMove = myTurn && view!.state.phase === 'move' && !t.busy
  const canRoll = myTurn && view!.state.phase === 'roll' && !t.busy
  const legal: Move[] = useMemo(() => (canMove ? view!.legal : []), [canMove, view])
  // every die that can be played is played: the turn can be handed over (or a step taken back first)
  const canEnd = canMove && legal.length === 0
  const canUndo = canMove && view!.state.steps.length > 0
  const turnKey = view ? `${view.state.turn}:${view.state.phase}` : ''
  useEffect(() => setUndone(false), [turnKey])

  // a selection that no longer means anything is dropped
  useEffect(() => { if (sel != null && !legal.some((m) => m.from === sel)) setSel(null) }, [legal, sel])
  // a forced step (the only one there is) is played after a breath, as a good player's hand would
  useEffect(() => {
    if (auto.current) clearTimeout(auto.current)
    // (not after «غلط کردم»: the player took a step back to think, so the hand is theirs)
    if (canMove && legal.length === 1 && !undone) {
      const m = legal[0]
      auto.current = setTimeout(() => { void t.send({ type: 'move', from: m.from, to: m.to, die: m.die }, m) }, 750)
    }
    return () => { if (auto.current) clearTimeout(auto.current) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canMove, legal, undone])

  const pick = (spot: Spot) => {
    if (!canMove) return
    if (sel != null && sel !== spot && legal.some((m) => m.from === sel && m.to === spot)) { play(sel, spot); return }
    const from = legal.some((m) => m.from === spot)
    if (from) {
      // a second tap on a checker with a single way to go plays it
      const ways = legal.filter((m) => m.from === spot)
      if (sel === spot) { if (ways.length === 1) play(spot, ways[0].to); else setSel(null) } else setSel(spot)
    } else setSel(null)
  }
  const play = (from: Spot, to: Spot) => {
    // when several dice reach the same place (bearing off), the smallest that does is used
    const ways = legal.filter((m) => m.from === from && m.to === to).sort((a, b) => a.die - b.die)
    if (!ways.length) return
    setSel(null)
    void t.send({ type: 'move', from: ways[0].from, to: ways[0].to, die: ways[0].die }, ways[0])
  }

  if (!loaded) return <div className="nd nd-table" dir="rtl"><p className="nd-wait">در حال بارگیری…</p></div>
  if (!me) {
    return (
      <div className="nd nd-table" dir="rtl">
        <section className="nd-card nd-door">
          <h1>به میز نرد دعوت شده‌ای</h1>
          <p>برای نشستن سرِ بازی وارد حساب خود شو. ساختن حساب یک دقیقه هم نمی‌کشد و بعد همین نشانی تو را به همین بازی می‌آورد.</p>
          <div className="ih-c-ui ih-c-pane"><AuthForm locale="fa" compact headless /></div>
        </section>
      </div>
    )
  }
  if (t.error && !view) {
    return (
      <div className="nd nd-table" dir="rtl">
        <section className="nd-card nd-door"><h1>{t.error}</h1><p><Link to="/games/nard" className="nd-btn">بازگشت به تخته‌نرد</Link></p></section>
      </div>
    )
  }
  if (!view) return <div className="nd nd-table" dir="rtl"><p className="nd-wait">میز را آماده می‌کنم…</p></div>

  const st = view.state
  const seat = view.seat === -1 ? 0 : view.seat
  const foe = (seat === 0 ? 1 : 0) as Seat
  const left = playing && st.phase === 'move' ? st.left : []
  const msLeft = view.idleAt == null ? null : view.idleAt - (Date.now() + t.skew.current)
  void tick
  const over = view.status === 'over', closed = view.status === 'closed', waiting = view.status === 'waiting'
  const iWon = over && st.result?.winner === view.seat

  const myName = view.seat === -1 ? '' : view.players[view.seat]?.name ?? ''
  const op = t.opening
  const opNames: [string, string] = [view.players[0]?.name ?? 'بازیکن اول', view.players[1]?.name ?? 'بازیکن دوم']
  const opLine = !op ? '' : op.tie ? 'تاس‌ها برابر شد؛ دوباره می‌اندازند.'
    : op.winner == null ? 'هر بازیکن یک تاس می‌اندازد…'
      : `${opNames[op.winner]}${view.seat === op.winner ? ' (تو)' : ''} بیشتر آورد و بازی را شروع می‌کند.`
  const status = op ? 'تعیین بازیکن اول' : waiting ? 'منتظر حریف' : closed ? 'بازی بسته شد' : over ? 'بازی تمام شد'
    : view.seat === -1 ? `نوبت ${view.players[st.turn]?.name ?? ''}`
      : myTurn ? `${myName} ← نوبت توئه`
        : t.showing ? 'حریف بازی می‌کند…' : `نوبت ${view.players[st.turn]?.name ?? 'حریف'}`
  const hint = !playing || view.seat === -1 ? null
    : !myTurn ? (t.showing ? null : 'تا حریف «اتمام حرکت» را نزند، نوبت اوست.')
      : st.phase === 'roll' ? 'تاس را بریز.'
        : canEnd ? 'اگر از حرکتت راضی هستی «اتمام حرکت» را بزن؛ اگر نه، «غلط کردم».'
          : 'مهره‌ات را حرکت بده.'

  return (
    <div className="nd nd-table" dir="rtl">
      <div className="nd-top">
        <Link to="/games/nard" className="nd-back">← تخته‌نرد</Link>
        <h1 className="nd-status" aria-live="polite">{status}{op ? <small>{opLine}</small> : hint && <small>{hint}</small>}</h1>
        <button type="button" className="nd-icon" aria-pressed={sound} aria-label={sound ? 'خاموش‌کردن صدا' : 'روشن‌کردن صدا'} onClick={() => { setSound(!sound); setSoundState(!sound) }}>{sound ? '🔊' : '🔈'}</button>
      </div>

      {t.offline && <p className="nd-banner is-warn">ارتباط قطع شده است؛ دوباره وصل می‌شوم…</p>}
      {t.error && <p className="nd-banner is-warn" role="alert">{t.error} <button type="button" className="nd-link" onClick={t.clearError}>باشد</button></p>}
      {view.seat === -1 && !waiting && <p className="nd-banner">تو این بازی را تماشا می‌کنی.</p>}
      {playing && msLeft != null && msLeft < 5 * 60_000 && <p className="nd-banner is-warn">اگر تا {clock(msLeft)} دیگر حرکتی نشود، بازی بسته می‌شود.</p>}
      {t.notice && <p className="nd-banner">{t.notice}</p>}

      <div className="nd-info">
        <Strip view={view} seat={foe} turn={playing && !op && st.turn === foe} />
        <Strip view={view} seat={seat as Seat} turn={playing && !op && st.turn === seat} />
      </div>
      <div className="nd-stage" dir="ltr">
        <Board viewer={seat as Seat} pieces={t.pieces} legal={legal} selected={sel} moving={t.moving} onSpot={pick} onOff={() => sel != null && play(sel, 'off')} tall={narrow} />
        <div className="nd-dice-wrap" hidden={!!op} style={{ ['--dice-x' as string]: diceLeft(narrow ? TALL : WIDE) }}>
          <Dice show={t.dice} left={left} canRoll={canRoll} onClick={() => void t.send({ type: 'roll' })} />
        </div>
        {op && (
          <div className="nd-open" dir="rtl" role="status">
            <h2>تعیین بازیکن اول</h2>
            <OpeningDice dice={op.dice} throwKey={op.key} names={opNames} winner={op.winner} />
            <p>{opLine}</p>
          </div>
        )}
        {waiting && (
          <div className="nd-veil" dir="rtl">
            <div className="nd-card">
              <h2>{view.seat === 0 ? 'منتظر دوستت هستیم' : 'میز آماده است'}</h2>
              {view.canJoin ? <p>در حال نشستن سرِ بازی…</p> : <>
                <p>این نشانی را برای دوستت بفرست. هر جای دنیا که باشد، با باز کردنش به همین بازی می‌آید.</p>
                <ShareBox code={code} mode={view.mode} />
                {msLeft != null && <p className="nd-fine">اگر تا {clock(msLeft)} دیگر کسی نیاید، میز بسته می‌شود.</p>}
              </>}
            </div>
          </div>
        )}
        {(over || closed) && (
          <div className="nd-veil" dir="rtl">
            <div className="nd-card nd-result">
              {over ? <>
                <h2>{view.seat === -1 ? `${view.players[st.result!.winner]?.name} برد` : iWon ? 'بردی!' : 'این بار نشد'}</h2>
                <p>
                  {st.result?.how === 'resign' ? (view.endReason === 'timeout' ? 'حریف از بازی رفت و بازی به نفع باقی‌مانده تمام شد.' : 'یکی از دو بازیکن بازی را واگذار کرد.') : 'همهٔ مهره‌های برنده بیرون رفت.'}
                  {st.result && st.result.mult > 1 && st.result.how === 'bear' ? ` ${MULT[st.result.mult]}.` : ''}
                </p>
                {view.seat !== -1 && view.players[view.seat]?.award != null && (
                  <p className="nd-award">{(view.players[view.seat]!.award ?? 0) > 0 ? <>+{fa(view.players[view.seat]!.award!)} امتیاز</> : 'این بازی امتیازی نداشت'}</p>
                )}
                {view.seat !== -1 && view.players[view.seat]?.award === 0 && iWon && <p className="nd-fine">امتیاز بردن از رایانه در روز سقف دارد و برابر یک حریف در روز هم همین‌طور؛ نتیجه در کارنامه ثبت شد.</p>}
              </> : <>
                <h2>این بازی بسته شد</h2>
                <p>پانزده دقیقه کسی در بازی نبود، برای همین بسته شد.</p>
              </>}
              <p className="nd-actions"><Link to="/games/nard" className="nd-btn">بازی تازه</Link><Link to="/games/nard" hash="jadval" className="nd-btn is-quiet">جدول امتیاز</Link></p>
            </div>
          </div>
        )}
      </div>

      {playing && view.seat !== -1 && <>
        <div className="nd-controls">
          <div className="nd-controls-main">
            {myTurn && st.phase === 'roll'
              ? <button type="button" className={`nd-btn nd-go${canRoll ? ' is-pulse' : ''}`} disabled={!canRoll} onClick={() => void t.send({ type: 'roll' })}>تاس بریز</button>
              : <button type="button" className={`nd-btn nd-go${canEnd ? ' is-pulse' : ''}`} disabled={!canEnd} onClick={() => void t.send({ type: 'end' })}>اتمام حرکت ✓</button>}
            <button type="button" className="nd-btn nd-undo" disabled={!canUndo} title="حرکت آخر را برمی‌گرداند" onClick={() => { setUndone(true); setSel(null); void t.send({ type: 'undo' }) }}>↩ غلط کردم</button>
          </div>
        </div>
        <div className="nd-actions nd-extra">
          {!confirmQuit ? <button type="button" className="nd-btn is-quiet is-small" onClick={() => setConfirmQuit(true)}>واگذار می‌کنم</button>
            : <span className="nd-confirm">مطمئنی؟ <button type="button" className="nd-btn is-small" onClick={() => { setConfirmQuit(false); void t.send({ type: 'resign' }) }}>بله، واگذار</button> <button type="button" className="nd-btn is-quiet is-small" onClick={() => setConfirmQuit(false)}>نه</button></span>}
        </div>
      </>}
      {playing && view.mode === 'friend' && view.seat !== -1 && <details className="nd-more"><summary>نشانی بازی برای دوست</summary><ShareBox code={code} mode={view.mode} /></details>}

      {/* the same moves for keyboards and screen readers */}
      {canMove && (
        <ul className="nd-sr" aria-label="حرکت‌های مجاز">
          {legal.map((m) => (
            <li key={`${m.from}-${m.to}-${m.die}`}><button type="button" onClick={() => void t.send({ type: 'move', from: m.from, to: m.to, die: m.die }, m)}>
              {m.from === 'bar' ? 'از میانه' : `از خانهٔ ${fa(seat === 0 ? m.from : 25 - m.from)}`} {m.to === 'off' ? 'بیرون' : `به خانهٔ ${fa(seat === 0 ? m.to : 25 - m.to)}`} با {fa(m.die)}
            </button></li>
          ))}
        </ul>
      )}
    </div>
  )
}
