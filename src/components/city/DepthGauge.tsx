import { useEffect, useState } from 'react'

export interface GaugeStop { id: string; name: string; span: string }

/** The depth gauge beside the dig: which layer is under the reader's eye. A sticky pill on phones, a scale on wide screens.
 * Server-rendered on the first layer; the observer only moves the highlight. */
export function DepthGauge({ stops }: { stops: GaugeStop[] }) {
  const [active, setActive] = useState(0)
  useEffect(() => {
    const els = stops.map((s) => document.querySelector<HTMLElement>(`[data-layer="${s.id}"]`)).filter((e): e is HTMLElement => Boolean(e))
    if (!els.length || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue
        const i = els.indexOf(e.target as HTMLElement)
        if (i >= 0) setActive(i)
      }
    }, { rootMargin: '-45% 0px -50% 0px' })
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [stops])
  const cur = stops[active]
  const depth = stops.length > 1 ? active / (stops.length - 1) : 0
  return (
    <aside className="dig-gauge" aria-label="نشانگر عمق کاوش">
      <p className="dig-gauge-now" aria-live="polite" data-testid="depth-now">
        <span className="dig-gauge-label">عمق</span>
        <b>{cur?.name}</b>
        <small>{cur?.span}</small>
      </p>
      <div className="dig-gauge-bar" aria-hidden="true"><span style={{ transform: `scaleY(${Math.max(0.04, depth)})` }} /></div>
      <ol className="dig-gauge-scale">
        {stops.map((s, i) => <li key={s.id} className={i === active ? 'is-on' : undefined}><a href={`#layer-${s.id}`}>{s.name}</a></li>)}
      </ol>
    </aside>
  )
}
