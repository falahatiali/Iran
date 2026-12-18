/* /games/dooz: Twelve Men's Morris landing, instant solo practice vs bot (with undo),
 * and online arena lobby (friend link, random opponent, ranked bot, standings). */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { type Board3, type MyGame, type Standing } from '../../lib/arena/types'
import { fa } from '../../lib/format'
import { logStep } from '../../lib/featureSteps'
import { startGamePlay, type GamePlayHandle } from '../../lib/games/track'
import { playMorrisBotTurn } from '../../lib/morris/ai'
import {
  actMorris, countStones, legalMorrisMoves, newMorrisGame, playerMode, type MorrisState,
} from '../../lib/morris/rules'
import { MORRIS_RULES, MORRIS_STORY } from '../../data/morris/story'
import { createArenaTable, getArenaLobby, queueArena, queueArenaLeave, queueArenaStatus } from '../../server/arenaApi'
import { AuthForm } from '../comments/AuthForm'
import { mutate } from '../comments/call'
import { useSession } from '../comments/session'
import '../comments/comments.css'
import { arenaErrorFa } from '../arena/useArenaTable'
import { MorrisBoard } from './MorrisBoard'
import './morris.css'

const LEVELS = [
  { level: 1, name: 'تازه‌کار', text: 'برای یادگرفتن حرکت‌ها و دوزها.' },
  { level: 2, name: 'میانه', text: 'دوزهایت را می‌بندد و دنبال فرصت می‌گردد.' },
  { level: 3, name: 'استاد', text: 'چند حرکت جلوتر را می‌خواند و سخت است.' },
] as const

const REASON_FA: Record<string, string> = {
  few_stones: 'سنگ‌های حریف به کمتر از سه رسید.',
  no_moves: 'حریف دیگر حرکتِ مجازی نداشت.',
  resign: 'با واگذاریِ بازی پایان یافت.',
  board_full: 'هر ۲۴ گره پر شد و بازی برابر گردید.',
  threefold: 'سه‌بار تکرار یک وضعیت: بازی برابر شد.',
  fifty_moves: '۵۰ نوبت بدون برداشتنِ سنگ: بازی برابر شد.',
}

function modeLabel(m: 'place' | 'move' | 'fly'): string {
  if (m === 'place') return 'چیدن سنگ'
  if (m === 'fly') return 'پرواز (۳ سنگ)'
  return 'لغزاندن'
}

function StandingsTable({ rows }: { rows: Standing[] }) {
  if (!rows.length) return <p className="mr-fine">هنوز کسی امتیاز نگرفته است. نخستین نفر باش.</p>
  return (
    <div className="mr-tablewrap">
      <table className="mr-standings">
        <thead><tr><th>#</th><th>بازیکن</th><th>عنوان</th><th>امتیاز</th><th>برد</th><th>بازی</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.rank} className={r.me ? 'is-me' : undefined}>
              <td>{r.rank <= 3 ? ['🥇', '🥈', '🥉'][r.rank - 1] : fa(r.rank)}</td>
              <td>{r.name}{r.me && <i> (تو)</i>}</td>
              <td>{r.title}</td>
              <td><b>{fa(r.points)}</b></td>
              <td>{fa(r.wins)}</td>
              <td>{fa(r.games)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function MorrisLanding() {
  const { me, loaded } = useSession()
  const go = useNavigate()
  const [board, setBoard] = useState<Board3 | null>(null)
  const [active, setActive] = useState<MyGame[]>([])
  const [counts, setCounts] = useState<{ playing: number; waiting: number } | null>(null)
  const [tab, setTab] = useState<'week' | 'all'>('week')
  const [level, setLevel] = useState<1 | 2 | 3>(2)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [line, setLine] = useState<number | null>(null)
  const poll = useRef<ReturnType<typeof setInterval> | null>(null)

  // Instant local solo game vs bot (works with or without sign-in, includes full undo stack)
  const [solo, setSolo] = useState<MorrisState>(() => newMorrisGame(0))
  const [history, setHistory] = useState<MorrisState[]>([])
  const [selected, setSelected] = useState<number | null>(null)
  const [botThinking, setBotThinking] = useState(false)
  const botTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const soloPlay = useRef<GamePlayHandle | null>(null)

  const refresh = useCallback(() => {
    void getArenaLobby({ data: { game: 'morris' } }).then((r) => {
      if (!r.ok) return
      setBoard(r.board); setActive(r.active); setCounts(r.counts)
    }).catch(() => {})
  }, [])
  useEffect(() => { if (loaded) refresh() }, [loaded, me, refresh])
  useEffect(() => () => {
    if (poll.current) clearInterval(poll.current)
    if (botTimer.current) clearTimeout(botTimer.current)
  }, [])

  // Trigger async bot reply when solo.turn === 1 so UI never freezes
  useEffect(() => {
    if (solo.phase === 'over' || solo.turn !== 1) return
    setBotThinking(true)
    botTimer.current = setTimeout(() => {
      setSolo((cur) => (cur.phase !== 'over' && cur.turn === 1 ? playMorrisBotTurn(cur, 1, level) : cur))
      setBotThinking(false)
    }, 260)
    return () => { if (botTimer.current) clearTimeout(botTimer.current) }
  }, [solo, level])

  const soloLegal = useMemo(() => legalMorrisMoves(solo, 0), [solo])

  const handleSoloClick = (pt: number) => {
    if (botThinking || solo.phase === 'over' || solo.turn !== 0) return
    if (solo.phase === 'remove') {
      if (soloLegal.some((m) => m.type === 'remove' && m.at === pt)) {
        setHistory((h) => [...h, solo])
        setSolo(actMorris(solo, 0, { type: 'remove', at: pt }))
        setSelected(null)
      }
      return
    }
    if (solo.phase === 'place') {
      if (soloLegal.some((m) => m.type === 'place' && m.to === pt)) {
        if (solo.turns[0] === 0) {
          logStep('morris', 'solo-start', { level })
          soloPlay.current = startGamePlay({ gameId: 'dooz', mode: 'bot', level })
        }
        setHistory((h) => [...h, solo])
        setSolo(actMorris(solo, 0, { type: 'place', to: pt }))
        setSelected(null)
      }
      return
    }
    // move / fly
    if (selected !== null && soloLegal.some((m) => m.type === 'move' && m.from === selected && m.to === pt)) {
      setHistory((h) => [...h, solo])
      setSolo(actMorris(solo, 0, { type: 'move', from: selected, to: pt }))
      setSelected(null)
      return
    }
    if (solo.board[pt] === 0 && soloLegal.some((m) => m.type === 'move' && m.from === pt)) {
      setSelected(selected === pt ? null : pt)
    }
  }

  useEffect(() => {
    if (solo.phase === 'over' && soloPlay.current) {
      const res = solo.result
      const outcome = !res ? 'completed' : res.winner === 0 ? 'win' : res.winner === 1 ? 'loss' : 'draw'
      soloPlay.current.finish({ outcome, endReason: res?.how, movesCount: solo.turns[0] + solo.turns[1] })
      soloPlay.current = null
    }
  }, [solo])

  const resetSolo = () => {
    if (botTimer.current) clearTimeout(botTimer.current)
    setBotThinking(false)
    soloPlay.current = null
    setSolo(newMorrisGame(0))
    setHistory([])
    setSelected(null)
  }

  const undoSolo = () => {
    if (!history.length || botThinking) return
    setSolo(history[history.length - 1])
    setHistory((h) => h.slice(0, -1))
    setSelected(null)
  }

  const openTable = (code: string) => void go({ to: '/games/dooz/$code', params: { code } })

  const makeTable = async (mode: 'friend' | 'bot') => {
    setBusy(true); setError(null)
    const r = await mutate(createArenaTable, { game: 'morris', mode, level: mode === 'bot' ? level : undefined })
    setBusy(false)
    if (r.ok) { logStep('morris', 'create-' + mode, { level }); openTable(r.view.code) }
    else setError(arenaErrorFa(r.error))
  }

  const stopLine = () => { if (poll.current) clearInterval(poll.current); poll.current = null; setLine(null) }
  const findRandom = async () => {
    setBusy(true); setError(null)
    const r = await mutate(queueArena, { game: 'morris' })
    setBusy(false)
    if (!r.ok) { setError(arenaErrorFa(r.error)); return }
    if (r.code) { openTable(r.code); return }
    setLine(0)
    poll.current = setInterval(() => {
      void queueArenaStatus().then((s) => {
        if (!s.ok) { stopLine(); setError(arenaErrorFa(s.error)); return }
        if (s.code) { stopLine(); openTable(s.code) } else if (!s.waiting) stopLine(); else setLine(s.seconds)
      }).catch(() => {})
    }, 2000)
  }
  const cancelLine = async () => { stopLine(); await mutate(queueArenaLeave, undefined) }

  const rows = board ? (tab === 'week' ? board.week : board.all) : []
  const myStones = countStones(solo.board, 0)
  const botStones = countStones(solo.board, 1)

  return (
    <div className="mr mr-landing" dir="rtl">
      <section className="mr-hero">
        <div className="mr-hero-text">
          <p className="mr-kicker">بازی کهنِ ایرانی · دو نفره و تک‌نفره</p>
          <h1>دوز دوازده‌سنگه</h1>
          <p className="mr-lede">سه مربع هم‌مرکز، ۲۴ گره و چهار خطِ مورب. یادگرفتنش دَه ثانیه است، اما هر دستش پر از تله و دوزِ پنهان است. همین الان با ربات بازی کن یا لینک بفرست و با دوستت بنشین.</p>
          <div className="mr-actions">
            <a href="#solo" className="mr-btn">بازی فوری با ربات</a>
            <a href="#online" className="mr-btn is-quiet">بازی آنلاین با دوست</a>
            <a href="#rules" className="mr-btn is-ghost">قانون‌ها</a>
          </div>
          {counts && (counts.playing > 0 || counts.waiting > 0) && (
            <p className="mr-fine">{fa(counts.playing * 2)} نفر همین حالا بازی می‌کنند{counts.waiting > 0 ? ` و ${fa(counts.waiting)} میز منتظر حریف است` : ''}.</p>
          )}
        </div>
      </section>

      {/* Instant solo play vs bot */}
      <section className="mr-band" id="solo" aria-labelledby="mr-solo-h">
        <h2 id="mr-solo-h">بازی فوری با ربات (بدون نیاز به ورود)</h2>
        <div className="mr-playgrid">
          <div>
            {solo.phase === 'remove' && solo.turn === 0 && (
              <div className="mr-banner is-remove" role="status">دوز ساختی! روی یکی از سنگ‌های چشمک‌زن حریف بزن تا از صفحه برداشته شود.</div>
            )}
            {solo.phase === 'over' && solo.result && (
              <div className="mr-banner" role="status">
                {solo.result.winner === 0 ? 'آفرین! برنده شدی.' : solo.result.winner === 1 ? 'رایانه این دست را برد.' : 'بازی برابر شد.'}{' '}
                {REASON_FA[solo.result.reason] ?? ''}
              </div>
            )}
            <MorrisBoard
              state={solo}
              mySeat={0}
              legal={soloLegal}
              selected={selected}
              busy={botThinking}
              onPointClick={handleSoloClick}
            />
          </div>

          <aside className="mr-side">
            <div className={`mr-player${solo.turn === 0 && solo.phase !== 'over' ? ' is-turn' : ''}`}>
              <div className="mr-player-head">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '.5rem', fontWeight: 800 }}>
                  <span className="mr-dot s0" /> تو (سنگ عاجی)
                </span>
                <span className={`mr-pill${playerMode(solo, 0) === 'fly' ? ' is-fly' : ''}`}>{modeLabel(playerMode(solo, 0))}</span>
              </div>
              <div className="mr-stats">
                <span>در دست: <b>{fa(solo.inHand[0])}</b></span>
                <span>روی صفحه: <b>{fa(myStones)}</b></span>
                <span>گرفته: <b>{fa(solo.captured[0])}</b></span>
              </div>
            </div>

            <div className={`mr-player${solo.turn === 1 && solo.phase !== 'over' ? ' is-turn' : ''}`}>
              <div className="mr-player-head">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '.5rem', fontWeight: 800 }}>
                  <span className="mr-dot s1" /> رایانه (فیروزه‌ای)
                </span>
                <span className={`mr-pill${playerMode(solo, 1) === 'fly' ? ' is-fly' : ''}`}>
                  {botThinking ? 'در حال فکر…' : modeLabel(playerMode(solo, 1))}
                </span>
              </div>
              <div className="mr-stats">
                <span>در دست: <b>{fa(solo.inHand[1])}</b></span>
                <span>روی صفحه: <b>{fa(botStones)}</b></span>
                <span>گرفته: <b>{fa(solo.captured[1])}</b></span>
              </div>
            </div>

            <div className="mr-card">
              <h3>سطح رایانه</h3>
              <div className="mr-levels">
                {LEVELS.map((l) => (
                  <button key={l.level} type="button" className={`mr-chip${level === l.level ? ' is-on' : ''}`} onClick={() => setLevel(l.level)}>
                    {l.name}
                  </button>
                ))}
              </div>
              <p className="mr-fine">{LEVELS.find((l) => l.level === level)?.text}</p>
              <div className="mr-actions">
                <button type="button" className="mr-btn is-ghost" disabled={!history.length || botThinking} onClick={undoSolo}>برگشت حرکت</button>
                <button type="button" className="mr-btn is-quiet" onClick={resetSolo}>دست تازه</button>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* Online multiplayer lobby */}
      <section className="mr-band" id="online" aria-labelledby="mr-online-h">
        <h2 id="mr-online-h">بازی آنلاین و جدول امتیاز</h2>
        {error && <div className="mr-banner is-warn" role="alert">{error}</div>}
        {!me ? (
          <div className="mr-card">
            <h3>برای بازی دو نفرهٔ آنلاین و ثبت امتیاز وارد شو</h3>
            <p className="mr-fine">با یک حساب رایگان، لینک دعوت برای دوستت بفرست، با حریف تصادفی بازی کن و در جدول امتیاز دوز بالا برو.</p>
            <AuthForm locale="fa" onSignedIn={refresh} />
          </div>
        ) : (
          <div className="mr-grid">
            <div className="mr-card">
              <h3>با دوست (لینک دعوت)</h3>
              <p>یک میز بساز و لینکش را برای دوستت بفرست؛ به محض باز کردن لینک، بازی شروع می‌شود.</p>
              <button type="button" className="mr-btn" disabled={busy} onClick={() => { void makeTable('friend') }}>ساخت میز و لینک دعوت</button>
            </div>
            <div className="mr-card">
              <h3>حریف تصادفی</h3>
              <p>بنشین در صف تا به نخستین بازیکنِ آماده وصل شوی.</p>
              {line === null ? (
                <button type="button" className="mr-btn is-quiet" disabled={busy} onClick={() => { void findRandom() }}>پیدا کردن حریف</button>
              ) : (
                <div className="mr-actions">
                  <span className="mr-fine">در انتظار حریف ({fa(line)} ثانیه)…</span>
                  <button type="button" className="mr-btn is-ghost" onClick={() => { void cancelLine() }}>انصراف</button>
                </div>
              )}
            </div>
            <div className="mr-card">
              <h3>بازی امتیازی با رایانه</h3>
              <p>هر روز تا ۵ برد برابر رایانه در جدول امتیاز دوز ثبت می‌شود.</p>
              <button type="button" className="mr-btn is-quiet" disabled={busy} onClick={() => { void makeTable('bot') }}>شروع با سطح {LEVELS.find((l) => l.level === level)?.name}</button>
            </div>
          </div>
        )}

        {active.length > 0 && (
          <div style={{ marginBlockStart: '1.2rem' }} className="mr-card">
            <h3>میزهای بازِ تو</h3>
            <div className="mr-actions">
              {active.map((g) => (
                <Link key={g.code} to="/games/dooz/$code" params={{ code: g.code }} className="mr-btn is-ghost">
                  {g.status === 'waiting' ? 'منتظر دوست' : `برابر ${g.opponent ?? 'حریف'}`}{g.yourTurn ? ' · نوبت تو' : ''}
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Story & Rules */}
      <section className="mr-band" id="rules" aria-labelledby="mr-rules-h">
        <h2 id="mr-rules-h">داستان و قانون‌های دوز دوازده‌سنگه</h2>
        <div className="mr-rules-list" style={{ marginBlockEnd: '1.2rem' }}>
          {MORRIS_STORY.map((s) => (
            <article key={s.title} className="mr-rule">
              <p className="mr-fine">{s.badge}</p>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </article>
          ))}
        </div>
        <div className="mr-rules-list">
          {MORRIS_RULES.map((r) => (
            <article key={r.title} className="mr-rule">
              <h3>{r.title}</h3>
              <p>{r.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Standings */}
      <section className="mr-band" aria-labelledby="mr-stand-h">
        <h2 id="mr-stand-h">جدول امتیاز دوز</h2>
        <div className="mr-actions" style={{ marginBlockEnd: '1rem' }}>
          <button type="button" className={`mr-chip${tab === 'week' ? ' is-on' : ''}`} onClick={() => setTab('week')}>این هفته</button>
          <button type="button" className={`mr-chip${tab === 'all' ? ' is-on' : ''}`} onClick={() => setTab('all')}>همهٔ وقت‌ها</button>
        </div>
        <StandingsTable rows={rows} />
      </section>
    </div>
  )
}
