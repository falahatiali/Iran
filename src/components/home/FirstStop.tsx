/* «نخستین منزل تو», after a path is chosen, on the same page: a short sourced story, one question, the first stamp,
 * and the fire lit for today. Loaded only when a path is chosen. */
import { useEffect, useRef, useState } from 'react'
import { fa } from '../../lib/format'
import { finishFirstStop } from '../../lib/home/caravan'
import { FIRST_STOP_STAMP, PATHS, type PathId } from '../../lib/home/caravanPaths'
import { flameStage, type FireView } from '../../lib/home/fire'
import { localDay } from '../../lib/home/localDay'
import { trackEvent } from '../../lib/metrics'
import { earnSpecialStamp } from '../passport/earn'
import { caravanStore } from './caravanStore'
import { CampScene } from './CampScene'
import { Flame } from './flame'
import './caravan.css'
import { Seal } from './Seal'
import { StopArt } from './StopArt'

type Answer = { picked: number; correct: boolean; fire: FireView }

export default function FirstStop({ path }: { path: PathId }) {
  const p = PATHS[path]
  const f = p.first
  const q = f.question
  const [answer, setAnswer] = useState<Answer | null>(null)
  const top = useRef<HTMLElement>(null)
  const result = useRef<HTMLDivElement>(null)

  useEffect(() => { top.current?.focus({ preventScroll: true }); top.current?.scrollIntoView({ block: 'start', behavior: smooth() }) }, [path])
  useEffect(() => { if (answer) result.current?.scrollIntoView({ block: 'nearest', behavior: smooth() }) }, [answer])

  function pick(i: number) {
    if (answer) return
    const correct = i === q.answer
    const r = finishFirstStop(caravanStore.get(), correct, localDay())
    caravanStore.set(r.state)
    trackEvent('first_stop_answer', { path, correct })
    earnSpecialStamp(FIRST_STOP_STAMP, 'نخستین منزل کاروان')
    setAnswer({ picked: i, correct, fire: r.fire })
  }

  return (
    <section ref={top} tabIndex={-1} className="hm-stop" aria-labelledby="hm-stop-h" data-testid="first-stop">
      <p className="hm-kicker">نخستین منزل تو</p>
      <h2 id="hm-stop-h" className="hm-stop-title">{f.title}</h2>
      <p className="hm-stop-when">{f.when}</p>
      <div className="hm-stop-body">
        <StopArt kind={f.art} />
        <div className="hm-story">{f.story.map((s) => <p key={s}>{s}</p>)}</div>
      </div>
      <details className="hm-sources">
        <summary>منابع این منزل</summary>
        <ul>{f.sources.map((s) => <li key={s.title}>{s.url ? <a href={s.url} target="_blank" rel="noopener">{s.title}</a> : s.title}</li>)}</ul>
      </details>

      <fieldset className="hm-q" disabled={!!answer}>
        <legend>{q.prompt}</legend>
        <div className="hm-q-opts">
          {q.options.map((o, i) => (
            <button key={o} type="button" onClick={() => pick(i)} aria-pressed={answer?.picked === i}
              className={`hm-opt ${answer && i === q.answer ? 'is-right' : ''} ${answer && answer.picked === i && !answer.correct ? 'is-wrong' : ''}`}>
              {o}
            </button>
          ))}
        </div>
      </fieldset>

      {answer && (
        <div ref={result} className="hm-after" data-testid="first-stop-done">
          <p className="hm-verdict" role="status">
            {answer.correct ? <><strong>آفرین!</strong> {q.explain}</> : <>نزدیک بود. پاسخ درست «{q.options[q.answer]}» است؛ {q.explain}</>}
          </p>
          {/* the caravan comes to its first caravanserai */}
          <div className="cv cv-first" data-seen="true" data-live="true" data-arrived="true" data-testid="first-arrival">
            <CampScene lit={1} />
            <p className="cv-plaque"><span>کاروان تو به نخستین کاروانسرا رسید</span><b>{p.first.title}</b></p>
          </div>
          <div className="hm-reward">
            <div className="hm-reward-seal">
              <p className="hm-kicker">نخستین مُهر تو</p>
              <Seal title="نخستین منزل کاروان" />
              <p className="hm-small">در <a href="/passport">گذرنامهٔ تاریخ</a> تو نشست.</p>
            </div>
            <div className="hm-reward-fire">
              <Flame streak={answer.fire.streak} stage={flameStage(answer.fire.streak)} dimmed={false} change="first" size="sm" />
              <p className="hm-fire-note">آتش سفرت روشن شد. فردا برگرد تا شعله‌اش بزرگ‌تر شود.</p>
            </div>
          </div>
          <div className="hm-next">
            <a className="hm-btn" href="#road" onClick={() => trackEvent('home_section_click', { section: 'first-stop', to: '#road' })}>حالا راه شاهی را ببین</a>
            <span className="hm-small">منزل بعدی این راه فردا باز می‌شود.</span>
            <a className="hm-link" href={p.stops[0].href} onClick={() => trackEvent('home_section_click', { section: 'first-stop', to: p.stops[0].href })}>پروندهٔ کامل: {p.stops[0].title}</a>
          </div>
          <p className="hm-small hm-route-count">این راه {fa(p.stops.length)} منزل دارد.</p>
        </div>
      )}
    </section>
  )
}

const smooth = (): ScrollBehavior => (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth')
