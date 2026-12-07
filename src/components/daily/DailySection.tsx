import type { ReactNode } from 'react'
import { useEffect, useRef } from 'react'
import { Reveal } from '../Reveal'
import { track } from '../../lib/engagement'
import { TodayInHistory } from './TodayInHistory'
import { VerseOfDay } from './VerseOfDay'
import { useTehranDay } from './useTehranDay'
import { GameTeaser } from './GameTeaser'
import { BirthdayDoor } from './BirthdayDoor'
import '../library/naskh.css'
import './daily.css'

/** The homepage's daily corner: what changes every day and gives a reason to come back tomorrow.
 * Everything inside depends on the Tehran date, so it renders after hydration; the prerendered page holds a calm placeholder. */
export function DailySection({ children }: { children?: ReactNode }) {
  const day = useTehranDay()
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { track('daily_view', { feature: 'home' }); io.disconnect() }
    }, { threshold: 0.3 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <section ref={ref} id="daily" aria-labelledby="daily-h" className="daily scroll-mt-20 mx-auto max-w-7xl px-4 pt-16">
      <Reveal>
        <p className="text-center text-sm font-bold tracking-[0.2em] text-turquoise-soft">هر روز، یک برگ تازه</p>
        <h2 id="daily-h" className="mt-2 text-center text-3xl md:text-5xl font-black text-gilded leading-[1.4]">امروز با تاریخ ایران</h2>
      </Reveal>
      {children}
      {day ? <GameTeaser today={day.today} /> : <div className="daily-game is-skel" aria-hidden="true" />}
      <BirthdayDoor />
      <div className="daily-grid mt-5">
        {day ? <TodayInHistory today={day.today} /> : <article className="daily-card daily-today" aria-busy="true"><ul className="daily-skeleton">{[0, 1, 2].map((i) => <li key={i} />)}</ul></article>}
        <div className="daily-side">
          {day ? <VerseOfDay dayNum={day.dayNum} mode="bayt" /> : <article className="daily-card daily-verse" aria-busy="true" />}
          {day ? <VerseOfDay dayNum={day.dayNum} mode="fal" /> : <article className="daily-card daily-verse" aria-busy="true" />}
        </div>
      </div>
    </section>
  )
}
