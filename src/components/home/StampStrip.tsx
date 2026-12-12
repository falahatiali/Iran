/* The path drawn stop by stop: a seal on every stop already seen, a dashed ring on the rest, a line joining them
 * (gold as far as the reader has come) and a camel waiting at the next stop. Tapping a seal names its stop. */
import { useEffect, useRef, useState } from 'react'
import { fa } from '../../lib/format'
import type { CaravanPath } from '../../lib/home/caravanPaths'
import { Camel } from './Camel'

export function StampStrip({ path, seen }: { path: CaravanPath; seen: (href: string, i: number) => boolean }) {
  const [shown, setShown] = useState<number | null>(null)
  const on = path.stops.map((s, i) => seen(s.href, i))
  const earned = on.filter(Boolean).length
  const next = on.indexOf(false)
  const row = useRef<HTMLOListElement>(null)
  // on a narrow screen the row scrolls sideways: bring the next stop to the middle (the row only, never the page)
  useEffect(() => {
    const r = row.current
    const li = r?.children[next < 0 ? on.length - 1 : next] as HTMLElement | undefined
    if (r && li && r.scrollWidth > r.clientWidth) r.scrollLeft = li.offsetLeft - (r.clientWidth - li.offsetWidth) / 2
  }, [next, on.length])
  return (
    <section className="hm-strip" aria-labelledby="hm-strip-h">
      <p id="hm-strip-h" className="hm-kicker">مُهرهای راه {path.title} · {fa(earned)} از {fa(path.stops.length)}</p>
      <ol ref={row} className="hm-strip-row">
        {path.stops.map((s, i) => (
          <li key={s.href} data-on={on[i] || undefined} data-next={i === next || undefined} style={{ ['--i' as string]: i }}>
            {i === next && <svg className="cv-here" viewBox="0 0 60 46" aria-hidden="true" focusable="false"><Camel /></svg>}
            <button type="button" className={`hm-stamp ${on[i] ? 'is-on' : ''}`} aria-pressed={shown === i}
              aria-label={`منزل ${fa(i + 1)}: ${s.title}${on[i] ? '، مُهر گرفته' : '، هنوز نه'}`} onClick={() => setShown(shown === i ? null : i)}>
              {on[i] ? <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path d="M24 3 l5.2 8.4 9.6-2.2-2.2 9.6 8.4 5.2-8.4 5.2 2.2 9.6-9.6-2.2-5.2 8.4-5.2-8.4-9.6 2.2 2.2-9.6-8.4-5.2 8.4-5.2-2.2-9.6 9.6 2.2z" /><circle cx="24" cy="24" r="6.5" /></svg> : <span>{fa(i + 1)}</span>}
            </button>
            <span className="cv-stop" aria-hidden="true">{s.title}</span>
          </li>
        ))}
      </ol>
      <p className="hm-strip-name" role="status">{shown !== null && <>منزل {fa(shown + 1)}: <a href={path.stops[shown].href}>{path.stops[shown].title}</a></>}</p>
    </section>
  )
}
