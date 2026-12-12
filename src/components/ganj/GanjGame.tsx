/* «راه»: the game itself. The road scene on top, the puzzle of the stage the traveller stands on, and the pack. */
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { GEAR, HINTS_PER_KHAN, STAGE_COUNT, type GanjState } from '../../lib/ganj/types'
import { fa } from '../../lib/format'
import { answerGanj, getGanjState, hintGanj, startGanj } from '../../server/ganjApi'
import { AuthForm } from '../comments/AuthForm'
import { mutate } from '../comments/call'
import { useSession } from '../comments/session'
import '../comments/comments.css'
import { RoadScene, STOPS_X, Tool } from './art'
import { ASK, Board } from './Puzzles'
import './ganj.css'

const ERRORS: Record<string, string> = {
  too_many_requests: 'بسیار پشت سر هم پاسخ داده‌ای. کمی بعد دوباره بیا.',
  unauthorized: 'برای ادامهٔ راه باید وارد حساب خود شوی.',
  blocked: 'این حساب بسته شده است.',
  network: 'به سرور نرسیدم. اینترنت را ببین و دوباره بزن.',
}
const say = (code: string) => ERRORS[code] ?? 'کار پیش نرفت. دوباره بزن.'

function wait(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60
  return h ? `${fa(h)} ساعت و ${fa(m)} دقیقه` : m ? `${fa(m)} دقیقه و ${fa(r)} ثانیه` : `${fa(r)} ثانیه`
}

export function GanjGame() {
  const { me, loaded } = useSession()
  const [state, setState] = useState<GanjState | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<'right' | 'wrong' | null>(null)
  const [left, setLeft] = useState(0)
  const skew = useRef(0)
  const scroller = useRef<HTMLDivElement>(null)

  const take = useCallback((s: GanjState) => { skew.current = s.now - Date.now(); setState(s) }, [])
  useEffect(() => {
    if (!me) { setState(null); return }
    let live = true
    void getGanjState().then((r) => { if (!live) return; if (r.ok) take(r.state); else setError(say(r.error)) }).catch(() => live && setError(say('network')))
    return () => { live = false }
  }, [me, take])

  // the lock's clock; when it runs out the puzzle is asked for again (a long lock brings a fresh copy)
  const lockedUntil = state?.lockedUntil ?? null
  useEffect(() => {
    if (lockedUntil == null) { setLeft(0); return }
    const tick = () => {
      const ms = lockedUntil - (Date.now() + skew.current)
      setLeft(Math.max(0, ms))
      if (ms <= 0) { clearInterval(id); void getGanjState().then((r) => { if (r.ok) take(r.state) }) }
    }
    const id = setInterval(tick, 1000)
    tick()
    return () => clearInterval(id)
  }, [lockedUntil, take])

  // keep the traveller in sight on a narrow screen
  const stage = state?.stage ?? 0
  useEffect(() => {
    const el = scroller.current
    if (!el || !stage) return
    const x = STOPS_X[Math.min(stage, STAGE_COUNT) - 1] / 1600
    el.scrollTo({ left: x * el.scrollWidth - el.clientWidth / 2, behavior: 'smooth' })
  }, [stage])

  async function start() {
    setBusy(true); setError(null)
    const r = await mutate(startGanj, undefined)
    setBusy(false)
    if (r.ok) take(r.state); else setError(say(r.error))
  }
  async function send(answer: string) {
    setBusy(true); setError(null); setResult(null)
    const r = await mutate(answerGanj, { answer })
    setBusy(false)
    if (!r.ok) { setError(say(r.error)); return }
    take(r.state)
    if (r.result === 'right' || r.result === 'wrong') setResult(r.result)
  }
  async function hint() {
    setBusy(true)
    const r = await mutate(hintGanj, undefined)
    setBusy(false)
    if (r.ok) take(r.state); else setError(say(r.error))
  }

  const places = STOPS_X.map((_, i) => state?.road.find((s) => s.id === i + 1)?.place)
  const here = state?.road.find((s) => s.id === state.stage)
  const finished = !!state && state.stage > STAGE_COUNT
  const won = result === 'right' && state?.tale

  return (
    <div className="gj gj-game" dir="rtl">
      <header className="gj-top">
        <p className="gj-kicker"><Link to="/ganjnameh">گنج‌نامه</Link> · خان یکم: دامنه</p>
        <h1 className="gj-h1">{finished ? 'مُهر دامنه از آن توست' : here ? `منزل ${fa(here.id)}: ${here.title}` : 'از درِ خانه تا پای الوند'}</h1>
      </header>

      <div className="gj-scroller" ref={scroller} dir="ltr"><RoadScene at={state?.started ? state.stage : 1} places={places} /></div>

      {error && <p className="gj-error" role="alert">{error}</p>}

      {!loaded ? <p className="gj-wait">در حال بارگیری…</p> : !me ? (
        <section className="gj-card gj-door">
          <h2>راه از درِ خانهٔ تو آغاز می‌شود</h2>
          <p>برای اینکه راهِ رفته‌ات بماند و معمای خودت را بگیری، وارد حساب شو. ساختن حساب یک دقیقه هم نمی‌کشد.</p>
          <div className="ih-c-ui"><AuthForm locale="fa" compact headless /></div>
        </section>
      ) : !state ? <p className="gj-wait">در حال بارگیری…</p> : !state.started ? (
        <section className="gj-card gj-door">
          <h2>کوله‌ات هنوز خالی است</h2>
          <p>هفت منزل تا پای الوند راه است. در هر منزل یک معما هست و با هر معما یک ابزار به کوله‌ات می‌آید. معمای تو را فقط برای تو ساخته‌اند. پس از هر پاسخ غلط باید کمی صبر کنی، پس پیش از فرستادن خوب فکر کن.</p>
          <button type="button" className="gj-btn is-big" disabled={busy} onClick={start}>کوله را بردار</button>
        </section>
      ) : (
        <div className="gj-cols">
          <section className="gj-card gj-puzzle" aria-live="polite">
            {won ? (
              <div className="gj-won">
                <div className="gj-prize"><Tool id={state.stage - 1 > GEAR.length ? 'seal' : GEAR[state.stage - 2].id} size={84} /></div>
                <h2>{state.stage - 1 > GEAR.length ? 'مُهر دامنه از آن توست' : `${GEAR[state.stage - 2].name} به کوله‌ات آمد`}</h2>
                <p>{state.tale}</p>
                {!finished && <button type="button" className="gj-btn is-big" onClick={() => setResult(null)}>ادامهٔ راه</button>}
              </div>
            ) : finished ? (
              <div className="gj-won">
                <div className="gj-prize"><Tool id="seal" size={84} /></div>
                <h2>خان یکم را پشت سر گذاشتی</h2>
                <p>{state.tale}</p>
                <p className="gj-fine">خان دوم، «درّه»، به‌زودی باز می‌شود. کوله و مُهرت همین‌جا می‌ماند.</p>
              </div>
            ) : state.closed ? (
              <p className="gj-wait">این منزل برای مدتی بسته است. کمی بعد دوباره بیا.</p>
            ) : state.puzzle ? (
              <>
                <p className="gj-place">{here?.place}</p>
                <p className="gj-intro">{state.intro}</p>
                <p className="gj-ask">{ASK[state.puzzle.kind]}</p>
                {left > 0 ? (
                  <div className="gj-locked" role="status">
                    <b>پاسخ درست نبود.</b>
                    <span>تا {wait(left)} دیگر نمی‌توانی پاسخ بدهی. در این فاصله روی کاغذ فکر کن.</span>
                  </div>
                ) : result === 'wrong' ? <p className="gj-locked" role="status"><b>پاسخ درست نبود.</b></p> : null}
                <fieldset className="gj-board" disabled={left > 0} key={`${state.stage}:${JSON.stringify(state.puzzle)}`}>
                  <Board view={state.puzzle} send={send} busy={busy} gear={state.gear} />
                </fieldset>
                {state.hints.length > 0 && <ul className="gj-hints">{state.hints.map((h) => <li key={h}>{h}</li>)}</ul>}
              </>
            ) : <p className="gj-wait">در حال بارگیری…</p>}
          </section>

          <aside className="gj-side">
            <section className="gj-card gj-pack">
              <h2>کوله</h2>
              <ul>
                {GEAR.map((g) => {
                  const mine = state.gear.find((x) => x.id === g.id)
                  return <li key={g.id} className={mine ? 'is-mine' : undefined}><Tool id={g.id} size={40} /><span>{g.name}</span>{mine ? <b title="رقم کنده بر ابزار">{fa(mine.digit)}</b> : <small>هنوز نه</small>}</li>
                })}
              </ul>
            </section>
            {!finished && (
              <section className="gj-card gj-lamps">
                <h2>چراغ راهنما</h2>
                <p>{fa(state.hintsLeft)} چراغ از {fa(HINTS_PER_KHAN)} چراغ این خان مانده است. هر چراغ یک راهنمایی برای همین منزل می‌دهد.</p>
                <button type="button" className="gj-btn is-quiet" disabled={busy || state.hintsLeft === 0 || state.hints.length >= 2 || !state.puzzle} onClick={hint}>یک چراغ روشن کن</button>
                {state.wrong > 0 && <p className="gj-fine">پاسخ‌های غلط در این منزل: {fa(state.wrong)}</p>}
              </section>
            )}
          </aside>
        </div>
      )}
    </div>
  )
}
