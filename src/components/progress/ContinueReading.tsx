import { fa } from '../../lib/format'
import { track } from '../../lib/engagement'
import { EMPTY_READING, resumeHref, type ReadingEntry, type ReadingState } from '../../lib/progress/reading'
import { useProgress } from '../../lib/progress/useProgress'

const pctLabel = (e: ReadingEntry) => (e.pct >= 0.97 ? 'تمام شد' : `${fa(Math.round(e.pct * 100))}٪ خوانده شده`)

/** «ادامه بده»: the reader's last places, newest first. Renders nothing for a first-time visitor. */
export function ContinueReading() {
  const [state] = useProgress<ReadingState>('reading', EMPTY_READING)
  if (!state?.recent.length) return null
  const [main, ...rest] = [...state.recent.filter((e) => e.pct < 0.97), ...state.recent.filter((e) => e.pct >= 0.97)]
  return (
    <section aria-labelledby="cont-h" className="prog-continue">
      <h2 id="cont-h" className="prog-h">ادامه بده</h2>
      <a href={resumeHref(main)} className="prog-main" onClick={() => track('daily_click', { feature: 'continue', to: main.path })}>
        <span className="prog-kind">{main.kind}</span>
        <span className="prog-title">{main.title}</span>
        <span className="prog-bar" aria-hidden="true"><i style={{ inlineSize: `${Math.max(4, Math.round(main.pct * 100))}%` }} /></span>
        <span className="prog-meta">{pctLabel(main)}{main.anchor?.startsWith('b-') ? ` · از بیت ${fa(main.anchor.slice(2))}` : ''}</span>
        <span className="prog-go">ادامه ←</span>
      </a>
      {rest.length > 0 && (
        <ul className="prog-rest">
          {rest.slice(0, 4).map((e) => (
            <li key={e.path}>
              <a href={resumeHref(e)} onClick={() => track('daily_click', { feature: 'continue', to: e.path })}>
                <small>{e.kind}</small> {e.title}
                <span className="prog-bar is-thin" aria-hidden="true"><i style={{ inlineSize: `${Math.max(4, Math.round(e.pct * 100))}%` }} /></span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
