/* The camp's night: stars, a crescent, dunes, the caravanserai, and the caravan coming in to its gate. All of it is
 * decoration (hidden from assistive technology); it moves with transform and opacity only, rests when the camp is
 * out of view, and stands still under reduced motion. */
import { Camel } from './Camel'
import { Caravanserai } from './Caravanserai'

/** the same sky for every reader: a small fixed-seed generator, so the stars never jump between renders */
const STARS = (() => {
  let s = 20261211
  const next = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648)
  return Array.from({ length: 54 }, (_, i) => ({ x: Math.round(next() * 1440), y: Math.round(next() * 190), r: +(0.6 + next() * 1.1).toFixed(2), k: i % 3 }))
})()

export function CampScene({ lit }: { lit: number }) {
  return (
    <div className="cv-scene" aria-hidden="true">
      <svg className="cv-sky" viewBox="0 0 1440 300" preserveAspectRatio="xMidYMin slice" focusable="false">
        <defs>
          <mask id="cv-crescent">
            <circle cx="0" cy="0" r="24" fill="#fff" />
            <circle cx="10" cy="-7" r="21" fill="#000" />
          </mask>
        </defs>
        {STARS.map((s) => <circle key={`${s.x}-${s.y}`} className={`cv-star cv-star-${s.k}`} cx={s.x} cy={s.y} r={s.r} />)}
        <g transform="translate(330 60) rotate(-18)"><circle className="cv-moon" r="24" mask="url(#cv-crescent)" /></g>
      </svg>
      <svg className="cv-dune cv-dune-back" viewBox="0 0 1440 120" preserveAspectRatio="none" focusable="false">
        <path d="M0 62 C 180 18 330 74 540 44 S 880 6 1090 46 S 1330 30 1440 38 V120 H0 Z" />
      </svg>
      <Caravanserai lit={lit} />
      {/* the caravan comes in from the road and passes out of sight at the gate */}
      <div className="cv-road">
      <svg className="cv-caravan" viewBox="0 0 330 48" focusable="false">
        <path className="cv-rope" d="M22 21 L40 12 M90 24 L104 12 M154 24 L168 12 M218 24 L232 12" />
        <g className="cv-guide">
          <circle cx="14" cy="14.5" r="3.4" />
          <path d="M10.5 19 C12 17.6 16.5 17.6 18 19 L20.5 45 H8.5 Z" />
          <path className="cv-staff" d="M5.5 12 L7.5 46" />
        </g>
        <Camel x={36} step={0} />
        <Camel x={100} step={1} scale={0.92} />
        <Camel x={164} step={2} />
        <Camel x={228} step={3} scale={0.86} />
      </svg>
      </div>
      <svg className="cv-dune cv-dune-front" viewBox="0 0 1440 60" preserveAspectRatio="none" focusable="false">
        <path d="M0 22 C 260 8 500 20 720 13 S 1180 20 1440 9 V60 H0 Z" />
        <path className="cv-dune-edge" d="M0 22 C 260 8 500 20 720 13 S 1180 20 1440 9" />
      </svg>
    </div>
  )
}
