/* A single instalment someone sent. It opens if it had arrived on the sender's journey (the `from` day in the link)
 * or has arrived on the reader's own; otherwise only the invitation shows, and nothing of the text. */
import { useEffect } from 'react'
import { Link } from '@tanstack/react-router'
import { progressOf, type Series } from '../../lib/replay/engine'
import { step } from '../../lib/share/steps'
import { InstalmentView } from './Instalment'
import { useJourney } from './useJourney'
import './replay.css'

export function ReplayShared({ series, index, from }: { series: Series; index: number; from?: string }) {
  const { ready, start, today } = useJourney(series.id)
  const item = series.instalments[index]
  const arrived = (s?: string | null) => !!(s && today && (progressOf(series, s, today)?.open ?? 0) > index)
  const open = arrived(from) || arrived(start)
  useEffect(() => { step('replay', 'open', { series: series.id, shared: true }) }, [series.id])
  return (
    <main className="rp-root">
      <header className="rp-hero">
        <p className="rp-kicker"><Link to="/replay">نامه می‌رسد</Link></p>
        <h1>{series.title}</h1>
      </header>
      {!ready ? <p className="rp-status">&nbsp;</p> : open ? <InstalmentView series={series} item={item} headingLevel={2} /> : (
        <section className="rp-start">
          <h2>این بخش هنوز به تو نرسیده است</h2>
          <p>کسی بخشی از این سفر را برایت فرستاده؛ ولی در این سفر هر بخش در روز خودش باز می‌شود. اگر از امروز شروع کنی، به این بخش هم می‌رسی.</p>
        </section>
      )}
      <p className="rp-foot"><Link className="rp-cta" to="/replay/$series" params={{ series: series.id }} onClick={() => step('replay', 'to-journey', { series: series.id })}>{start ? 'برگرد به سفر خودت' : 'سفر خودت را شروع کن'}</Link></p>
    </main>
  )
}
