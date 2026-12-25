import { Link } from '@tanstack/react-router'
import { BASEMAP, LAND_PATH } from '../../data/basemap'
import type { HouseSummary } from '../../data/houses/types'

const project = ([lon, lat]: [number, number]) => {
  const k = (BASEMAP.scale * Math.PI) / 180
  return [BASEMAP.width / 2 + (lon - BASEMAP.center[0]) * k, BASEMAP.height / 2 - (lat - BASEMAP.center[1]) * k] as const
}
const [X0, Y0] = project([43.2, 40.4])
const [X1, Y1] = project([63.8, 24.6])
const VIEW = `${X0.toFixed(1)} ${Y0.toFixed(1)} ${(X1 - X0).toFixed(1)} ${(Y1 - Y0).toFixed(1)}`
const SEAS: { name: string; at: [number, number] }[] = [
  { name: 'دریای کاسپین', at: [51.2, 39.2] },
  { name: 'خلیج فارس', at: [51.6, 27.4] },
]

/** The seats on a map of Iran. A full dot is a seat named in a record of the house's own time; a ring is a seat that
 * later writers report. A house whose seat is not known is left off the map and named under it. */
export function HouseMap({ items, highlight, className }: { items: readonly HouseSummary[]; highlight?: string; className?: string }) {
  const shown = items.filter((h) => h.seatNote !== 'unknown')
  const pts = shown.map((h) => ({ h, p: project(h.coord) }))
  // a label goes east of its dot, else west, below or above: whichever is free first
  type Box = [number, number, number, number]
  const boxes: Box[] = pts.map(({ p: [x, y] }) => [x - 5, y - 5, x + 5, y + 5])
  const label = pts.map(({ h, p: [x, y] }) => {
    const w = h.name.length * 4.6 + 4
    const tries: { box: Box; x: number; y: number; anchor: 'start' | 'end' | 'middle' }[] = [
      { box: [x + 4, y - 6, x + 6 + w, y + 6], x: x + 6.5, y: y + 3, anchor: 'end' },
      { box: [x - 6 - w, y - 6, x - 4, y + 6], x: x - 6.5, y: y + 3, anchor: 'start' },
      { box: [x - w / 2, y + 5, x + w / 2, y + 17], x, y: y + 13.5, anchor: 'middle' },
      { box: [x - w / 2, y - 17, x + w / 2, y - 5], x, y: y - 7.5, anchor: 'middle' },
    ]
    const own = pts.findIndex((q) => q.h.slug === h.slug)
    const free = (b: Box) => b[0] >= X0 && b[2] <= X1 && boxes.every((o, k) => k === own || b[2] < o[0] || b[0] > o[2] || b[3] < o[1] || b[1] > o[3])
    const pick = tries.find((t) => free(t.box)) ?? tries[0]
    boxes.push(pick.box)
    return pick
  })
  return (
    <svg viewBox={VIEW} role="img" aria-label="نقشهٔ جایگاه خاندان‌های بزرگ ایران" className={className} style={{ direction: 'rtl' }}>
      <defs>
        <radialGradient id="hs-sea" cx="50%" cy="45%" r="70%"><stop offset="0" stopColor="#123a6b" /><stop offset="1" stopColor="#081833" /></radialGradient>
        <linearGradient id="hs-land" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4a3d26" /><stop offset=".55" stopColor="#3a2e1b" /><stop offset="1" stopColor="#2a2114" /></linearGradient>
      </defs>
      <rect x={X0} y={Y0} width={X1 - X0} height={Y1 - Y0} fill="url(#hs-sea)" />
      <path d={LAND_PATH} fill="url(#hs-land)" stroke="#d9b45a" strokeOpacity=".5" strokeWidth=".6" />
      {SEAS.map((s) => { const [x, y] = project(s.at); return <text key={s.name} x={x} y={y} textAnchor="middle" fontSize="7" fill="#9be7df" fillOpacity=".55" fontStyle="italic">{s.name}</text> })}
      {pts.map(({ h, p: [x, y] }, i) => {
        const on = highlight === h.slug
        const dim = !!highlight && !on
        const solid = h.seatNote === 'attested'
        const mark = (
          <g opacity={dim ? 0.5 : 1}>
            {on && <circle cx={x} cy={y} r="10" fill={h.accent} opacity=".3" />}
            <circle cx={x} cy={y} r={on ? 4.6 : 3.6} fill={solid ? h.accent : '#070d1f'} stroke={h.accent} strokeWidth="1.6" />
            <text x={label[i].x} y={label[i].y} textAnchor={label[i].anchor} fontSize={on ? 10 : 8.4} fontWeight={on ? 800 : 700} fill={on ? '#f2d68b' : '#f6efe1'} paintOrder="stroke" stroke="#070d1f" strokeWidth="2.6">{h.name}</text>
            <title>{`${h.name} · ${h.seat}`}</title>
          </g>
        )
        return on
          ? <g key={h.slug}>{mark}</g>
          : <Link key={h.slug} to="/houses/$slug" params={{ slug: h.slug }} aria-label={`خاندان ${h.name}`} className="civ-map-dot">{mark}</Link>
      })}
    </svg>
  )
}

export function HouseMapKey({ items }: { items: readonly HouseSummary[] }) {
  const off = items.filter((h) => h.seatNote === 'unknown').map((h) => h.name)
  return (
    <p className="mt-2 px-2 text-xs leading-6 text-ivory/55">
      <span className="inline-block size-2.5 rounded-full bg-gold align-middle" aria-hidden="true" /> جایگاهی که در سند همان روزگار آمده ·{' '}
      <span className="inline-block size-2.5 rounded-full border-2 border-gold align-middle" aria-hidden="true" /> جایگاهی که نویسندگان پسین گفته‌اند.
      {off.length > 0 && ` جایگاه خاندان ${off.join(' و ')} دانسته نیست و روی نقشه نیامده است.`}
    </p>
  )
}
