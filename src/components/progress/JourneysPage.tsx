import type { CSSProperties } from 'react'
import { fa } from '../../lib/format'
import { track } from '../../lib/engagement'
import { EMPTY_JOURNEYS, EMPTY_READING, isRead, journeyProgress, toggleMark, type JourneysState, type ReadingState } from '../../lib/progress/reading'
import { useProgress } from '../../lib/progress/useProgress'
import type { Journey } from '../../server/engageApi'
import { JourneyCards } from './JourneyCards'
import { WeeklyLink } from './WeeklyLink'
import './progress.css'

/** /journeys: every journey's steps with a tick for each page read (or marked by hand). */
export function JourneysPage({ journeys }: { journeys: Journey[] }) {
  const [reading] = useProgress<ReadingState>('reading', EMPTY_READING)
  const [marks, saveMarks] = useProgress<JourneysState>('journeys', EMPTY_JOURNEYS)
  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <header className="text-center">
        <p className="text-sm font-bold tracking-[0.2em] text-turquoise-soft">گام به گام</p>
        <h1 className="mt-2 text-4xl md:text-5xl font-black text-gilded leading-[1.4]">سفرها</h1>
        <p className="read mx-auto mt-4 max-w-2xl text-ivory/75">مسیرهایی از میان صفحه‌های همین سایت، به ترتیب. هر صفحه‌ای را که تا نیمه بخوانید، تیک می‌خورد؛ می‌توانید خودتان هم علامت بزنید. پیشرفت شما روی همین دستگاه می‌ماند.</p>
      </header>
      <div className="mt-10"><JourneyCards journeys={journeys} compact /></div>
      {journeys.map((j) => {
        const p = reading && marks ? journeyProgress(j.slug, j.steps.map((s) => s.path), reading, marks) : null
        return (
          <section key={j.slug} id={j.slug} className="prog-full scroll-mt-24" style={{ '--j': j.accent } as CSSProperties} aria-labelledby={`h-${j.slug}`}>
            <h2 id={`h-${j.slug}`} className="prog-full-title">{j.title}</h2>
            <p className="read text-ivory/75 mt-2">{j.pitch}</p>
            {p && <p className="prog-meta mt-2">{fa(p.done)} از {fa(p.total)} {j.unit}</p>}
            <WeeklyLink slug={j.slug} unit={j.unit} />
            <ol className="prog-steps">
              {j.steps.map((s, i) => {
                const done = reading && marks ? isRead(reading, marks, j.slug, s.path) : false
                return (
                  <li key={s.path} className={done ? 'is-done' : p?.next === s.path ? 'is-next' : ''}>
                    <span className="prog-step-n" aria-hidden="true">{done ? '✓' : fa(i + 1)}</span>
                    <a href={s.path} onClick={() => track('daily_click', { feature: 'journey', to: s.path })}>
                      <b>{s.title}</b>
                      <span>{s.blurb}</span>
                    </a>
                    <button type="button" className="prog-mark" aria-pressed={done} onClick={() => marks && saveMarks(toggleMark(marks, j.slug, s.path))}>
                      {done ? 'خوانده‌ام' : 'علامت بزن'}
                    </button>
                  </li>
                )
              })}
            </ol>
          </section>
        )
      })}
    </div>
  )
}
