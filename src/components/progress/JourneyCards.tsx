import type { CSSProperties } from 'react'
import { fa } from '../../lib/format'
import { track } from '../../lib/engagement'
import { EMPTY_JOURNEYS, EMPTY_READING, journeyProgress, type JourneysState, type ReadingState } from '../../lib/progress/reading'
import { useProgress } from '../../lib/progress/useProgress'
import type { Journey } from '../../server/engageApi'

/** One card per journey with its progress bar and the next step. */
export function JourneyCards({ journeys, compact = false }: { journeys: Journey[]; compact?: boolean }) {
  const [reading] = useProgress<ReadingState>('reading', EMPTY_READING)
  const [marks] = useProgress<JourneysState>('journeys', EMPTY_JOURNEYS)
  return (
    <ul className={`prog-journeys${compact ? ' is-compact' : ''}`}>
      {journeys.map((j) => {
        const p = reading && marks ? journeyProgress(j.slug, j.steps.map((s) => s.path), reading, marks) : { done: 0, total: j.steps.length, next: j.steps[0]?.path ?? null, started: false }
        const next = j.steps.find((s) => s.path === p.next)
        const pct = Math.round((100 * p.done) / Math.max(1, p.total))
        return (
          <li key={j.slug} className="prog-journey" style={{ '--j': j.accent } as CSSProperties}>
            <a href={`/journeys#${j.slug}`} className="prog-journey-head" onClick={() => track('daily_click', { feature: 'journey', to: j.slug })}>
              <span className="prog-journey-title">{j.title}</span>
              {!compact && <span className="prog-journey-pitch">{j.pitch}</span>}
            </a>
            <div className="prog-journey-progress">
              <span className="prog-bar" role="progressbar" aria-valuemin={0} aria-valuemax={p.total} aria-valuenow={p.done} aria-label={`${fa(p.done)} از ${fa(p.total)} ${j.unit}`}><i style={{ inlineSize: `${Math.max(3, pct)}%` }} /></span>
              <span className="prog-meta">{fa(p.done)} از {fa(p.total)} {j.unit}</span>
            </div>
            {next ? (
              <a className="prog-next" href={next.path} onClick={() => track('daily_click', { feature: 'journey', to: next.path })}>
                <small>{p.started ? `${j.unit} بعدی` : 'آغاز سفر'}</small>
                <b>{next.title}</b>
                <span>{next.blurb}</span>
              </a>
            ) : <p className="prog-next is-done">این سفر را به پایان رساندید 🎉</p>}
          </li>
        )
      })}
    </ul>
  )
}
