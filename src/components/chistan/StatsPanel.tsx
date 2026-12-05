import { stats, type ChistanState } from '../../lib/chistan/game'
import { fa } from '../../lib/format'

export function StatsPanel({ state, today }: { state: ChistanState; today: string }) {
  const s = stats(state, today)
  const max = Math.max(1, ...s.dist)
  return (
    <section className="ch-stats" aria-labelledby="ch-stats-h">
      <h2 id="ch-stats-h">آمار شما</h2>
      <dl className="ch-stat-grid">
        <div><dt>بازی</dt><dd>{fa(s.played)}</dd></div>
        <div><dt>درصد برد</dt><dd>{fa(s.played ? Math.round((100 * s.won) / s.played) : 0)}</dd></div>
        <div><dt>پیاپی</dt><dd>{fa(s.streak)}</dd></div>
        <div><dt>بیشترین پیاپی</dt><dd>{fa(s.best)}</dd></div>
      </dl>
      <p className="ch-treasury"><span>گنجینهٔ امتیاز شما</span><b>⭐ {fa(s.points)}</b></p>
      <ol className="ch-dist" aria-label="پخش شمار حدس‌ها در بردها">
        {s.dist.map((n, i) => (
          <li key={i}><span>{fa(i + 1)}</span><b style={{ inlineSize: `${Math.max(8, (100 * n) / max)}%` }}>{fa(n)}</b></li>
        ))}
      </ol>
      <p className="ch-note">آمار روی همین دستگاه نگه داشته می‌شود.</p>
    </section>
  )
}
