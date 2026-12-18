/* /games/moshaereh: Live Moshaereh landing, instant solo match vs bot (server-validated, zero client corpus),
 * and online arena lobby (friend link, random opponent, ranked bot, standings). */
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { type Board3, type MyGame, type Standing } from '../../lib/arena/types'
import { fa } from '../../lib/format'
import { logStep } from '../../lib/featureSteps'
import { startGamePlay, type GamePlayHandle } from '../../lib/games/track'
import type { MoshaerehState } from '../../lib/moshaereh/rules'
import { MOSHAEREH_RULES, MOSHAEREH_STORY } from '../../data/moshaereh/story'
import { createArenaTable, getArenaLobby, queueArena, queueArenaLeave, queueArenaStatus } from '../../server/arenaApi'
import { guestMoshaerehStart, guestMoshaerehTurn } from '../../server/moshaerehApi'
import { AuthForm } from '../comments/AuthForm'
import { mutate } from '../comments/call'
import { useSession } from '../comments/session'
import '../comments/comments.css'
import { arenaErrorFa } from '../arena/useArenaTable'
import { MoshaerehStage } from './MoshaerehStage'
import './moshaereh.css'

const LEVELS = [
  { level: 1, name: 'تازه‌کار', text: 'بیت‌های ساده‌تر و حروف پایانیِ آسان‌تر می‌آورد.' },
  { level: 2, name: 'میانه', text: 'از حافظ، شاهنامه و خیام متعادل پاسخ می‌دهد.' },
  { level: 3, name: 'استاد', text: 'بیت‌هایی با حروف پایانیِ سخت‌تر انتخاب می‌کند.' },
] as const

function StandingsTable({ rows }: { rows: Standing[] }) {
  if (!rows.length) return <p className="ms-fine">هنوز کسی امتیاز نگرفته است. نخستین نفر باش.</p>
  return (
    <div className="ms-tablewrap">
      <table className="ms-standings">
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

export function MoshaerehLanding() {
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

  // Instant solo match vs bot (server-validated, works without login)
  const [solo, setSolo] = useState<MoshaerehState | null>(null)
  const [soloSkew, setSoloSkew] = useState(0)
  const [soloBusy, setSoloBusy] = useState(false)
  const [soloError, setSoloError] = useState<string | null>(null)
  const soloPlay = useRef<GamePlayHandle | null>(null)

  const refresh = useCallback(() => {
    void getArenaLobby({ data: { game: 'moshaereh' } }).then((r) => {
      if (!r.ok) return
      setBoard(r.board); setActive(r.active); setCounts(r.counts)
    }).catch(() => {})
  }, [])
  useEffect(() => { if (loaded) refresh() }, [loaded, me, refresh])
  useEffect(() => () => { if (poll.current) clearInterval(poll.current) }, [])
  useEffect(() => {
    if (solo?.phase === 'over' && soloPlay.current) {
      const res = solo.result
      const outcome = !res ? 'completed' : res.winner === 0 ? 'win' : res.winner === 1 ? 'loss' : 'draw'
      soloPlay.current.finish({ outcome, endReason: res?.how, movesCount: solo.turns[0] + solo.turns[1] })
      soloPlay.current = null
    }
  }, [solo])

  const startSolo = async () => {
    setSoloBusy(true); setSoloError(null)
    const r = await guestMoshaerehStart({ data: { level } }).catch(() => null)
    setSoloBusy(false)
    if (r && r.ok) {
      setSolo(r.state)
      setSoloSkew(r.now - Date.now())
      soloPlay.current = startGamePlay({ gameId: 'moshaereh', mode: 'bot', level })
      logStep('moshaereh', 'solo-start', { level })
    } else {
      setSoloError(r ? arenaErrorFa(r.error) : 'خطا در شروع مشاعره')
    }
  }

  const playSolo = async (payload: { verseId?: string; text?: string }): Promise<boolean> => {
    if (!solo || soloBusy) return false
    setSoloBusy(true); setSoloError(null)
    const r = await guestMoshaerehTurn({ data: { state: solo, level, action: { type: 'play', ...payload } } }).catch(() => null)
    setSoloBusy(false)
    if (r && r.ok) { setSolo(r.state); setSoloSkew(r.now - Date.now()); return true }
    setSoloError(r ? arenaErrorFa(r.error) : 'خطا در بررسی بیت')
    return false
  }

  const missSolo = useCallback(async (type: 'pass' | 'timeout'): Promise<boolean> => {
    if (!solo || soloBusy || solo.phase !== 'play') return false
    setSoloBusy(true); setSoloError(null)
    const r = await guestMoshaerehTurn({ data: { state: solo, level, action: { type } } }).catch(() => null)
    setSoloBusy(false)
    if (r && r.ok) { setSolo(r.state); setSoloSkew(r.now - Date.now()); return true }
    setSoloError(r ? arenaErrorFa(r.error) : 'خطا در ثبت نوبت')
    return false
  }, [solo, soloBusy, level])

  const openTable = (code: string) => void go({ to: '/games/moshaereh/$code', params: { code } })

  const makeTable = async (mode: 'friend' | 'bot') => {
    setBusy(true); setError(null)
    const r = await mutate(createArenaTable, { game: 'moshaereh', mode, level: mode === 'bot' ? level : undefined })
    setBusy(false)
    if (r.ok) { logStep('moshaereh', 'create-' + mode, { level }); openTable(r.view.code) }
    else setError(arenaErrorFa(r.error))
  }

  const stopLine = () => { if (poll.current) clearInterval(poll.current); poll.current = null; setLine(null) }
  const findRandom = async () => {
    setBusy(true); setError(null)
    const r = await mutate(queueArena, { game: 'moshaereh' })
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

  return (
    <div className="ms ms-landing" dir="rtl">
      <section className="ms-hero">
        <div className="ms-hero-text">
          <p className="ms-kicker">بازی شعر و حافظه · حافظ، فردوسی و خیام</p>
          <h1>مشاعرهٔ زنده</h1>
          <p className="ms-lede">با لینک دعوت با دوستت مشاعره کن یا همین الان با رباتِ شاعر بنشین. بیش از ۱۸ هزار بیتِ اصیل از گنجینهٔ سایت، تایمر ۳۰ ثانیه‌ای، جستجوی زنده و کارت اشتراکِ پایان بازی.</p>
          <div className="ms-actions">
            <a href="#solo" className="ms-btn" onClick={() => { if (!solo) void startSolo() }}>شروع فوری با ربات</a>
            <a href="#online" className="ms-btn is-quiet">مشاعرهٔ آنلاین با دوست</a>
            <a href="#rules" className="ms-btn is-ghost">قانون‌ها</a>
          </div>
          {counts && (counts.playing > 0 || counts.waiting > 0) && (
            <p className="ms-fine">{fa(counts.playing * 2)} نفر همین حالا مشاعره می‌کنند{counts.waiting > 0 ? ` و ${fa(counts.waiting)} میز منتظر حریف است` : ''}.</p>
          )}
        </div>
      </section>

      {/* Instant solo play vs bot */}
      <section className="ms-band" id="solo" aria-labelledby="ms-solo-h">
        <h2 id="ms-solo-h">مشاعرهٔ فوری با ربات (بدون نیاز به ورود)</h2>
        <div className="ms-actions" style={{ marginBlockEnd: '1rem' }}>
          {LEVELS.map((l) => (
            <button key={l.level} type="button" className={`ms-chip${level === l.level ? ' is-on' : ''}`} onClick={() => setLevel(l.level)}>
              {l.name}
            </button>
          ))}
          <button type="button" className="ms-btn" disabled={soloBusy} onClick={() => { void startSolo() }}>
            {solo ? 'شروع دست تازه' : 'شروع مشاعره با ربات'}
          </button>
        </div>
        {solo ? (
          <MoshaerehStage
            state={solo}
            mySeat={0}
            players={['تو', `ربات (${LEVELS.find((l) => l.level === level)?.name ?? 'میانه'})`]}
            playing={solo.phase === 'play'}
            busy={soloBusy}
            skew={soloSkew}
            error={soloError}
            onPlayVerse={playSolo}
            onPass={() => missSolo('pass')}
            onTimeout={() => { void missSolo('timeout') }}
            onRematch={() => { void startSolo() }}
          />
        ) : (
          <div className="ms-card">
            <p>{LEVELS.find((l) => l.level === level)?.text}</p>
            <p className="ms-fine">دکمهٔ «شروع مشاعره با ربات» را بزن تا نخستین بیت از گنجینهٔ حافظ بیاید و تایمر ۳۰ ثانیه‌ای شروع شود.</p>
          </div>
        )}
      </section>

      {/* Online multiplayer lobby */}
      <section className="ms-band" id="online" aria-labelledby="ms-online-h">
        <h2 id="ms-online-h">مشاعرهٔ آنلاین، کارت اشتراک و جدول امتیاز</h2>
        {error && <div className="ms-banner is-warn" role="alert">{error}</div>}
        {!me ? (
          <div className="ms-card">
            <h3>برای مشاعرهٔ دو نفره با لینک دعوت و ثبت امتیاز وارد شو</h3>
            <p className="ms-fine">با حساب رایگان، لینک دعوت برای دوستت بفرست، در جدول امتیاز بالا برو و در پایان کارتِ تصویری بهترین بیت‌ها را دانلود کن.</p>
            <AuthForm locale="fa" onSignedIn={refresh} />
          </div>
        ) : (
          <div className="ms-grid">
            <div className="ms-card">
              <h3>با دوست (لینک دعوت)</h3>
              <p>یک میز بساز و لینک را برای دوستت بفرست؛ به محض باز کردن لینک، مشاعرهٔ زنده شروع می‌شود.</p>
              <button type="button" className="ms-btn" disabled={busy} onClick={() => { void makeTable('friend') }}>ساخت میز و لینک دعوت</button>
            </div>
            <div className="ms-card">
              <h3>حریف تصادفی</h3>
              <p>در صف بنشین تا به نخستین هم‌مشاعرهٔ آماده وصل شوی.</p>
              {line === null ? (
                <button type="button" className="ms-btn is-quiet" disabled={busy} onClick={() => { void findRandom() }}>پیدا کردن حریف</button>
              ) : (
                <div className="ms-actions">
                  <span className="ms-fine">در انتظار حریف ({fa(line)} ثانیه)…</span>
                  <button type="button" className="ms-btn is-ghost" onClick={() => { void cancelLine() }}>انصراف</button>
                </div>
              )}
            </div>
            <div className="ms-card">
              <h3>مشاعرهٔ امتیازی با ربات</h3>
              <p>امتیاز بردهایت ثبت می‌شود و در پایان کارتِ تصویری بازی آماده است.</p>
              <button type="button" className="ms-btn is-quiet" disabled={busy} onClick={() => { void makeTable('bot') }}>شروع با سطح {LEVELS.find((l) => l.level === level)?.name}</button>
            </div>
          </div>
        )}

        {active.length > 0 && (
          <div style={{ marginBlockStart: '1.2rem' }} className="ms-card">
            <h3>میزهای بازِ تو</h3>
            <div className="ms-actions">
              {active.map((g) => (
                <Link key={g.code} to="/games/moshaereh/$code" params={{ code: g.code }} className="ms-btn is-ghost">
                  {g.status === 'waiting' ? 'منتظر دوست' : `برابر ${g.opponent ?? 'حریف'}`}{g.yourTurn ? ' · نوبت تو' : ''}
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Story & Rules */}
      <section className="ms-band" id="rules" aria-labelledby="ms-rules-h">
        <h2 id="ms-rules-h">داستان و قانون‌های مشاعرهٔ زنده</h2>
        <div style={{ display: 'grid', gap: '.75rem', marginBlockEnd: '1.2rem' }}>
          {MOSHAEREH_STORY.map((s) => (
            <article key={s.title} className="ms-rule">
              <p className="ms-fine">{s.badge}</p>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </article>
          ))}
        </div>
        <div style={{ display: 'grid', gap: '.75rem' }}>
          {MOSHAEREH_RULES.map((r) => (
            <article key={r.title} className="ms-rule">
              <h3>{r.title}</h3>
              <p>{r.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Standings */}
      <section className="ms-band" aria-labelledby="ms-stand-h">
        <h2 id="ms-stand-h">جدول امتیاز مشاعره</h2>
        <div className="ms-actions" style={{ marginBlockEnd: '1rem' }}>
          <button type="button" className={`ms-chip${tab === 'week' ? ' is-on' : ''}`} onClick={() => setTab('week')}>این هفته</button>
          <button type="button" className={`ms-chip${tab === 'all' ? ' is-on' : ''}`} onClick={() => setTab('all')}>همهٔ وقت‌ها</button>
        </div>
        <StandingsTable rows={rows} />
      </section>
    </div>
  )
}
