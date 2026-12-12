/* «امروز در کاروان»: the returning traveller's camp, under the hero. A night scene with the caravan passing, a
 * greeting by the local hour, the fire (grown, or dimmed after a missed day, never out), the reader's last seven days
 * and how far the next flame is; then «راه تو» (the next stop, and the path drawn stop by stop with its seals) and two
 * rooms of the caravanserai: an invitation to today's riddle, and what is new since the last visit. Loaded only for returning readers. */
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { fa } from '../../lib/format'
import { arrive, choosePath, openStop, settle, stopSeen, type CaravanState } from '../../lib/home/caravan'
import { PATH_IDS, PATHS, pathProgress } from '../../lib/home/caravanPaths'
import { daysToNextFlame, flameStage, lastDays, type CampDay, type FireView } from '../../lib/home/fire'
import type { Gateway } from '../../lib/home/gateway'
import { dayPart, daysBetween, localDay, weekdayName } from '../../lib/home/localDay'
import { trackEvent } from '../../lib/metrics'
import { EMPTY_READING, resumeHref, type ReadingState } from '../../lib/progress/reading'
import { useProgress } from '../../lib/progress/useProgress'
import { useSession } from '../comments/session'
import { CampScene } from './CampScene'
import { caravanStore, useCaravan } from './caravanStore'
import { ChistanChoice } from './ChistanChoice'
import { Flame } from './flame'
import { FreshCard } from './FreshCard'
import { StampStrip } from './StampStrip'
import { useInView } from './useInView'
import './caravan.css'

const GREETING = { morning: 'صبح بخیر، مسافر', afternoon: 'عصر بخیر، مسافر', night: 'شب بخیر، مسافر' } as const

export default function ReturningView({ picks }: { picks: Gateway }) {
  const [visit, setVisit] = useState<{ fire: FireView; previous: string | null; today: string } | null>(null)
  const once = useRef(false)
  useEffect(() => {
    if (once.current) return
    once.current = true
    const today = localDay()
    const r = arrive(caravanStore.get(), today)
    caravanStore.set(r.state)
    setVisit({ fire: r.fire, previous: r.previousVisit, today })
    if (r.fire.change !== 'same' && r.previousVisit) trackEvent('visit_return', { days_since: daysBetween(r.previousVisit, today), streak: r.fire.streak })
  }, [])
  const c = useCaravan()
  const [reading] = useProgress<ReadingState>('reading', EMPTY_READING)
  const view = useInView<HTMLDivElement>()
  const session = useSession()
  // where the caravan rests: the furthest stop of the path already seen; a stop further than last time is an arrival
  const path = c?.path ? PATHS[c.path] : null
  const seen = path && c && reading ? path.stops.map((s, i) => stopSeen(c, reading.seen, s.href, i)) : null
  const reached = seen ? seen.filter(Boolean).length : 0
  const [arrived, setArrived] = useState(false)
  const settled = useRef(false)
  useEffect(() => {
    if (settled.current || !seen || !visit) return
    settled.current = true
    const r = settle(caravanStore.get(), reached)
    if (r.arrived) setArrived(true)
    if (r.state !== caravanStore.get()) caravanStore.set(r.state)
  }, [seen, reached, visit])
  if (!visit || !c) return <div className="hm-ret-slot is-on" aria-busy="true" />
  const { fire } = visit
  const part = dayPart(new Date())
  const more = daysToNextFlame(fire.streak)

  return (
    <div ref={view.ref} className="hm-ret cv" data-testid="home-returning" data-seen={view.seen || undefined} data-live={view.live || undefined} data-arrived={arrived || undefined}>
      <section id="hm-today" className="hm-today" aria-labelledby="hm-greet">
        <CampScene lit={path ? Math.round((reached / path.stops.length) * 8) : 0} />
        <h2 id="hm-greet" className="hm-greet">{GREETING[part]}</h2>
        <div className="hm-fire-box" data-testid="fire" data-streak={fire.streak} data-dimmed={fire.dimmed || undefined}>
          <Flame streak={fire.streak} stage={flameStage(fire.streak)} dimmed={fire.dimmed} change={fire.change} />
          <p className="hm-streak"><b>{fa(fire.streak)}</b> روز پیوسته در کاروان</p>
          {fire.dimmed && <p className="hm-dim-note">آتشت کم‌سو شده بود؛ خوش برگشتی.</p>}
          {fire.change === 'grew' && <p className="hm-grew-note">شعله‌ات یک روز بزرگ‌تر شد.</p>}
        </div>
        {path && seen && <Inn path={path} at={seen.lastIndexOf(true)} arrived={arrived} />}
        <Week days={lastDays(c.fire, visit.today)} />
        <p className="cv-next" data-testid="next-flame">{more > 0 ? `${fa(more)} روز دیگر بیا تا شعله‌ات یک پله بلندتر شود.` : 'شعله‌ات به بلندترین پله رسیده است.'}</p>
      </section>
      <div className="cv-body">
        <p className="hm-ret-sub"><span>امروز در کاروان</span></p>
        <ContinueCard c={c} reading={reading ?? EMPTY_READING}>
          {c.path && <StampStrip path={PATHS[c.path]} seen={(h, i) => stopSeen(c, (reading ?? EMPTY_READING).seen, h, i)} />}
        </ContinueCard>
        <div className="cv-rooms">
          <ChistanChoice />
          <FreshCard previous={visit.previous} today={visit.today} picks={picks} />
        </div>
        {/* where the journey is kept: said plainly, and an account is never required */}
        <p className="cv-kept" data-testid="camp-kept">
          {session.loaded && session.me ? 'منزل‌هایی که می‌خوانی در حساب تو می‌ماند و روی هر دستگاهی همراهت است.'
            : <>سفرت در همین مرورگر نگه داشته می‌شود و حسابی لازم ندارد. اگر بخواهی روی دستگاه‌های دیگر هم همراهت باشد، <a href="/account/login">وارد حساب شو</a>.</>}
        </p>
      </div>
    </div>
  )
}

/** the plaque of the caravanserai the caravan rests in: the furthest stop of the path the reader has seen */
function Inn({ path, at, arrived }: { path: (typeof PATHS)[keyof typeof PATHS]; at: number; arrived: boolean }) {
  if (at < 0) return null
  const stop = path.stops[at]
  return (
    <p className="cv-plaque" data-testid="camp-inn" role={arrived ? 'status' : undefined}>
      <span>{arrived ? 'به کاروانسرای تازه رسیدی' : `اتراق در منزل ${fa(at + 1)} از ${fa(path.stops.length)}`}</span>
      <a href={stop.href}>{stop.title}</a>
    </p>
  )
}

/** the reader's last seven days at the camp: a lamp for each, lit on the days they came */
function Week({ days }: { days: CampDay[] }) {
  return (
    <ol className="cv-week" aria-label="هفت روز گذشتهٔ تو" data-testid="camp-week">
      {days.map((d, i) => {
        const name = weekdayName(d.day)
        return (
          <li key={d.day} className="cv-day" data-lit={d.lit || undefined} data-today={d.today || undefined} style={{ ['--i' as string]: i }}
            aria-label={`${d.today ? 'امروز' : name}: ${d.lit ? 'در کاروان بودی' : 'نیامدی'}`}>
            <i aria-hidden="true" />
            <span aria-hidden="true">{d.today ? 'امروز' : name.charAt(0)}</span>
          </li>
        )
      })}
    </ol>
  )
}

/** «راه تو»: where the reader is on the path, the next stop, and the path itself drawn stop by stop */
function ContinueCard({ c, reading, children }: { c: CaravanState; reading: ReadingState; children?: ReactNode }) {
  const path = c.path ? PATHS[c.path] : null
  const view = useMemo(() => {
    if (!path) return null
    const seen = (h: string) => stopSeen(c, reading.seen, h, path.stops.findIndex((s) => s.href === h))
    const prog = pathProgress(path, seen)
    // a stop of this path left half-read comes first; else the next stop not yet opened
    const half = reading.recent.find((r) => r.pct < 0.97 && path.stops.some((s) => s.href === r.path))
    const target = half ? { href: resumeHref(half), title: half.title || path.stops.find((s) => s.href === half.path)!.title, index: path.stops.findIndex((s) => s.href === half.path) }
      : prog.next ? { href: prog.next.href, title: prog.next.title, index: prog.nextIndex } : null
    return { prog, target }
  }, [c, reading, path])
  const last = reading.recent[0]
  if (!path || !view) {
    return (
      <article className="cv-way" aria-labelledby="hm-cont-h">
        <div className="cv-way-now">
        <p className="hm-kicker" id="hm-cont-h">از همان‌جا ادامه بده</p>
        {last ? <a className="hm-btn" href={resumeHref(last)} onClick={() => trackEvent('continue_click', { to: last.path })}>{last.title}</a> : <a className="hm-btn" href="/explore">کاوش را آغاز کن</a>}
        </div>
      </article>
    )
  }
  const { prog, target } = view
  const pct = Math.round((prog.done / prog.total) * 100)
  return (
    <article className="cv-way" aria-labelledby="hm-cont-h" data-testid="continue-card">
      <div className="cv-way-now">
      <p className="hm-kicker" id="hm-cont-h">از همان‌جا ادامه بده</p>
      {target && <p className="cv-target" aria-hidden="true"><span>منزل بعدی</span>{target.title}</p>}
      <p className="hm-card-text">منزل {fa(Math.min(prog.done + (target ? 1 : 0), prog.total))} از {fa(prog.total)} در مسیر {path.title}</p>
      <div className="hm-bar" role="progressbar" aria-label={`پیشرفت در مسیر ${path.title}`} aria-valuemin={0} aria-valuemax={prog.total} aria-valuenow={prog.done} aria-valuetext={`${fa(prog.done)} منزل از ${fa(prog.total)}`}>
        <span style={{ transform: `scaleX(${pct / 100})` }} />
      </div>
      {target ? (
        <a className="hm-btn" href={target.href} onClick={() => { caravanStore.set(openStop(caravanStore.get(), target.href.split('#')[0])); trackEvent('continue_click', { to: target.href.split('#')[0], path: path.id }) }}>
          ادامه بده: {target.title}
        </a>
      ) : (
        <div className="cv-done" data-testid="path-done">
          <p className="hm-card-text">همهٔ منزل‌های این راه را رفته‌ای و کاروان به آخرین کاروانسرا رسیده است. راه بعدی‌ات را برگزین:</p>
          <div className="cv-done-paths">
            {PATH_IDS.filter((id) => id !== path.id).map((id) => (
              <button key={id} type="button" className="hm-opt" onClick={() => { caravanStore.set(choosePath(caravanStore.get(), id, localDay())); trackEvent('journey_start', { path: id }) }}>{PATHS[id].title}</button>
            ))}
          </div>
          <p className="hm-small">یا <a href="/explore">در کاوش</a> هر جا خواستی برو.</p>
        </div>
      )}
      </div>
      {children}
    </article>
  )
}
