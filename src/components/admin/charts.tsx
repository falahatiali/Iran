/* The panel's charts, drawn here in SVG and HTML so the panel needs no chart package and the public pages carry none
 * of it: a trend over days (one or more series), a ring of shares, ranked bars, a sparkline and a split meter. Every
 * chart has a text twin for screen readers, a tooltip on hover and on keyboard focus, and its own empty state. */
import { useId, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { num } from '../comments/strings'
import './charts.css'

export const n = (x: number) => num(x, 'fa')
export const pct = (part: number, all: number) => (all > 0 ? Math.round((part / all) * 100) : 0)

/** the chart colours, checked for separation on the card surface (#1e2227) and for colour-blind readers in pairs */
export const PALETTE = ['#4c8dff', '#2fb380', '#f0b429', '#a78bfa', '#f472b6', '#2dd4bf', '#fb7c4c', '#94a3b8'] as const

/** a round top for the axis: 1, 2, 2.5 or 5 times a power of ten */
export function niceMax(v: number): number {
  if (v <= 0) return 4
  const p = 10 ** Math.floor(Math.log10(v))
  const m = [1, 2, 2.5, 5, 10].find((k) => k * p >= v) ?? 10
  return Math.max(4, m * p)
}

const faShortDay = (day: string) => new Intl.DateTimeFormat('fa-IR', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${day}T12:00:00Z`))
const faLongDay = (day: string) => new Intl.DateTimeFormat('fa-IR', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${day}T12:00:00Z`))

export interface Series { label: string; values: number[]; color?: string; /** drawn as a filled area (the first series by default) */ fill?: boolean }

/** A trend over days. Time runs left to right as on every calendar chart; the numbers are Persian. */
export function TrendChart({ days, series, label, height = 220, empty = 'در این دوره هنوز داده‌ای نیست.' }: { days: string[]; series: Series[]; label: string; height?: number; empty?: string }) {
  const id = useId()
  const [at, setAt] = useState<number | null>(null)
  const len = days.length
  const top = niceMax(Math.max(0, ...series.flatMap((s) => s.values)))
  const total = series.reduce((a, s) => a + s.values.reduce((x, y) => x + y, 0), 0)
  const x = (i: number) => (len <= 1 ? 50 : (i / (len - 1)) * 100)
  const y = (v: number) => 100 - (v / top) * 100
  const lines = series.map((s, k) => {
    const pts = s.values.map((v, i) => `${x(i).toFixed(3)},${y(v).toFixed(3)}`)
    return { s, k, color: s.color ?? PALETTE[k % PALETTE.length], line: `M${pts.join('L')}`, area: `M0,100L${pts.join('L')}L100,100Z` }
  })
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(top * f))
  const every = Math.max(1, Math.ceil(len / 7))
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    setAt(Math.max(0, Math.min(len - 1, Math.round(((e.clientX - r.left) / r.width) * (len - 1)))))
  }
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); setAt((a) => Math.min(len - 1, (a ?? -1) + 1)) }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); setAt((a) => Math.max(0, (a ?? len) - 1)) }
    else if (e.key === 'Escape') setAt(null)
  }
  if (!len || total === 0) return <div className="adm-chart-empty" role="note"><span aria-hidden="true">◌</span>{empty}</div>
  return (
    <figure className="adm-trend" aria-labelledby={`${id}-cap`}>
      <figcaption id={`${id}-cap`} className="sr-only">{label}</figcaption>
      <ul className="adm-legend" aria-hidden="true">
        {lines.map(({ s, color }) => <li key={s.label}><i style={{ background: color }} />{s.label}</li>)}
      </ul>
      <div className="adm-trend-body" style={{ blockSize: height }}>
        <ol className="adm-trend-y" aria-hidden="true">{ticks.slice().reverse().map((t) => <li key={t}>{n(t)}</li>)}</ol>
        <div
          className="adm-trend-plot" dir="ltr" tabIndex={0} role="img" aria-label={`${label}؛ با کلیدهای جهت روزها را ببینید`}
          onPointerMove={move} onPointerLeave={() => setAt(null)} onKeyDown={key} onBlur={() => setAt(null)}
        >
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              {lines.map(({ k, color }) => (
                <linearGradient key={k} id={`${id}-g${k}`} x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity=".38" /><stop offset="100%" stopColor={color} stopOpacity="0" />
                </linearGradient>
              ))}
            </defs>
            {ticks.map((t) => <line key={t} className="adm-grid" x1="0" x2="100" y1={y(t)} y2={y(t)} vectorEffect="non-scaling-stroke" />)}
            {lines.map(({ s, k, area }) => (s.fill ?? k === 0) && <path key={`a${k}`} d={area} fill={`url(#${id}-g${k})`} />)}
            {lines.map(({ k, line, color }) => <path key={`l${k}`} d={line} fill="none" stroke={color} strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />)}
            {at != null && <line className="adm-cross" x1={x(at)} x2={x(at)} y1="0" y2="100" vectorEffect="non-scaling-stroke" />}
          </svg>
          {at != null && lines.map(({ s, k, color }) => (
            <span key={k} className="adm-dot" style={{ insetInlineStart: `${x(at)}%`, insetBlockStart: `${y(s.values[at] ?? 0)}%`, background: color }} />
          ))}
          {at != null && (
            <div className="adm-tip" dir="rtl" role="status" style={{ left: `clamp(4.5rem, ${x(at)}%, calc(100% - 4.5rem))` }}>
              <b>{faLongDay(days[at])}</b>
              {lines.map(({ s, color }) => <span key={s.label}><i style={{ background: color }} />{s.label}<bdi>{n(s.values[at] ?? 0)}</bdi></span>)}
            </div>
          )}
        </div>
      </div>
      <ol className="adm-trend-x" dir="ltr" aria-hidden="true">
        {days.map((d, i) => (i % every === 0 || i === len - 1) && <li key={d} style={{ insetInlineStart: `${x(i)}%` }}>{faShortDay(d)}</li>)}
      </ol>
      <table className="sr-only">
        <caption>{label}</caption>
        <thead><tr><th scope="col">روز</th>{series.map((s) => <th key={s.label} scope="col">{s.label}</th>)}</tr></thead>
        <tbody>{days.map((d, i) => <tr key={d}><th scope="row">{faLongDay(d)}</th>{series.map((s) => <td key={s.label}>{n(s.values[i] ?? 0)}</td>)}</tr>)}</tbody>
      </table>
    </figure>
  )
}

export interface Slice { label: string; value: number; color?: string; hint?: string }

/** A ring of shares with its legend; hovering a slice or a legend row lights both. */
export function Donut({ slices, label, center, empty = 'هنوز داده‌ای نیست.' }: { slices: Slice[]; label: string; center?: string; empty?: string }) {
  const [on, setOn] = useState<number | null>(null)
  const all = slices.reduce((a, s) => a + s.value, 0)
  if (all === 0) return <div className="adm-chart-empty" role="note"><span aria-hidden="true">◌</span>{empty}</div>
  let start = 0
  const arcs = slices.map((s, i) => {
    const part = (s.value / all) * 100
    const a = { s, i, color: s.color ?? PALETTE[i % PALETTE.length], dash: `${Math.max(0, part - (slices.length > 1 ? 0.6 : 0))} ${100 - part + (slices.length > 1 ? 0.6 : 0)}`, offset: 25 - start }
    start += part
    return a
  })
  const cur = on != null ? arcs[on] : null
  return (
    <figure className="adm-donut">
      <div className="adm-donut-ring">
        <svg viewBox="0 0 42 42" role="img" aria-label={`${label}: ${slices.map((s) => `${s.label} ${n(pct(s.value, all))}٪`).join('، ')}`}>
          <circle cx="21" cy="21" r="15.915" fill="none" stroke="rgb(255 255 255 / .06)" strokeWidth="5.2" />
          {arcs.map((a) => (
            <circle
              key={a.i} cx="21" cy="21" r="15.915" fill="none" stroke={a.color} strokeWidth={on === a.i ? 6.4 : 5.2}
              strokeDasharray={a.dash} strokeDashoffset={a.offset} data-dim={on != null && on !== a.i ? '' : undefined}
              onPointerEnter={() => setOn(a.i)} onPointerLeave={() => setOn(null)}
            />
          ))}
        </svg>
        <div className="adm-donut-center" aria-hidden="true">
          <b>{cur ? `${n(pct(cur.s.value, all))}٪` : n(all)}</b>
          <small>{cur ? cur.s.label : center ?? 'همه'}</small>
        </div>
      </div>
      <figcaption className="sr-only">{label}</figcaption>
      <ul className="adm-donut-legend">
        {arcs.map((a) => (
          <li key={a.i} data-on={on === a.i ? '' : undefined} onPointerEnter={() => setOn(a.i)} onPointerLeave={() => setOn(null)} title={a.s.hint}>
            <i style={{ background: a.color }} aria-hidden="true" />
            <span className="adm-donut-label"><bdi>{a.s.label}</bdi></span>
            <span className="adm-donut-num">{n(a.s.value)}<small>{n(pct(a.s.value, all))}٪</small></span>
          </li>
        ))}
      </ul>
    </figure>
  )
}

/** ranked bars, longest first as given */
export function BarList({ rows, format = n, empty = 'داده‌ای نیست.', color = PALETTE[0] }: { rows: { label: string; value: number; sub?: string }[]; format?: (v: number) => string; empty?: string; color?: string }) {
  const max = Math.max(1, ...rows.map((r) => r.value))
  if (!rows.length) return <div className="adm-chart-empty" role="note"><span aria-hidden="true">◌</span>{empty}</div>
  return (
    <ol className="adm-bars">
      {rows.map((r) => (
        <li key={r.label}>
          <span className="adm-bars-label"><bdi>{r.label}</bdi>{r.sub && <small>{r.sub}</small>}</span>
          <span className="adm-bars-num">{format(r.value)}</span>
          <span className="adm-bars-track" aria-hidden="true"><i style={{ inlineSize: `${Math.max(1.5, (r.value / max) * 100)}%`, background: color }} /></span>
        </li>
      ))}
    </ol>
  )
}

/** a small line under a number card */
export function Spark({ values, color = PALETTE[0] }: { values: number[]; color?: string }) {
  const top = Math.max(1, ...values)
  if (values.length < 2) return null
  const pts = values.map((v, i) => `${((i / (values.length - 1)) * 100).toFixed(2)},${(30 - (v / top) * 26 - 2).toFixed(2)}`).join(' ')
  return (
    <svg className="adm-spark" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true">
      <polyline points={`0,30 ${pts} 100,30`} fill={color} fillOpacity=".14" stroke="none" />
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.8" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  )
}

/** one bar split into parts, with its key */
export function Meter({ parts, label }: { parts: Slice[]; label: string }) {
  const all = parts.reduce((a, p) => a + p.value, 0)
  return (
    <div className="adm-meter">
      <div className="adm-meter-bar" role="img" aria-label={`${label}: ${parts.map((p) => `${p.label} ${n(pct(p.value, all))}٪`).join('، ')}`}>
        {parts.map((p, i) => p.value > 0 && <i key={p.label} style={{ flexGrow: p.value, background: p.color ?? PALETTE[i % PALETTE.length] }} title={`${p.label}: ${n(p.value)}`} />)}
      </div>
      <ul className="adm-legend">
        {parts.map((p, i) => <li key={p.label}><i style={{ background: p.color ?? PALETTE[i % PALETTE.length] }} />{p.label} <b>{n(p.value)}</b> <small>{n(pct(p.value, all))}٪</small></li>)}
      </ul>
    </div>
  )
}

/** a number card: the figure, its change against the period before, and a sparkline */
export function Stat({ label, value, text, was, spark, tone = 0, hint }: { label: string; value: number; text?: string; was?: number; spark?: number[]; tone?: number; hint?: string }) {
  const delta = was != null && was > 0 ? Math.round(((value - was) / was) * 100) : null
  const color = PALETTE[tone % PALETTE.length]
  return (
    <li className="adm-stat" style={{ ['--tone' as string]: color }} title={hint}>
      <span className="adm-stat-label">{label}</span>
      <b className="adm-stat-value">{text ?? n(value)}</b>
      {delta != null && delta !== 0
        ? <span className="adm-stat-delta" data-up={delta > 0 ? '' : undefined}><i aria-hidden="true">{delta > 0 ? '▲' : '▼'}</i>{n(Math.abs(delta))}٪ <small>نسبت به دورهٔ پیش</small></span>
        : was != null ? <span className="adm-stat-delta"><small>{was === 0 && value > 0 ? 'دورهٔ پیش: هیچ' : 'بدون تغییر'}</small></span> : null}
      {spark && <Spark values={spark} color={color} />}
    </li>
  )
}
