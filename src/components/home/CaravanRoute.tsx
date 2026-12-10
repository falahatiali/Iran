/* The hero's drawing: the caravan's road from Shush to Tehran over a plain map line, with a dashed line that
 * slowly walks forward (still under reduced motion). Own SVG, no image file. */
const STOPS = [
  { x: 52, y: 150, name: 'شوش' },
  { x: 128, y: 196, name: 'تخت‌جمشید' },
  { x: 168, y: 92, name: 'تیسفون' },
  { x: 236, y: 132, name: 'اصفهان' },
  { x: 290, y: 66, name: 'تهران' },
] as const

const ROAD = 'M52 150 C 80 186, 104 204, 128 196 S 150 104, 168 92 S 214 150, 236 132 S 270 70, 290 66'

export function CaravanRoute() {
  return (
    <svg className="hm-route" viewBox="0 0 340 240" role="img" aria-label="راه کاروان از شوش به تخت‌جمشید، تیسفون، اصفهان و تهران">
      <defs>
        <linearGradient id="hm-road" x1="0" x2="1">
          <stop offset="0" stopColor="#c9962c" stopOpacity=".55" />
          <stop offset="1" stopColor="#f2d68b" />
        </linearGradient>
      </defs>
      <path className="hm-route-land" d="M18 120 Q 40 60 110 52 T 230 30 Q 300 24 326 70 Q 334 140 300 190 Q 240 228 150 222 Q 60 220 30 180 Z" />
      <path className="hm-route-base" d={ROAD} />
      <path className="hm-route-walk" d={ROAD} stroke="url(#hm-road)" />
      {STOPS.map((s, i) => (
        <g key={s.name} className="hm-route-stop" style={{ ['--i' as string]: i }}>
          <circle cx={s.x} cy={s.y} r={i === 0 ? 7 : 5} />
          <text x={s.x} y={s.y - 12} textAnchor="middle">{s.name}</text>
        </g>
      ))}
    </svg>
  )
}
