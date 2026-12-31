/* /games/arash: the story, the road of twelve stages, the bow's three upgrades and the board. Playing needs an
 * account, because every run is judged and kept by the server. The paintings and the game itself load only when a
 * stage is opened. */
import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { CHALLENGES, FEATHERS_MAX, FLIGHT, LEVEL_COST, MAX_LEVEL, PLAYABLE, STAGES, TRACKS, TRACK_INFO, type StageDef, type Track } from '../../lib/arash/content'
import type { ArashBoard, ArashHome, ArashStart } from '../../lib/arash/model'
import { logStep } from '../../lib/featureSteps'
import { fa } from '../../lib/format'
import { arashBoard, arashHome, arashStart, arashUpgrade } from '../../server/arashApi'
import { AuthForm } from '../comments/AuthForm'
import { mutate } from '../comments/call'
import { useSession } from '../comments/session'
import '../comments/comments.css'
import './arash.css'

const ArashGame = lazy(() => import('./ArashGame').then((m) => ({ default: m.ArashGame })))
const ACTS = ['پردهٔ یکم: محاصره', 'پردهٔ دوم: راه', 'پردهٔ سوم: دماوند'] as const
const ERRORS: Record<string, string> = {
  forbidden: 'این مرحله هنوز باز نشده است.', too_many_requests: 'کمی صبر کن و دوباره بیا.', unauthorized: 'برای بازی باید وارد شده باشی.',
  blocked: 'این حساب نمی‌تواند بازی کند.', network: 'اینترنت قطع است.',
}
const say = (e: string) => ERRORS[e] ?? 'نشد. دوباره بزن.'

function Feather({ on }: { on: boolean }) {
  return <svg viewBox="0 0 24 24" width="20" height="20" className={on ? 'is-on' : ''} aria-hidden="true"><path d="M20 3c-7 0-13 4-14 11l-3 7 2 0 2-4c7 1 12-4 13-14zM9 15c2-4 5-7 9-9" fill="currentColor" stroke="#1d1208" strokeWidth="1.2" strokeLinejoin="round" /></svg>
}

export function ArashPage() {
  const { me, loaded } = useSession()
  const [home, setHome] = useState<ArashHome | null>(null)
  const [board, setBoard] = useState<ArashBoard | null>(null)
  const [boardKey, setBoardKey] = useState('total')
  const [open, setOpen] = useState<StageDef | null>(null)
  const [run, setRun] = useState<ArashStart | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => { logStep('arash', 'open') }, [])
  useEffect(() => {
    if (!loaded) return
    if (!me) { setHome(null); return }
    void arashHome().then((r) => { if (r.ok) setHome(r.home) }).catch(() => {})
  }, [loaded, me])
  useEffect(() => {
    if (!loaded || run) return
    void arashBoard({ data: { board: boardKey } }).then((r) => { if (r.ok) setBoard(r.board) }).catch(() => {})
  }, [loaded, me, boardKey, run, home?.totalScore, home?.bestRange])

  const play = useCallback(async (stage: string) => {
    setBusy(true); setError(null)
    const r = await mutate(arashStart, { stage })
    setBusy(false)
    if (r.ok) { setOpen(null); setRun(r.run) } else setError(say(r.error))
  }, [])
  const upgrade = async (track: Track) => {
    setBusy(true); setError(null)
    const r = await mutate(arashUpgrade, { track })
    setBusy(false)
    if (r.ok) { setHome(r.home); logStep('arash', 'upgrade', { track, level: r.home.levels[track] }) } else setError(say(r.error))
  }

  if (run) {
    return (
      <Suspense fallback={<div className="ar-stage"><div className="ar-veil"><p className="ar-wait">بازی بار می‌شود…</p></div></div>}>
        <ArashGame key={run.code} run={run} onHome={setHome} onExit={() => setRun(null)} onPlay={(s) => void play(s)} />
      </Suspense>
    )
  }

  const state = (key: string) => home?.stages.find((s) => s.key === key)
  return (
    <main className="ar">
      <header className="ar-hero">
        <img className="ar-portrait" src="/games/arash/portrait.webp" alt="" width="96" height="96" />
        <p className="ar-kicker">بازی · یک نفره</p>
        <h1>آرش کمانگیر</h1>
        <p className="ar-lede">بر بارو بایست و از مردمِ پشت دیوار نگهبانی کن. جانِ آرش هم سلامتِ اوست و هم نیروی واپسین تیرش: هرچه در راه کمتر خرجش کنی، تیرِ مرز دورتر می‌رود.</p>
        <p className="ar-layer"><b>روایتِ بازی:</b> آرش کمانگیر از اسطوره‌های ایران است. داستان و نامِ مرحله‌ها و دشمنان ساختهٔ این بازی است، نه گزارش تاریخی.</p>
      </header>

      {loaded && !me && (
        <section className="ar-gate" aria-label="ورود">
          <h2>برای بازی وارد شو</h2>
          <p>هر دور را سرور بازبینی و ثبت می‌کند تا پیشرفت، پرها و جایگاهت در جدول بماند.</p>
          <div className="ih-c-ui ih-c-pane"><AuthForm locale="fa" compact headless /></div>
        </section>
      )}

      {home && (
        <section className="ar-me" aria-label="وضعیت من">
          <div><span>{home.title}</span><b>{home.name}</b></div>
          <div><span>پرِ خرج‌کردنی</span><b>{fa(home.feathers)}</b></div>
          <div><span>پرهای گرفته</span><b>{fa(home.earned)} از {fa(FEATHERS_MAX)}</b></div>
          <div><span>امتیاز</span><b>{fa(home.totalScore)}</b></div>
          {home.bestRange > 0 && <div><span>دورترین تیر</span><b>{fa(Math.floor(home.bestRange / FLIGHT.pxPerFarsang))} فرسنگ</b></div>}
        </section>
      )}
      {error && !open && <p className="ar-error" role="alert">{error}</p>}

      {ACTS.map((title, i) => (
        <section key={title} className="ar-act">
          <h2>{title}</h2>
          <ol className="ar-map">
            {STAGES.filter((s) => s.act === i + 1).map((s) => {
              const st = state(s.key), soon = s.mode === 'soon', can = !soon && !!st?.open
              return (
                <li key={s.key} className={`ar-node${soon ? ' is-soon' : can ? '' : ' is-locked'}`}>
                  <button type="button" disabled={!can} onClick={() => { setError(null); setOpen(s) }}>
                    <span className="ar-no">{fa(s.no)}</span>
                    <strong>{s.name}</strong>
                    <span className="ar-guard">{s.guard}</span>
                    {soon ? <span className="ar-tag">به‌زودی</span> : (
                      <span className="ar-feathers">{[1, 2, 4].map((b) => <Feather key={b} on={!!((st?.feathers ?? 0) & b)} />)}</span>
                    )}
                    {!soon && !!st?.best && <span className="ar-best">{s.mode === 'flight' ? `${fa(Math.floor(st.best / FLIGHT.pxPerFarsang))} فرسنگ` : fa(st.best)}</span>}
                    {!soon && !can && <span className="ar-tag">{me ? 'بسته' : 'پس از ورود'}</span>}
                  </button>
                </li>
              )
            })}
          </ol>
        </section>
      ))}

      {home && (
        <section className="ar-act">
          <h2>کمانِ آرش</h2>
          <p className="ar-dim">هر مرحله سه پر دارد: تمام کردن، سالم نگه داشتنِ آنچه نگهبانش هستی، و یک چالش. پرها را این‌جا خرج کن.</p>
          <ul className="ar-tracks">
            {TRACKS.map((t) => {
              const lv = home.levels[t], cost = LEVEL_COST[lv]
              return (
                <li key={t}>
                  <h3>{TRACK_INFO[t].name}</h3>
                  <p>{TRACK_INFO[t].text}</p>
                  <div className="ar-pips" aria-label={`پلهٔ ${fa(lv)} از ${fa(MAX_LEVEL)}`}>{Array.from({ length: MAX_LEVEL }, (_, k) => <i key={k} className={k < lv ? 'is-on' : ''} />)}</div>
                  {lv >= MAX_LEVEL ? <span className="ar-tag">کامل</span> : (
                    <button type="button" className="ar-btn" disabled={busy || home.feathers < cost!} onClick={() => void upgrade(t)}>یک پله بالاتر · {fa(cost!)} پر</button>
                  )}
                </li>
              )
            })}
          </ul>
        </section>
      )}

      <section className="ar-act">
        <h2>جدول کمانداران</h2>
        <div className="ar-tabs" role="tablist">
          {[['total', 'همهٔ مرحله‌ها'], ...PLAYABLE.map((s) => [s.mode === 'flight' ? 'range' : `stage:${s.key}`, s.name])].map(([k, name]) => (
            <button key={k} type="button" role="tab" aria-selected={boardKey === k} className={boardKey === k ? 'is-on' : ''} onClick={() => setBoardKey(k!)}>{name}</button>
          ))}
        </div>
        {board && board.board === boardKey && (board.rows.length ? (
          <ol className="ar-board">
            {[...board.rows, ...(board.mine && !board.rows.some((r) => r.mine) ? [board.mine] : [])].map((r) => (
              <li key={`${r.rank}-${r.tag}`} className={r.mine ? 'is-me' : ''}>
                <span className="ar-rank">{fa(r.rank)}</span>
                <span className="ar-who">{r.name} <small>{fa(r.tag)}</small><em>{r.title}</em></span>
                <b>{boardKey === 'range' ? `${fa(Math.floor(r.score / FLIGHT.pxPerFarsang))} فرسنگ` : fa(r.score)}</b>
              </li>
            ))}
          </ol>
        ) : <p className="ar-dim">هنوز کسی این‌جا نامی ننوشته است. نخستین نفر باش.</p>)}
      </section>

      <section className="ar-act ar-how">
        <h2>چطور بازی کنم؟</h2>
        <ul>
          <li><b>تیر:</b> روی صحنه بکش و رها کن؛ مثل کشیدنِ زه، به عقب. کمان را تا ته بکش و اندکی بعد رها کن تا «تیرِ راست» بزنی.</li>
          <li><b>رایانه:</b> A و D راه رفتن، W یا Space پرش، S سپر، F شمشیر، Shift خیز، ۱ و ۲ و ۳ تیرهای ویژه، Esc ایست.</li>
          <li><b>گوشی:</b> دکمه‌ها پایین صفحه‌اند. گوشی را افقی بگیر.</li>
          <li><b>داوری:</b> سرور هر دور را از روی حرکت‌هایت دوباره بازی می‌کند و امتیاز را خودش می‌شمارد.</li>
        </ul>
      </section>

      {open && open.mode !== 'soon' && (
        <div className="ar-veil is-page" role="dialog" aria-modal="true" aria-label={open.name} onClick={(e) => { if (e.target === e.currentTarget) setOpen(null) }}>
          <div className="ar-card">
            <p className="ar-kicker">مرحلهٔ {fa(open.no)} · نگهبانِ {open.guard}</p>
            <h2>{open.name}</h2>
            <p>{open.story}</p>
            <p className="ar-dim">{open.how}</p>
            {open.mode === 'siege' && <p className="ar-dim">پرِ سوم: {CHALLENGES[open.challenge]}</p>}
            {open.mode === 'flight' && home && <p className="ar-dim">با خودت می‌بری: {fa(home.soul)} از ۱۰۰ جان و {fa(home.people)} نفرِ نجات‌یافته.</p>}
            {error && <p className="ar-error" role="alert">{error}</p>}
            <div className="ar-row">
              <button type="button" className="ar-btn" disabled={busy} onClick={() => void play(open.key)}>{busy ? '…' : 'آغاز'}</button>
              <button type="button" className="ar-btn is-ghost" onClick={() => setOpen(null)}>بازگشت</button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
