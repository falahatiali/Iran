/* /games/nard: the story first, then the three ways to sit down (a friend by link, whoever is waiting, the computer),
 * the tables the reader has open, the rules, and the standings. */
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { IDLE_MINUTES, POINTS, TITLES, type Board3, type MyGame, type Standing } from '../../lib/arena/types'
import { fa } from '../../lib/format'
import { LAYERS, POINT_NOTES, RULES, SOURCES } from '../../data/nard/story'
import { createArenaTable, getArenaLobby, queueArena, queueArenaLeave, queueArenaStatus } from '../../server/arenaApi'
import { AuthForm } from '../comments/AuthForm'
import { mutate } from '../comments/call'
import { useSession } from '../comments/session'
import '../comments/comments.css'
import { say } from './useTable'
import './nard.css'

const LEVELS = [
  { level: 1, name: 'تازه‌کار', text: 'گاهی اشتباه می‌کند. برای یادگرفتن.' },
  { level: 2, name: 'میانه', text: 'مهره‌هایش را می‌شناسد و کم اشتباه می‌کند.' },
  { level: 3, name: 'استاد', text: 'پاسخ تو را هم پیش‌بینی می‌کند. سخت است.' },
] as const

function Art() {
  const pts = Array.from({ length: 8 }, (_, i) => i)
  return (
    <svg className="nd-art" viewBox="0 0 320 320" aria-hidden="true">
      <defs>
        <radialGradient id="nd-art-i" cx=".35" cy=".3" r=".9"><stop offset="0" stopColor="#fffaf0" /><stop offset="1" stopColor="#c9b88c" /></radialGradient>
        <radialGradient id="nd-art-g" cx=".35" cy=".3" r=".9"><stop offset="0" stopColor="#b24558" /><stop offset="1" stopColor="#47101c" /></radialGradient>
      </defs>
      <circle cx="160" cy="160" r="150" fill="#2b170c" stroke="#c8963e" strokeWidth="3" />
      {pts.map((i) => <path key={i} d="M160 22 L176 130 L160 160 L144 130Z" fill={i % 2 ? '#17877f' : '#e8d3a0'} transform={`rotate(${i * 45} 160 160)`} />)}
      <circle cx="160" cy="160" r="58" fill="#2b170c" stroke="#c8963e" strokeWidth="2.5" />
      <circle cx="132" cy="150" r="22" fill="url(#nd-art-i)" stroke="#8a6a2a" strokeWidth="2.5" />
      <circle cx="186" cy="172" r="22" fill="url(#nd-art-g)" stroke="#c8963e" strokeWidth="2.5" />
      <g transform="translate(150 118) rotate(-12)"><rect width="30" height="30" rx="6" fill="#fffaf0" stroke="#8a6a2a" strokeWidth="2" /><circle cx="9" cy="9" r="3" fill="#7a1f31" /><circle cx="21" cy="21" r="3" fill="#7a1f31" /><circle cx="15" cy="15" r="3" fill="#7a1f31" /></g>
    </svg>
  )
}

function Table({ rows }: { rows: Standing[] }) {
  if (!rows.length) return <p className="nd-fine">هنوز کسی امتیاز نگرفته است. نخستین باش.</p>
  return (
    <div className="nd-tablewrap">
      <table className="nd-standings">
        <thead><tr><th>#</th><th>بازیکن</th><th>عنوان</th><th>امتیاز</th><th>برد</th><th>بازی</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.rank} className={r.me ? 'is-me' : undefined}>
              <td className="nd-rank">{r.rank <= 3 ? ['🥇', '🥈', '🥉'][r.rank - 1] : fa(r.rank)}</td>
              <td className="nd-name">{r.name}{r.me && <i> (تو)</i>}</td>
              <td className="nd-title">{r.title}</td>
              <td><b>{fa(r.points)}</b></td><td>{fa(r.wins)}</td><td>{fa(r.games)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function NardLanding() {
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

  const refresh = useCallback(() => {
    void getArenaLobby({ data: { game: 'nard' } }).then((r) => {
      if (!r.ok) return
      setBoard(r.board); setActive(r.active); setCounts(r.counts)
    }).catch(() => {})
  }, [])
  useEffect(() => { if (loaded) refresh() }, [loaded, me, refresh])
  useEffect(() => () => { if (poll.current) clearInterval(poll.current) }, [])

  const open = (code: string) => void go({ to: '/games/nard/$code', params: { code } })

  const make = async (mode: 'friend' | 'bot') => {
    setBusy(true); setError(null)
    const r = await mutate(createArenaTable, { game: 'nard', mode, level: mode === 'bot' ? level : undefined })
    setBusy(false)
    if (r.ok) open(r.view.code); else setError(say(r.error))
  }

  const stopLine = () => { if (poll.current) clearInterval(poll.current); poll.current = null; setLine(null) }
  const random = async () => {
    setBusy(true); setError(null)
    const r = await mutate(queueArena, { game: 'nard' })
    setBusy(false)
    if (!r.ok) { setError(say(r.error)); return }
    if (r.code) { open(r.code); return }
    setLine(0)
    poll.current = setInterval(() => {
      void queueArenaStatus().then((s) => {
        if (!s.ok) { stopLine(); setError(say(s.error)); return }
        if (s.code) { stopLine(); open(s.code) } else if (!s.waiting) stopLine(); else setLine(s.seconds)
      }).catch(() => {})
    }, 2000)
  }
  const cancel = async () => { stopLine(); await mutate(queueArenaLeave, undefined) }

  const rows = board ? (tab === 'week' ? board.week : board.all) : []
  return (
    <div className="nd nd-landing" dir="rtl">
      <section className="nd-hero">
        <Art />
        <div className="nd-hero-text">
          <p className="nd-kicker">بازی دو نفره · هر جای دنیا</p>
          <h1>تخته‌نرد آنلاین</h1>
          <p className="nd-lede">بازیِ بزرگمهر، از هزارسال پیش تا امروز. با دوستت در آن سوی دنیا، با یک ناشناس، یا با رایانه بازی کن.</p>
          <p><a href="#bazi" className="nd-btn is-big">بازی کن</a> <a href="#dastan" className="nd-btn is-quiet">اول داستانش</a></p>
          {counts && (counts.playing > 0 || counts.waiting > 0) && <p className="nd-fine">{fa(counts.playing * 2)} نفر همین حالا بازی می‌کنند{counts.waiting > 0 ? ` و ${fa(counts.waiting)} میز منتظر حریف است` : ''}.</p>}
        </div>
      </section>

      <section id="dastan" className="nd-band">
        <h2>داستان نرد</h2>
        {LAYERS.map((l) => (
          <article key={l.key} className={`nd-layer nd-layer-${l.key}`}>
            <p className="nd-layer-label">{l.label}</p>
            <h3>{l.title}</h3>
            {l.paragraphs.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
            {l.sources.length > 0 && <p className="nd-fine">منبع: {l.sources.map((id, i) => { const s = SOURCES.find((x) => x.id === id)!; return <span key={id}>{i > 0 && '، '}<a href={s.url} target="_blank" rel="noopener noreferrer">{s.by}</a></span> })}</p>}
          </article>
        ))}
      </section>

      <section id="bazi" className="nd-band">
        <h2>بنشین و بازی کن</h2>
        {!loaded ? <p className="nd-wait">…</p> : !me ? (
          <div className="nd-card nd-door">
            <h3>برای بازی وارد شو</h3>
            <p>بازی دو نفره است و هر بازی نام و امتیازِ هر دو بازیکن را نگه می‌دارد، پس به یک حساب نیاز دارد. ساختنش یک دقیقه هم نمی‌کشد.</p>
            <div className="ih-c-ui ih-c-pane"><AuthForm locale="fa" compact headless /></div>
          </div>
        ) : (
          <>
            {error && <p className="nd-banner is-warn" role="alert">{error}</p>}
            {active.length > 0 && (
              <div className="nd-card nd-resume">
                <h3>بازی‌های باز تو</h3>
                <ul>
                  {active.map((g) => (
                    <li key={g.code}>
                      <Link to="/games/nard/$code" params={{ code: g.code }} className="nd-btn is-quiet">
                        {g.status === 'waiting' ? 'میزِ منتظر دوست' : `با ${g.opponent ?? 'حریف'}`}{g.yourTurn ? ' · نوبت توست' : ''}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="nd-modes">
              <div className="nd-card">
                <h3>با دوست</h3>
                <p>یک نشانی می‌گیری و برای او می‌فرستی. هر جای دنیا که باشد، با باز کردنش به همین بازی می‌آید. اگر میان راه بازی را ببندی، با همان نشانی برمی‌گردی.</p>
                <button type="button" className="nd-btn is-big" disabled={busy} onClick={() => void make('friend')}>نشانی بساز</button>
              </div>
              <div className="nd-card">
                <h3>حریف تصادفی</h3>
                {line == null ? <>
                  <p>با کسی که همین حالا حریف می‌خواهد جفتت می‌کنیم. اگر کسی نبود، می‌توانی رایانه را بیاوری.</p>
                  <button type="button" className="nd-btn is-big" disabled={busy} onClick={() => void random()}>حریف پیدا کن</button>
                </> : <>
                  <p className="nd-searching">دنبال حریف می‌گردم… {fa(line)} ثانیه</p>
                  {line >= 20 && <p>کسی نیست. می‌خواهی با رایانه بازی کنی؟ <button type="button" className="nd-btn is-quiet" onClick={() => { void cancel(); void make('bot') }}>بازی با رایانه</button></p>}
                  <button type="button" className="nd-btn is-quiet" onClick={() => void cancel()}>بی‌خیال</button>
                </>}
              </div>
              <div className="nd-card">
                <h3>با رایانه</h3>
                <fieldset className="nd-levels">
                  <legend className="nd-sr">قدرت رایانه</legend>
                  {LEVELS.map((l) => (
                    <label key={l.level} className={level === l.level ? 'is-on' : undefined}>
                      <input type="radio" name="lv" checked={level === l.level} onChange={() => setLevel(l.level)} />
                      <b>{l.name}</b><span>{l.text}</span>
                    </label>
                  ))}
                </fieldset>
                <button type="button" className="nd-btn is-big" disabled={busy} onClick={() => void make('bot')}>شروع</button>
              </div>
            </div>
            {board?.me && (
              <p className="nd-mine">
                جایگاه تو: <b>{board.me.rank > 0 ? fa(board.me.rank) : '—'}</b> · امتیاز <b>{fa(board.me.points)}</b> · {fa(board.me.wins)} برد از {fa(board.me.games)} بازی · عنوان <b>{board.me.title}</b>
                {board.me.next && <> · تا «{board.me.next.title}» {fa(board.me.next.at - board.me.points)} امتیاز مانده</>}
              </p>
            )}
          </>
        )}
      </section>

      <section id="jadval" className="nd-band">
        <h2>جدول امتیاز</h2>
        <div className="nd-tabs" role="tablist">
          <button type="button" role="tab" aria-selected={tab === 'week'} className={tab === 'week' ? 'is-on' : undefined} onClick={() => setTab('week')}>این هفته</button>
          <button type="button" role="tab" aria-selected={tab === 'all'} className={tab === 'all' ? 'is-on' : undefined} onClick={() => setTab('all')}>همیشه</button>
        </div>
        <Table rows={rows} />
        <p className="nd-fine">هفته از شنبه شروع می‌شود. عنوان‌ها از روی امتیاز همیشه است: {TITLES.map((t) => `${t.title} (${fa(t.at)})`).join('، ')}.</p>
      </section>

      <section className="nd-band">
        <h2>قاعده‌ها</h2>
        <ul className="nd-rules">
          {RULES.map((r) => <li key={r.title} className="nd-card"><h3>{r.title}</h3><p>{r.text}</p></li>)}
        </ul>
        <h3>امتیاز و جوانمردی</h3>
        <ul className="nd-points">{POINT_NOTES.map((n) => <li key={n.slice(0, 20)}>{n}</li>)}</ul>
        <p className="nd-fine">تاس را سرور می‌ریزد و هر حرکت را سرور می‌سنجد، پس نه تو و نه حریفت نمی‌توانید تقلب کنید. بازی‌ای که {fa(IDLE_MINUTES)} دقیقه بی‌حرکت بماند بسته می‌شود. نشانی هر بازی فقط یک بازی را باز می‌کند، همان بازی که ساخته شده است. برد از آدم {fa(POINTS.human)} امتیاز دارد.</p>
      </section>
      <section className="nd-band nd-sources">
        <h2>منبع‌ها</h2>
        <ul>{SOURCES.map((s) => <li key={s.id}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a> ({s.by}): {s.note}</li>)}</ul>
      </section>
    </div>
  )
}
