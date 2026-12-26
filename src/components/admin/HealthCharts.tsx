/* One time chart for the health page: lines, a filled area or bars over minutes, hours or days, drawn in SVG with a
 * plain Persian title, a one-line reading hint, round axis numbers, a tooltip on hover and keyboard focus, gaps where the
 * site has no sample, and a text twin for screen readers. Time runs left to right as on every chart. */
import { useId, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { PALETTE, n, niceMax } from './charts'

export interface TimeLine { label: string; values: (number | null)[]; color?: string; /** filled area under the line */ fill?: boolean; dashed?: boolean }
export interface TimeChartProps {
  title: string
  /** one sentence on how to read it */
  hint: string
  times: number[]
  lines: TimeLine[]
  kind?: 'line' | 'bars'
  /** how a value is written: «۱۲۰ میلی‌ثانیه» */
  format: (v: number) => string
  /** the top of the axis is at least this (a limit such as the memory ceiling) */
  min?: number
  /** a horizontal reference line, drawn dashed: «سقف حافظه» */
  limit?: { value: number; label: string }
  step: number
  empty?: string
}

const tehran = (opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('fa-IR', { ...opts, timeZone: 'Asia/Tehran' })
const HOUR_MIN = tehran({ hour: '2-digit', minute: '2-digit' })
const DAY_HOUR = tehran({ weekday: 'short', hour: '2-digit', minute: '2-digit' })
const FULL = tehran({ weekday: 'long', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })
const WEEKDAY = tehran({ weekday: 'short', day: 'numeric' })

export function TimeChart({ title, hint, times, lines, kind = 'line', format, min = 0, limit, step, empty = 'در این بازه هنوز داده‌ای نیست.' }: TimeChartProps) {
  const id = useId()
  const [at, setAt] = useState<number | null>(null)
  const len = times.length
  const all = lines.flatMap((l) => l.values).filter((v): v is number => v != null)
  const top = niceMax(Math.max(min, limit?.value ?? 0, ...all))
  const x = (i: number) => (kind === 'bars' ? ((i + 0.5) / len) * 100 : len <= 1 ? 50 : (i / (len - 1)) * 100)
  const y = (v: number) => 100 - (v / top) * 100
  const xLabel = (t: number) => (step >= 3_600_000 ? WEEKDAY.format(t) : step >= 300_000 && times[len - 1]! - times[0]! > 36 * 3_600_000 ? DAY_HOUR.format(t) : HOUR_MIN.format(t))
  const ticks = [0, 0.5, 1].map((f) => top * f)
  const labelAt = len > 1 ? [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(f * (len - 1))) : [0]

  const paths = lines.map((l, k) => {
    const color = l.color ?? PALETTE[k % PALETTE.length]!
    const segs: string[][] = []
    let cur: string[] = []
    l.values.forEach((v, i) => {
      if (v == null) { if (cur.length) segs.push(cur); cur = []; return }
      cur.push(`${x(i).toFixed(2)},${y(v).toFixed(2)}`)
    })
    if (cur.length) segs.push(cur)
    return { l, color, segs }
  })

  const move = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const f = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))
    setAt(Math.min(len - 1, Math.max(0, Math.round(kind === 'bars' ? f * len - 0.5 : f * (len - 1)))))
  }
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') setAt((a) => Math.max(0, (a ?? len) - 1))
    else if (e.key === 'ArrowRight') setAt((a) => Math.min(len - 1, (a ?? -1) + 1))
    else if (e.key === 'Escape') setAt(null)
  }

  if (!all.length) {
    return (
      <figure className="adm-tc" aria-labelledby={`${id}-t`}>
        <figcaption><b id={`${id}-t`}>{title}</b><small>{hint}</small></figcaption>
        <div className="adm-chart-empty" role="note"><span aria-hidden="true">◌</span>{empty}</div>
      </figure>
    )
  }
  const tip = at != null ? { t: times[at]!, rows: lines.map((l, k) => ({ label: l.label, v: l.values[at] ?? null, color: l.color ?? PALETTE[k % PALETTE.length]! })) } : null
  return (
    <figure className="adm-tc" aria-labelledby={`${id}-t`}>
      <figcaption><b id={`${id}-t`}>{title}</b><small>{hint}</small></figcaption>
      <div className="adm-tc-plot">
        <ol className="adm-tc-y" aria-hidden="true">{ticks.slice().reverse().map((v) => <li key={v}>{format(v)}</li>)}</ol>
        <div className="adm-tc-area" tabIndex={0} role="group" aria-label={`${title}. با کلیدهای چپ و راست نقطه‌ها را ببینید.`} onPointerMove={move} onPointerLeave={() => setAt(null)} onFocus={() => setAt((a) => a ?? len - 1)} onBlur={() => setAt(null)} onKeyDown={key}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {[0, 50, 100].map((g) => <line key={g} x1="0" x2="100" y1={g} y2={g} className="adm-tc-grid" vectorEffect="non-scaling-stroke" />)}
            {limit && <line x1="0" x2="100" y1={y(limit.value)} y2={y(limit.value)} className="adm-tc-limit" vectorEffect="non-scaling-stroke" />}
            {kind === 'bars'
              ? paths.map(({ l, color }) => l.values.map((v, i) => (v ? <rect key={`${l.label}${i}`} x={x(i) - (100 / len) * 0.4} width={(100 / len) * 0.8} y={y(v)} height={100 - y(v)} fill={color} /> : null)))
              : paths.map(({ l, color, segs }) => segs.map((s, i) => (
                <g key={`${l.label}${i}`}>
                  {l.fill && s.length > 1 && <path d={`M${s[0]!.split(',')[0]},100L${s.join('L')}L${s[s.length - 1]!.split(',')[0]},100Z`} fill={color} opacity=".16" />}
                  <path d={s.length === 1 ? `M${s[0]}l.01 0` : `M${s.join('L')}`} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" strokeDasharray={l.dashed ? '5 4' : undefined} vectorEffect="non-scaling-stroke" />
                </g>
              )))}
            {at != null && <line x1={x(at)} x2={x(at)} y1="0" y2="100" className="adm-tc-cursor" vectorEffect="non-scaling-stroke" />}
          </svg>
          {tip && (
            <div className="adm-tc-tip" style={{ insetInlineStart: `${Math.min(70, Math.max(0, x(at!) - 14))}%` }} role="status">
              <b>{FULL.format(tip.t)}</b>
              {tip.rows.map((r) => <span key={r.label}><i style={{ background: r.color }} aria-hidden="true" />{r.label}: <bdi>{r.v == null ? '—' : format(r.v)}</bdi></span>)}
            </div>
          )}
        </div>
        <div className="adm-tc-x" aria-hidden="true">{labelAt.map((i) => <bdi key={i} dir="ltr">{xLabel(times[i]!)}</bdi>)}</div>
      </div>
      {(lines.length > 1 || limit) && (
        <ul className="adm-tc-legend">
          {paths.map(({ l, color }) => <li key={l.label}><i style={{ background: color }} aria-hidden="true" />{l.label}</li>)}
          {limit && <li><i className="adm-tc-limit-key" aria-hidden="true" />{limit.label}: {format(limit.value)}</li>}
        </ul>
      )}
      <p className="adm-tc-sr">{`${title}: ${lines.map((l) => { const v = l.values.filter((q): q is number => q != null); return v.length ? `${l.label} از ${format(Math.min(...v))} تا ${format(Math.max(...v))}` : '' }).filter(Boolean).join('، ')}. جمعاً ${n(len)} نقطه.`}</p>
    </figure>
  )
}
