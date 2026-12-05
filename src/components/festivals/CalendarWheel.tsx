import { useNavigate } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import { dayOfYear, MONTHS, monthLength, type JalaliDate } from '../../data/festivals/calendar'
import { SEASON_LABEL } from '../../data/festivals/catalog'
import type { FestivalSummary, Season } from '../../data/festivals/types'
import { gregorianLabel, REFERENCE_YEAR, tehranToday, yearFraction } from '../../data/festivals/upcoming'
import { emblemPaths, FestivalIcon } from './FestivalIcon'

export const SEASON_COLOR: Record<Season, string> = { spring: '#7fd18b', summer: '#f2c14e', autumn: '#e8743b', winter: '#6fa8ff' }
const SEASONS: Season[] = ['spring', 'summer', 'autumn', 'winter']

const R = 168 // the ring
const LANE = [R, R - 38] // marker lanes, outer then inner, so neighbours a few days apart do not overlap
const deg = (t: number) => t * 360 - 90
const at = (t: number, r: number) => {
  const a = (deg(t) * Math.PI) / 180
  return [Math.cos(a) * r, Math.sin(a) * r] as const
}
function arc(t0: number, t1: number, r: number) {
  const [x0, y0] = at(t0, r)
  const [x1, y1] = at(t1, r)
  return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 ${t1 - t0 > 0.5 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`
}

interface Marker { f: FestivalSummary; t: number; lane: number }

/** Greedy lanes: a marker within 9° of the last one on the outer lane drops to the inner lane. */
function layout(items: readonly FestivalSummary[]): Marker[] {
  const placed = items.flatMap((f) => { const t = yearFraction(f); return t === null ? [] : [{ f, t }] }).sort((a, b) => a.t - b.t)
  const out: Marker[] = []
  let lastOuter = -1
  for (const p of placed) {
    const near = lastOuter >= 0 && (p.t - lastOuter) * 360 < 9
    const wraps = !near && out.length > 0 && (1 - p.t + out[0].t) * 360 < 9 && out[0].lane === 0
    const lane = near || wraps ? 1 : 0
    if (lane === 0) lastOuter = p.t
    out.push({ ...p, lane })
  }
  return out
}

/** The Solar Hijri year as a ring: months by season, each festival at its day, and a needle at today (set after
 * hydration, so the server and the first client paint agree). Hover or focus a festival to read it in the centre. */
export function CalendarWheel({ items, className }: { items: readonly FestivalSummary[]; className?: string }) {
  const navigate = useNavigate()
  const markers = useMemo(() => layout(items), [items])
  const [today, setToday] = useState<JalaliDate | null>(null)
  const [focus, setFocus] = useState<FestivalSummary | null>(null)
  useEffect(() => { setToday(tehranToday(new Date())) }, [])

  const months = MONTHS.map((name, i) => {
    const t0 = dayOfYear(i + 1, 1) / 365
    const t1 = (dayOfYear(i + 1, 1) + monthLength(REFERENCE_YEAR, i + 1)) / 365
    return { name, t0, t1, season: SEASONS[Math.floor(i / 3)] }
  })
  const todayT = today ? dayOfYear(today.m, today.d) / 365 : null

  return (
    <div className={`fest-wheel relative ${className ?? ''}`}>
      <svg viewBox="-215 -215 430 430" className="block h-auto w-full" role="group" aria-label="گردونهٔ سال خورشیدی و جای هر جشن در آن">
        <defs>
          <radialGradient id="fw-core"><stop offset="0" stopColor="#1a2550" /><stop offset="1" stopColor="#070d1f" /></radialGradient>
        </defs>
        <circle r="205" fill="none" stroke="rgb(217 180 90 / .14)" />
        <circle r={R - 58} fill="url(#fw-core)" stroke="rgb(217 180 90 / .18)" />
        {/* day ticks */}
        <g className="fw-ticks" stroke="rgb(242 214 139 / .28)">
          {Array.from({ length: 73 }, (_, i) => { const [x0, y0] = at(i / 73, 192); const [x1, y1] = at(i / 73, i % 6 === 0 ? 182 : 187); return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} /> })}
        </g>
        {/* months, coloured by season */}
        {months.map((m, i) => (
          <g key={m.name}>
            <path d={arc(m.t0 + 0.003, m.t1 - 0.003, R)} className="fw-month" stroke={SEASON_COLOR[m.season]} style={{ ['--i' as string]: i }} pathLength={1} />
            {(() => { const [x, y] = at((m.t0 + m.t1) / 2, 200); return <text x={x} y={y} className="fw-month-name" textAnchor="middle" dominantBaseline="middle">{m.name}</text> })()}
          </g>
        ))}
        {/* seasons, inside */}
        {SEASONS.map((s, i) => { const [x, y] = at(i / 4 + 0.125, R - 84); return <text key={s} x={x} y={y} className="fw-season" fill={SEASON_COLOR[s]} textAnchor="middle" dominantBaseline="middle">{SEASON_LABEL[s]}</text> })}
        {/* today */}
        {todayT !== null && (
          <g className="fw-needle" style={{ ['--a' as string]: `${todayT * 360}deg` }}>
            <line x1="0" y1="0" x2="0" y2={-(R + 26)} />
            <circle cy={-(R + 26)} r="4.5" />
          </g>
        )}
        <circle r="5" fill="#f2d68b" />
        {/* festivals */}
        {markers.map(({ f, t, lane }, i) => {
          const r = LANE[lane]
          const [x, y] = at(t, r)
          const [lx, ly] = at(t, r === R ? R - 15 : r + 15)
          const href = `/festivals/${f.slug}`
          return (
            <a
              key={f.slug}
              href={href}
              className="fw-marker"
              style={{ ['--i' as string]: i, ['--c' as string]: f.accent }}
              aria-label={`${f.name}، ${f.dateLabel}`}
              onMouseEnter={() => setFocus(f)}
              onMouseLeave={() => setFocus(null)}
              onFocus={() => setFocus(f)}
              onBlur={() => setFocus(null)}
              onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; e.preventDefault(); void navigate({ to: '/festivals/$slug', params: { slug: f.slug } }) }}
            >
              {lane === 1 && <line x1={lx} y1={ly} x2={x} y2={y} className="fw-stem" />}
              <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`}>
                <circle r="17" className="fw-dot" />
                <svg x="-12" y="-12" width="24" height="24" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" className="fw-ico" aria-hidden="true">
                  {emblemPaths(f.icon)}
                </svg>
              </g>
            </a>
          )
        })}
      </svg>
      <div className="pointer-events-none absolute inset-0 grid place-items-center" aria-live="polite">
        <div className="w-[46%] text-center">
          {focus ? (
            <>
              <FestivalIcon name={focus.icon} className="mx-auto size-10 sm:size-12" />
              <p className="mt-1 text-lg font-black leading-tight text-ivory sm:text-2xl">{focus.name}</p>
              <p className="mt-1 text-xs font-bold sm:text-sm" style={{ color: focus.accent }}>{focus.dateLabel}</p>
              {gregorianLabel(focus) && <p className="mt-0.5 text-[0.7rem] text-ivory/50">حدود {gregorianLabel(focus)}</p>}
            </>
          ) : (
            <>
              <p className="text-[0.7rem] font-bold text-turquoise-soft sm:text-xs">گاه‌شمار خورشیدی</p>
              <p className="mt-1 text-xl font-black text-gilded sm:text-3xl">سال جشن‌ها</p>
              <p className="mt-1 text-[0.7rem] leading-5 text-ivory/55 sm:text-xs">روی هر نشان بروید یا بزنید</p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

