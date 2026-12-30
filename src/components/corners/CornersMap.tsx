/* The picture of «چهار گوشهٔ من»: the province map, the provinces that hold a town lit, each town a numbered pin, and
 * four threads drawn into one knot, like the warps of a carpet. The geometry is lib/corners/geometry.ts (the card
 * draws the same). Pure markup, no browser state, so it renders the same on the server and in the browser. */
import { provinces } from '../../data/provinces'
import { PROVINCE_MAP, PROVINCE_SHAPES } from '../../data/provinces/map'
import { sceneOf, starPoints } from '../../lib/corners/geometry'
import type { Corner } from '../../lib/corners/model'

export function CornersMap({ corners }: { corners: readonly Corner[] }) {
  const scene = sceneOf(corners)
  const lit = new Set(scene.pins.map((p) => p.province))
  const [kx, ky] = scene.knot
  return (
    <svg className="cn-map" viewBox={`0 0 ${PROVINCE_MAP.width} ${PROVINCE_MAP.height}`} role="img"
      aria-label={`نقشهٔ ایران با ${scene.pins.map((p) => p.name).join('، ')}؛ رشته‌ای از هر شهر به یک گره در میان می‌رسد`}>
      <defs>
        <pattern id="cn-weave" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="22" height="22" fill="none" />
          <path d="M11 3l8 8-8 8-8-8z" fill="none" stroke="#e8c873" strokeOpacity=".09" strokeWidth="1.2" />
        </pattern>
      </defs>
      <rect width={PROVINCE_MAP.width} height={PROVINCE_MAP.height} fill="url(#cn-weave)" />
      <g className="cn-land" aria-hidden="true">
        {provinces.map((p) => <path key={p.slug} d={PROVINCE_SHAPES[p.slug].d} data-lit={lit.has(p.slug) ? '1' : '0'} />)}
      </g>
      <g className="cn-threads" aria-hidden="true">
        {scene.threads.map((d, i) => <path key={d} d={d} style={{ animationDelay: `${i * 0.12}s` }} />)}
      </g>
      <g className="cn-knot" aria-hidden="true" style={{ transformOrigin: `${kx}px ${ky}px` }}>
        <polygon points={starPoints(kx, ky, 26)} />
        <circle cx={kx} cy={ky} r="7" />
      </g>
      <g className="cn-pins" aria-hidden="true">
        {scene.pins.map((p, i) => (
          <g key={p.slug} style={{ animationDelay: `${0.15 + i * 0.12}s` }}>
            <circle className="cn-spot" cx={p.true[0]} cy={p.true[1]} r="3.6" />
            <circle className="cn-pin" cx={p.at[0]} cy={p.at[1]} r="15" />
            <text x={p.at[0]} y={p.at[1] + 6.5} textAnchor="middle" className={p.label.length > 1 ? 'is-two' : undefined}>{p.label}</text>
          </g>
        ))}
      </g>
    </svg>
  )
}
