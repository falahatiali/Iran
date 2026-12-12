/* «تقویم و ساعت» on the home page, under the caravan, and on /calendar. The shell is static (a heading and a held
 * space); the live panel is a separate chunk that loads once the page is idle, so the home page stays light. */
import { useEffect, useState, type ComponentType } from 'react'
import { trackEvent } from '../../lib/metrics'
import './almanac-shell.css'

export function AlmanacSection({ page = false }: { page?: boolean }) {
  const [Live, setLive] = useState<ComponentType | null>(null)
  useEffect(() => {
    let live = true
    const load = () => void import('./AlmanacLive').then((m) => { if (live) setLive(() => m.default) })
    // the home page loads it when idle (or after a moment); the calendar page at once
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (h: number) => void }
    if (page) load()
    else if (w.requestIdleCallback) { const h = w.requestIdleCallback(load, { timeout: 2500 }); return () => { live = false; w.cancelIdleCallback?.(h) } }
    else { const t = setTimeout(load, 1200); return () => { live = false; clearTimeout(t) } }
    return () => { live = false }
  }, [page])
  return (
    <section className={page ? 'al-section al-page' : 'al-section'} id="almanac" aria-labelledby="al-h" data-testid="almanac">
      {!page && (
        <div className="al-head">
          <div>
            <p className="gw-kicker">هر روز، به وقت تهران</p>
            <h2 id="al-h" className="al-h2">تقویم و ساعت</h2>
          </div>
          <a className="gw-more" href="/calendar" onClick={() => trackEvent('home_section_click', { section: 'almanac', to: '/calendar' })}>تقویم کامل و مناسبت‌های سال</a>
        </div>
      )}
      <div className="al al-slot">{Live ? <Live /> : <div className="al-skel" style={{ blockSize: '30rem' }} />}</div>
    </section>
  )
}
