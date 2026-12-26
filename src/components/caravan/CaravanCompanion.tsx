/* The caravan beside the reader on every page: a slim strip hung under the site header («منزل ۳ از ۹», filling as the
 * page is read, sealed at half-way) and, at the end of the page, the arrival: the seal, the fire, and the next stop.
 * A reader without a path is invited to set out from a page that is a stop. Loaded after the page is idle, drawn only
 * in the browser (the journey lives in localStorage), and laid over the page so nothing shifts. */
import { useRouterState } from '@tanstack/react-router'
import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { logStep } from '../../lib/featureSteps'
import { fa } from '../../lib/format'
import { choosePath, seal } from '../../lib/home/caravan'
import { adoptSeals, companionOf, readHere, sealTime, type Companion } from '../../lib/home/companion'
import { streakOn } from '../../lib/home/fire'
import { localDay } from '../../lib/home/localDay'
import { EMPTY_READING, readableKind, type ReadingState } from '../../lib/progress/reading'
import { progressStore } from '../../lib/progress/store'
import { useProgress } from '../../lib/progress/useProgress'
import { Camel } from '../home/Camel'
import { caravanStore, useCaravan } from '../home/caravanStore'
import './companion.css'

const OFF_KEY = 'iiraan-caravan-strip-off'
const READ_AFTER = 4000

const Seal = () => (
  <svg className="cvc-seal" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
    <path d="M24 3 l5.2 8.4 9.6-2.2-2.2 9.6 8.4 5.2-8.4 5.2 2.2 9.6-9.6-2.2-5.2 8.4-5.2-8.4-9.6 2.2 2.2-9.6-8.4-5.2 8.4-5.2-2.2-9.6 9.6 2.2z" />
    <circle cx="24" cy="24" r="7.5" />
  </svg>
)

export default function CaravanCompanion() {
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const c = useCaravan()
  const [reading] = useProgress<ReadingState>('reading', EMPTY_READING)
  const [header, setHeader] = useState<Element | null>(null)
  const [off, setOff] = useState(false)
  /** the page whose seal was earned in this view (an arrival is celebrated once, when it happens) */
  const [arrivedOn, setArrivedOn] = useState<string | null>(null)
  /** the page whose end the reader reached before a fair reading time had passed */
  const [hurriedOn, setHurriedOn] = useState<string | null>(null)
  /** how far down this page the reader had got before this visit (to offer the place they left) */
  const [left, setLeft] = useState<{ page: string; pct: number } | null>(null)
  const fill = useRef<HTMLSpanElement>(null)
  const end = useRef<HTMLElement>(null)

  useEffect(() => {
    setHeader(document.querySelector('.site-header'))
    try { setOff(sessionStorage.getItem(OFF_KEY) === '1') } catch { /* private mode */ }
  }, [])

  // a page read by a traveller lights today's fire, wherever it is read
  useEffect(() => {
    const t = window.setTimeout(() => {
      const now = caravanStore.get()
      const next = readHere(now, pathname, localDay())
      if (next !== now) caravanStore.set(next)
    }, READ_AFTER)
    return () => window.clearTimeout(t)
  }, [pathname])

  // once: seals earned by the older rule are written down, so none is lost; and the place the reader left this page
  const ready = !!c && !!reading
  const adopted = useRef(false)
  useEffect(() => {
    if (!ready) return
    const seen = progressStore().get<ReadingState>('reading', EMPTY_READING).seen
    if (!adopted.current) {
      adopted.current = true
      const now = caravanStore.get()
      const next = adoptSeals(now, seen)
      if (next !== now) caravanStore.set(next)
    }
    setLeft({ page: pathname, pct: seen[pathname.replace(/\/+$/, '') || '/']?.pct ?? 0 })
  }, [ready, pathname])

  const v = useMemo<Companion>(() => (c && reading ? companionOf(c, reading.seen, pathname) : { kind: 'none' }), [c, reading, pathname])
  const stopHere = v.kind === 'stop'
  const sealed = stopHere && v.reached
  const watch = stopHere && !sealed && !!readableKind(pathname)
  const pathId = v.kind === 'none' ? null : v.path.id
  const stopNo = stopHere ? v.index + 1 : 0
  const last = stopHere && !v.next

  // The seal of a reading page: the end of the text reached (the card below comes into view), and the page open
  // long enough to have been read (sealTime, by its length). The strip fills as the reader goes down the text.
  useEffect(() => {
    if (!watch) return
    const here = pathname.replace(/\/+$/, '') || '/'
    const need = sealTime((document.getElementById('main')?.innerText ?? '').split(/\s+/).length)
    let open = 0, at = Date.now(), ended = false, frame = 0
    const look = () => {
      frame = 0
      const top = end.current ? end.current.getBoundingClientRect().top + window.scrollY : Infinity
      const span = top - window.innerHeight
      const pct = span > 0 ? Math.min(1, window.scrollY / span) : 1
      if (fill.current) fill.current.style.transform = `scaleX(${pct})`
      if (pct >= 1) ended = true
    }
    const tick = () => {
      const now = Date.now()
      if (document.visibilityState === 'visible') open += Math.min(2000, now - at)
      at = now
      look()
      if (!ended) return
      if (open < need) { setHurriedOn(here); return }
      window.clearInterval(timer)
      setHurriedOn(null)
      setArrivedOn(pathname)
      caravanStore.set(seal(caravanStore.get(), here))
      logStep('caravan', last ? 'road-end' : 'arrive', { path: pathId ?? '', stop: stopNo })
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(look) }
    const timer = window.setInterval(tick, 1000)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { window.clearInterval(timer); window.removeEventListener('scroll', onScroll); cancelAnimationFrame(frame) }
  }, [watch, pathname, pathId, stopNo, last])

  if (!c || v.kind === 'none') return null
  const total = v.path.stops.length
  const done = v.kind === 'invite' ? 0 : v.done
  const arrived = sealed && arrivedOn === pathname
  const hurried = watch && hurriedOn === (pathname.replace(/\/+$/, '') || '/')
  const streak = streakOn(c.fire.days, localDay())
  const next = v.kind === 'invite' ? null : v.next
  const resumePct = next?.resume ? Math.max(1, Math.round(next.resume * 100)) : 0
  const mine = watch && left?.page === pathname && left.pct >= 0.08 && left.pct < 0.95 ? left.pct : 0
  const goNext = () => { if (next) logStep('caravan', next.resume ? 'resume' : 'next', { path: v.path.id, stop: next.index + 1 }) }
  const goBack = () => {
    window.scrollTo({ top: Math.max(0, (document.documentElement.scrollHeight - window.innerHeight) * mine), behavior: 'smooth' })
    setLeft(null)
    logStep('caravan', 'resume', { path: v.path.id, stop: stopNo, here: true })
  }
  const join = () => {
    const today = localDay()
    caravanStore.set(readHere(choosePath(caravanStore.get(), v.path.id, today), pathname, today))
    logStep('caravan', 'join', { path: v.path.id, stop: v.kind === 'invite' ? v.index + 1 : 0 })
  }
  const hide = () => { setOff(true); try { sessionStorage.setItem(OFF_KEY, '1') } catch { /* private mode */ } }

  const strip = v.kind !== 'invite' && !off && header ? createPortal(
    <aside className="cvc-strip" aria-label="کاروان تو" data-testid="caravan-strip" data-sealed={sealed || undefined} data-arrived={arrived || undefined} data-left={mine ? true : undefined}>
      <div className="cvc-strip-in">
        <svg className="cvc-camel" viewBox="0 0 60 46" aria-hidden="true" focusable="false"><Camel /></svg>
        {v.kind === 'stop' ? (
          <p className="cvc-where">
            <b>منزل {fa(v.index + 1)} از {fa(total)}</b>
            <span className="cvc-road">راه {v.path.title}</span>
            <span className="cvc-state" role="status">{sealed ? 'مُهر این منزل را گرفتی' : hurried ? 'تند گذشتی؛ مُهر با خواندن می‌آید' : readableKind(pathname) ? 'تا پایان متن بخوان و مُهر بگیر' : ''}</span>
          </p>
        ) : (
          <p className="cvc-where"><b>کاروان تو</b><span className="cvc-road">{fa(done)} از {fa(total)} منزل در راه {v.path.title}</span></p>
        )}
        {mine > 0 && <button type="button" className="cvc-next cvc-left" onClick={goBack} data-testid="caravan-left">ادامه از جایی که مانده بودی</button>}
        {next && <a className="cvc-next" href={next.href} onClick={goNext}><span>{next.resume ? 'نیمه‌خوانده' : 'منزل بعدی'}</span>{next.title}</a>}
        <button type="button" className="cvc-x" aria-label="بستن نوار کاروان" onClick={hide}>×</button>
      </div>
      {v.kind === 'stop' && <span className="cvc-track" aria-hidden="true"><span ref={fill} style={sealed ? { transform: 'scaleX(1)' } : undefined} /></span>}
    </aside>, header) : null

  return (
    <>
      {strip}
      <section ref={end} className="cvc-end" data-testid="caravan-end" data-kind={v.kind} data-arrived={arrived || undefined} data-hurried={hurried || undefined} aria-labelledby="cvc-end-h">
        <div className="cvc-card">
          {v.kind === 'stop' && (
            <>
              <div className={`cvc-badge ${sealed ? 'is-on' : ''}`}>{sealed ? <Seal /> : <b>{fa(v.index + 1)}</b>}</div>
              <div className="cvc-text">
                <p className="cvc-kicker">کاروان تو · راه {v.path.title}</p>
                <h2 id="cvc-end-h">{sealed ? `به منزل ${fa(v.index + 1)} رسیدی` : `منزل ${fa(v.index + 1)} از ${fa(total)}`}</h2>
                <p>{sealed ? `مُهر این منزل به نام تو خورد. ${fa(done)} منزل از ${fa(total)} منزل این راه را رفته‌ای.`
                  : hurried ? 'به پایان صفحه رسیدی، ولی تند. مُهر این منزل با خواندن می‌آید، نه با گذشتن؛ هر وقت خواندی‌اش، مال توست.'
                  : 'این صفحه را تا پایان بخوان تا مُهرش را بگیری.'}</p>
                <Dots seen={v.seen} here={v.index} />
              </div>
            </>
          )}
          {v.kind === 'aside' && (
            <div className="cvc-text">
              <p className="cvc-kicker">کاروان تو · راه {v.path.title}</p>
              <h2 id="cvc-end-h">{v.next.resume ? 'یک منزل نیمه‌خوانده داری' : 'راهت منتظر توست'}</h2>
              <p>{fa(done)} منزل از {fa(total)} منزل را رفته‌ای.</p>
            </div>
          )}
          {v.kind === 'invite' && (
            <div className="cvc-text">
              <p className="cvc-kicker">کاروان تاریخ ایران</p>
              <h2 id="cvc-end-h">این صفحه منزل {fa(v.index + 1)} راه «{v.path.title}» است</h2>
              <p>با کاروان همراه شو: منزل به منزل می‌خوانی، مُهر می‌گیری و همیشه می‌دانی کجا مانده‌ای. حساب هم لازم ندارد.</p>
            </div>
          )}
          <div className="cvc-act">
            {v.kind === 'invite' ? <button type="button" className="cvc-btn" onClick={join} data-testid="caravan-join">با کاروان همراه شو</button>
              : next ? <a className="cvc-btn" href={next.href} onClick={goNext} data-testid="caravan-next"><span>{next.resume ? `نیمه‌خوانده · ${fa(resumePct)}٪` : `منزل ${fa(next.index + 1)}`}</span>{next.title}</a>
              : <a className="cvc-btn" href="/#hm-today" data-testid="caravan-done"><span>این راه را تا پایان رفتی</span>راه بعدی را برگزین</a>}
            {v.kind !== 'invite' && streak > 0 && <p className="cvc-fire"><i aria-hidden="true" />{fa(streak)} روز پیوسته در کاروان</p>}
          </div>
          {next && (
            <p className="cvc-why" data-testid="caravan-why">
              <b>{next.resume ? 'چرا اول این؟' : 'چرا این منزل؟'}</b> {next.resume ? `«${next.title}» را تا ${fa(resumePct)}٪ خوانده‌ای و رها کرده‌ای. اول همین را تمام کن، بعد راه ادامه دارد.` : next.why}
            </p>
          )}
        </div>
      </section>
    </>
  )
}

/** the road in small: a dot for each stop, gold for the ones behind, a ring on this one */
function Dots({ seen, here }: { seen: readonly boolean[]; here: number }) {
  return (
    <ol className="cvc-dots" aria-hidden="true">
      {seen.map((on, i) => <li key={i} data-here={i === here || undefined} data-on={on || undefined} />)}
    </ol>
  )
}
