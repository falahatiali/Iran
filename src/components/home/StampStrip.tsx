/* The path's stops as a strip of seals: earned ones gold, the rest dashed. Tapping one names the stop. */
import { useState } from 'react'
import { fa } from '../../lib/format'
import type { CaravanPath } from '../../lib/home/caravanPaths'

export function StampStrip({ path, seen }: { path: CaravanPath; seen: (href: string, i: number) => boolean }) {
  const [shown, setShown] = useState<number | null>(null)
  const earned = path.stops.filter((s, i) => seen(s.href, i)).length
  return (
    <section className="hm-strip" aria-labelledby="hm-strip-h">
      <p id="hm-strip-h" className="hm-kicker">مُهرهای راه {path.title} · {fa(earned)} از {fa(path.stops.length)}</p>
      <ol className="hm-strip-row">
        {path.stops.map((s, i) => {
          const on = seen(s.href, i)
          return (
            <li key={s.href}>
              <button type="button" className={`hm-stamp ${on ? 'is-on' : ''}`} aria-pressed={shown === i}
                aria-label={`منزل ${fa(i + 1)}: ${s.title}${on ? '، مُهر گرفته' : '، هنوز نه'}`} onClick={() => setShown(shown === i ? null : i)}>
                {on ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4l2.4 5 5.6.6-4.2 3.8 1.2 5.6L12 16.2 7 19l1.2-5.6L4 9.6 9.6 9z" /></svg> : <span>{fa(i + 1)}</span>}
              </button>
            </li>
          )
        })}
      </ol>
      <p className="hm-strip-name" role="status">{shown !== null && <>منزل {fa(shown + 1)}: <a href={path.stops[shown].href}>{path.stops[shown].title}</a></>}</p>
    </section>
  )
}
