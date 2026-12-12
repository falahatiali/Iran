/* The almanac's live part: loaded in the browser after the page is up, so the prerendered HTML carries no date and
 * the entry bundle none of this code. One clock drives everything and sleeps while the panel is off screen. */
import { useMemo, useState } from 'react'
import { wallIn, dayAt } from '../../lib/almanac/clock'
import type { Day } from '../../lib/almanac/convert'
import { useInView } from '../home/useInView'
import { ClockCard } from './ClockCard'
import { Converter } from './Converter'
import { DayPanel } from './DayPanel'
import { MonthGrid, type View } from './MonthGrid'
import { useNow } from './useNow'
import { WorldClocks } from './WorldClocks'
import './almanac.css'

export default function AlmanacLive() {
  const seen = useInView<HTMLDivElement>()
  const now = useNow(seen.live)
  const wall = useMemo(() => (now ? wallIn('Asia/Tehran', now) : null), [now])
  const today: Day | null = useMemo(() => (wall ? dayAt('Asia/Tehran', now!) : null), [wall, now])
  const [pick, setPick] = useState<Day | null>(null)
  const [month, setMonth] = useState<View | null>(null)
  const selected = pick ?? today
  const view: View | null = month ?? (today ? { y: today.j.y, m: today.j.m } : null)
  return (
    <div ref={seen.ref} className="al-live" data-testid="almanac-live" data-ready={today ? '1' : undefined}>
      <ClockCard wall={wall} day={today} />
      {selected && view && today ? (
        <>
          <MonthGrid view={view} onView={setMonth} selected={selected} onSelect={(d) => setPick(d.n === today.n && !pick ? null : d)} today={today} />
          <DayPanel day={selected} isToday={selected.n === today.n} />
          <Converter today={today} />
          <WorldClocks now={now!} />
        </>
      ) : <div className="al-skel" style={{ gridColumn: '1 / -1', blockSize: '30rem' }} />}
    </div>
  )
}
