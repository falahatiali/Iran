import type { Clue } from '../../lib/chistan/game'
import { fa } from '../../lib/format'
import { Redacted } from './Redacted'

/** How hard each clue is, from the first to the sixth. */
export const LEVELS = ['بسیار دشوار', 'دشوار', 'میانه', 'میانه', 'آسان', 'بسیار آسان'] as const

/** One clue: a sealed tile while locked; it turns over (remounts, so the turn plays once) when its candle goes out. */
export function ClueCard({ clue, n, open, fresh }: { clue?: Clue; n: number; open: boolean; fresh: boolean }) {
  const level = LEVELS[n - 1] ?? ''
  if (!open || !clue) {
    return (
      <li key="locked" className="ch-clue is-locked" aria-label={`سرنخ ${fa(n)}، ${level}، هنوز مهر و موم است`}>
        <span className="ch-clue-n">{fa(n)}</span>
        <span className="ch-seal" aria-hidden="true" />
        <span className="ch-clue-locked">سرنخ {level}؛ با خاموش شدن شمعی گشوده می‌شود</span>
      </li>
    )
  }
  return (
    <li key="open" className={`ch-clue is-open${fresh ? ' is-fresh' : ''}`} style={{ ['--i' as string]: n }}>
      <span className="ch-clue-n">{fa(n)}</span>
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
