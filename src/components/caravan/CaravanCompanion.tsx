/* The caravan beside the reader on every page: a slim strip hung under the site header («منزل ۳ از ۹», filling as the
 * page is read, sealed at half-way) and, at the end of the page, the arrival: the seal, the fire, and the next stop.
 * A reader without a path is invited to set out from a page that is a stop. Loaded after the page is idle, drawn only
 * in the browser (the journey lives in localStorage), and laid over the page so nothing shifts. */
import { useRouterState } from '@tanstack/react-router'
import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { logStep } from '../../lib/featureSteps'
import { fa } from '../../lib/format'
import { choosePath } from '../../lib/home/caravan'
import { companionOf, readHere, type Companion } from '../../lib/home/companion'
import { streakOn } from '../../lib/home/fire'
import { localDay } from '../../lib/home/localDay'
import { EMPTY_READING, READ_PCT, type ReadingState } from '../../lib/progress/reading'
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
  /** the page on which the reader got half-way down in this view (before the reading log has saved it) */
  const [crossed, setCrossed] = useState<string | null>(null)
  /** per page: was its seal already earned when the reader came? (an arrival is celebrated once, when it happens) */
  const had = useRef<{ page: string; reached: boolean } | null>(null)
  const fill = useRef<HTMLSpanElement>(null)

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

  const v = useMemo<Companion>(() => (c && reading ? companionOf(c, reading.seen, pathname) : { kind: 'none' }), [c, reading, pathname])
  const stopHere = v.kind === 'stop'
  const sealed = stopHere && (v.reached || crossed === pathname)
  if (stopHere && had.current?.page !== pathname) had.current = { page: pathname, reached: v.reached }
  const arrived = sealed && had.current?.page === pathname && !had.current.reached

  // the strip fills as the page is read, up to the half-way point that earns the seal
  useEffect(() => {
    if (!stopHere || sealed) return
    let frame = 0
    const paint = () => {
      frame = 0
      const h = document.documentElement.scrollHeight - window.innerHeight
      const pct = h > 0 ? Math.min(1, window.scrollY / h) : 1
      if (fill.current) fill.current.style.transform = `scaleX(${Math.min(1, pct / READ_PCT)})`
      if (pct >= READ_PCT) setCrossed(pathname)
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(paint) }
    // a page shorter than the screen is read once the reader has stayed on it
    const first = window.setTimeout(paint, READ_AFTER)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { window.clearTimeout(first); window.removeEventListener('scroll', onScroll); cancelAnimationFrame(frame) }
  }, [stopHere, sealed, pathname])

  const told = useRef('')
  useEffect(() => {
    if (!arrived || v.kind !== 'stop' || told.current === pathname) return
    told.current = pathname
    logStep('caravan', v.next ? 'arrive' : 'road-end', { path: v.path.id, stop: v.index + 1 })
  }, [arrived, v, pathname])

  if (!c || v.kind === 'none') return null
  const total = v.path.stops.length
  const done = v.kind === 'stop' ? v.done + (sealed && !v.reached ? 1 : 0) : v.kind === 'aside' ? v.done : 0
  const streak = streakOn(c.fire.days, localDay())
  const next = v.kind === 'invite' ? null : v.next
  const goNext = () => { if (next) logStep('caravan', 'next', { path: v.path.id, stop: next.index + 1 }) }
  const join = () => {
    const today = localDay()
    caravanStore.set(readHere(choosePath(caravanStore.get(), v.path.id, today), pathname, today))
    logStep('caravan', 'join', { path: v.path.id, stop: v.kind === 'invite' ? v.index + 1 : 0 })
  }
  const hide = () => { setOff(true); try { sessionStorage.setItem(OFF_KEY, '1') } catch { /* private mode */ } }

  const strip = v.kind !== 'invite' && !off && header ? createPortal(
    <aside className="cvc-strip" aria-label="کاروان تو" data-testid="caravan-strip" data-sealed={sealed || undefined} data-arrived={arrived || undefined}>
      <div className="cvc-strip-in">
        <svg className="cvc-camel" viewBox="0 0 60 46" aria-hidden="true" focusable="false"><Camel /></svg>
        {v.kind === 'stop' ? (
          <p className="cvc-where">
            <b>منزل {fa(v.index + 1)} از {fa(total)}</b>
            <span className="cvc-road">راه {v.path.title}</span>
            <span className="cvc-state" role="status">{sealed ? 'مُهر این منزل را گرفتی' : 'تا نیمهٔ صفحه بخوان و مُهر بگیر'}</span>
          </p>
        ) : (
          <p className="cvc-where"><b>کاروان تو</b><span className="cvc-road">{fa(done)} از {fa(total)} منزل در راه {v.path.title}</span></p>
        )}
        {next && <a className="cvc-next" href={next.href} onClick={goNext}><span>منزل بعدی</span>{next.title}</a>}
        <button type="button" className="cvc-x" aria-label="بستن نوار کاروان" onClick={hide}>×</button>
      </div>
      {v.kind === 'stop' && <span className="cvc-track" aria-hidden="true"><span ref={fill} style={sealed ? { transform: 'scaleX(1)' } : undefined} /></span>}
    </aside>, header) : null

  return (
    <>
      {strip}
      <section className="cvc-end" data-testid="caravan-end" data-kind={v.kind} data-arrived={arrived || undefined} aria-labelledby="cvc-end-h">
        <div className="cvc-card">
          {v.kind === 'stop' && (
            <>
              <div className={`cvc-badge ${sealed ? 'is-on' : ''}`}>{sealed ? <Seal /> : <b>{fa(v.index + 1)}</b>}</div>
              <div className="cvc-text">
                <p className="cvc-kicker">کاروان تو · راه {v.path.title}</p>
                <h2 id="cvc-end-h">{sealed ? `به منزل ${fa(v.index + 1)} رسیدی` : `منزل ${fa(v.index + 1)} از ${fa(total)}`}</h2>
                <p>{sealed ? `مُهر این منزل به نام تو خورد. ${fa(done)} منزل از ${fa(total)} منزل این راه را رفته‌ای.` : 'این صفحه را تا نیمه بخوان تا مُهرش را بگیری.'}</p>
                <Dots seen={v.seen} here={v.index} sealed={sealed} />
              </div>
            </>
          )}
          {v.kind === 'aside' && (
            <div className="cvc-text">
              <p className="cvc-kicker">کاروان تو · راه {v.path.title}</p>
              <h2 id="cvc-end-h">راهت منتظر توست</h2>
              <p>{fa(done)} منزل از {fa(total)} منزل را رفته‌ای. منزل بعدی‌ات «{v.next.title}» است.</p>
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
              : next ? <a className="cvc-btn" href={next.href} onClick={goNext} data-testid="caravan-next"><span>منزل {fa(next.index + 1)}</span>{next.title}</a>
              : <a className="cvc-btn" href="/#hm-today" data-testid="caravan-done"><span>این راه را تا پایان رفتی</span>راه بعدی را برگزین</a>}
            {v.kind !== 'invite' && streak > 0 && <p className="cvc-fire"><i aria-hidden="true" />{fa(streak)} روز پیوسته در کاروان</p>}
          </div>
        </div>
      </section>
    </>
  )
}

/** the road in small: a dot for each stop, gold for the ones behind, a ring on this one */
function Dots({ seen, here, sealed }: { seen: readonly boolean[]; here: number; sealed: boolean }) {
  return (
    <ol className="cvc-dots" aria-hidden="true">
      {seen.map((on, i) => <li key={i} data-here={i === here || undefined} data-on={on || (i === here && sealed) || undefined} />)}
    </ol>
  )
}
