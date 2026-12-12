import type { Clue } from '../../lib/chistan/game'
import { fa } from '../../lib/format'
import { Redacted } from './Redacted'

/** How hard each clue is, from the first to the sixth. */
export const LEVELS = ['بسیار دشوار', 'دشوار', 'میانه', 'میانه', 'آسان', 'بسیار آسان'] as const

/** One opened clue, as a leaf of a manuscript: its number, where it comes from, the riddle's voice, the sourced text.
 * `fresh` marks the one a wrong guess has just opened (it turns over once); `now` the newest one on the page. */
export function ClueCard({ clue, n, fresh, now }: { clue: Clue; n: number; fresh: boolean; now: boolean }) {
  const level = LEVELS[n - 1] ?? ''
  return (
    <li className={`ch-clue is-open${fresh ? ' is-fresh' : ''}${now ? ' is-now' : ''}`} style={{ ['--i' as string]: n }}>
      <span className="ch-clue-n" aria-label={`سرنخ ${fa(n)}`}>{fa(n)}</span>
      <div className="ch-clue-body">
        <p className="ch-clue-meta"><span className="ch-clue-label">{clue.label}</span><span className={`ch-level is-l${n}`}>{level}</span></p>
        {clue.lead && <p className="ch-clue-lead">{clue.lead}</p>}
        <p className="ch-clue-text"><Redacted text={clue.text} /></p>
        <details className="ch-src"><summary>منبع</summary>
          <ul>{clue.sources.map((s, i) => <li key={i}>{s.url ? <a href={s.url} {...(s.url.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{s.title}</a> : s.title}</li>)}</ul>
        </details>
      </div>
    </li>
  )
}
