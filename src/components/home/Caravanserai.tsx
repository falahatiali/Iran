/* The caravanserai the camp stands before, drawn after the roadside inns of the Safavid age: a long wall with a row
 * of pointed-arch niches on either side, round towers at the corners, and a tall gate (the سردر) in the middle with
 * its deep arch. The fire stands in the gate. A niche is lit for every part of the path the reader has walked.
 * Decorative: the scene around it is hidden from assistive technology. */
const NICHES = [64, 100.5, 137, 173.5, 358.5, 395, 431.5, 468] as const
/** lit from the gate outward, a pair at a time */
const ORDER: readonly number[] = [3, 4, 2, 5, 1, 6, 0, 7]

export function Caravanserai({ lit }: { lit: number }) {
  const on = new Set(ORDER.slice(0, Math.max(0, Math.min(8, lit))))
  return (
    <svg className="cv-inn" viewBox="0 0 560 200" focusable="false">
      <defs>
        <radialGradient id="cv-gate-light" cx=".5" cy=".92" r=".75">
          <stop offset="0" stopColor="#f6c35a" stopOpacity=".7" />
          <stop offset=".55" stopColor="#c9762a" stopOpacity=".28" />
          <stop offset="1" stopColor="#0b1230" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cv-lamp" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#f6c35a" />
          <stop offset=".6" stopColor="#d98a2b" stopOpacity=".75" />
          <stop offset="1" stopColor="#c9762a" stopOpacity=".25" />
        </linearGradient>
        <linearGradient id="cv-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#22306a" />
          <stop offset="1" stopColor="#151f4c" />
        </linearGradient>
      </defs>
      {/* the low dome over the gate hall, behind the gate */}
      <path className="cv-inn-wall" d="M232 40 Q280 -4 328 40 Z" />
      <path className="cv-inn-line" d="M232 40 Q280 -4 328 40 M280 18 V8" />
      {/* corner towers, each under a small cap */}
      <path className="cv-inn-wall" d="M20 200 V86 Q40 64 60 86 V200 Z M500 200 V86 Q520 64 540 86 V200 Z" />
      <path className="cv-inn-line" d="M20 86 Q40 64 60 86 M500 86 Q520 64 540 86 M20 96 H60 M500 96 H540 M20 104 H60 M500 104 H540" />
      {/* the wall and its parapet */}
      <path className="cv-inn-wall" d="M58 200 V96 H502 V200 Z" />
      <path className="cv-inn-line" d="M58 96 H502 M58 104 H216 M344 104 H502" />
      {NICHES.map((x, i) => (
        <g key={x} className="cv-niche" data-lit={on.has(i) || undefined} style={{ ['--n' as string]: ORDER.indexOf(i) }}>
          <path className="cv-niche-frame" d={`M${x - 3} 192 V118 H${x + 31} V192`} />
          <path className="cv-niche-dark" d={`M${x} 192 V146 Q${x} 130 ${x + 14} 122 Q${x + 28} 130 ${x + 28} 146 V192 Z`} />
          <path className="cv-niche-glow" fill="url(#cv-lamp)" d={`M${x} 192 V146 Q${x} 130 ${x + 14} 122 Q${x + 28} 130 ${x + 28} 146 V192 Z`} />
        </g>
      ))}
      {/* the gate: a tall frame, a band of tile, the deep arch */}
      <path className="cv-inn-gate" d="M212 200 V36 H348 V200 Z" />
      <path className="cv-inn-line" d="M212 200 V36 H348 V200 M220 200 V44 H340 V200" />
      <path className="cv-inn-tile" d="M228 52 H332 M228 60 H332" />
      <path className="cv-inn-tile-dots" d="M234 56 h4 m6 0 h4 m6 0 h4 m6 0 h4 m6 0 h4 m6 0 h4 m6 0 h4 m6 0 h4 m6 0 h4 m6 0 h4" />
      <path className="cv-inn-dark" d="M238 200 V118 Q238 88 280 68 Q322 88 322 118 V200 Z" />
      <path className="cv-inn-light" d="M238 200 V118 Q238 88 280 68 Q322 88 322 118 V200 Z" fill="url(#cv-gate-light)" />
      <path className="cv-inn-line" d="M238 200 V118 Q238 88 280 68 Q322 88 322 118 V200" />
      {/* an eight-point star in each spandrel */}
      <path className="cv-inn-star" d="M236 76 l2.2 3.6 4.1-.9-.9 4.1 3.6 2.2-3.6 2.2.9 4.1-4.1-.9-2.2 3.6-2.2-3.6-4.1.9.9-4.1-3.6-2.2 3.6-2.2-.9-4.1 4.1.9z M324 76 l2.2 3.6 4.1-.9-.9 4.1 3.6 2.2-3.6 2.2.9 4.1-4.1-.9-2.2 3.6-2.2-3.6-4.1.9.9-4.1-3.6-2.2 3.6-2.2-.9-4.1 4.1.9z" />
    </svg>
  )
}
