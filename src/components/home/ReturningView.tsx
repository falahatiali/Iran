/* «امروز در کاروان»: the returning traveller's page. A greeting by the local hour, the fire (grown, or dimmed after
 * a missed day, never out), and three cards: continue, today's riddle, what is new since the last visit; then the
 * path's seals. Loaded only for returning readers. */
import { useEffect, useMemo, useRef, useState } from 'react'
import { fa } from '../../lib/format'
import { arrive, openStop, stopSeen, type CaravanState } from '../../lib/home/caravan'
import { PATHS, pathProgress } from '../../lib/home/caravanPaths'
import { flameStage, type FireView } from '../../lib/home/fire'
import type { Gateway } from '../../lib/home/gateway'
import { dayPart, daysBetween, localDay } from '../../lib/home/localDay'
import { trackEvent } from '../../lib/metrics'
import { EMPTY_READING, resumeHref, type ReadingState } from '../../lib/progress/reading'
import { useProgress } from '../../lib/progress/useProgress'
import { caravanStore, useCaravan } from './caravanStore'
import { ChistanChoice } from './ChistanChoice'
import { Flame } from './flame'
import { FreshCard } from './FreshCard'
import { StampStrip } from './StampStrip'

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
  if (!visit || !c) return <div className="hm-ret-slot is-on" aria-busy="true" />
  const { fire } = visit
  const part = dayPart(new Date())

  return (
    <div className="hm-ret" data-testid="home-returning">
      <section id="hm-today" className="hm-today" aria-labelledby="hm-greet">
        <h2 id="hm-greet" className="hm-greet">{GREETING[part]}</h2>
        <div className="hm-fire-box" data-testid="fire" data-streak={fire.streak} data-dimmed={fire.dimmed || undefined}>
          <Flame streak={fire.streak} stage={flameStage(fire.streak)} dimmed={fire.dimmed} change={fire.change} />
          <p className="hm-streak">{fa(fire.streak)} روز پیوسته در کاروان</p>
          {fire.dimmed && <p className="hm-dim-note">آتشت کم‌سو شده بود؛ خوش برگشتی.</p>}
          {fire.change === 'grew' && <p className="hm-grew-note">شعله‌ات یک روز بزرگ‌تر شد.</p>}
        </div>
      </section>
      <p className="hm-ret-sub">امروز در کاروان</p>
      <div className="hm-cards">
        <ContinueCard c={c} reading={reading ?? EMPTY_READING} />
        <ChistanChoice />
        <FreshCard previous={visit.previous} today={visit.today} picks={picks} />
      </div>
      {c.path && <StampStrip path={PATHS[c.path]} seen={(h, i) => stopSeen(c, (reading ?? EMPTY_READING).seen, h, i)} />}
    </div>
  )
}

function ContinueCard({ c, reading }: { c: CaravanState; reading: ReadingState }) {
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
      <article className="hm-card" aria-labelledby="hm-cont-h">
        <p className="hm-kicker" id="hm-cont-h">از همان‌جا ادامه بده</p>
        {last ? <a className="hm-btn" href={resumeHref(last)} onClick={() => trackEvent('continue_click', { to: last.path })}>{last.title}</a> : <a className="hm-btn" href="/explore">کاوش را آغاز کن</a>}
      </article>
    )
  }
  const { prog, target } = view
  const pct = Math.round((prog.done / prog.total) * 100)
  return (
    <article className="hm-card hm-cont" aria-labelledby="hm-cont-h" data-testid="continue-card">
      <p className="hm-kicker" id="hm-cont-h">از همان‌جا ادامه بده</p>
      <p className="hm-card-text">منزل {fa(Math.min(prog.done + (target ? 1 : 0), prog.total))} از {fa(prog.total)} در مسیر {path.title}</p>
      <div className="hm-bar" role="progressbar" aria-label={`پیشرفت در مسیر ${path.title}`} aria-valuemin={0} aria-valuemax={prog.total} aria-valuenow={prog.done} aria-valuetext={`${fa(prog.done)} منزل از ${fa(prog.total)}`}>
        <span style={{ transform: `scaleX(${pct / 100})` }} />
      </div>
      {target ? (
        <a className="hm-btn" href={target.href} onClick={() => { caravanStore.set(openStop(caravanStore.get(), target.href.split('#')[0])); trackEvent('continue_click', { to: target.href.split('#')[0], path: path.id }) }}>
          ادامه بده: {target.title}
        </a>
      ) : <p className="hm-card-text">همهٔ منزل‌های این راه را رفته‌ای. <a href="/explore">راه تازه‌ای در کاوش</a> پیدا کن.</p>}
    </article>
  )
}
