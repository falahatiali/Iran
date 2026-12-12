/** The stage's backdrop: a pointed arch (طاق‌نما) whose spandrels carry an eight-point star lattice. Decoration only. */
export function Arch() {
  return (
    <svg className="ch-arch" viewBox="0 0 360 330" preserveAspectRatio="xMidYMin meet" aria-hidden="true">
      <defs>
        <pattern id="ch-girih" width="36" height="36" patternUnits="userSpaceOnUse">
          <path d="M18 3 22.4 13.6 33 18 22.4 22.4 18 33 13.6 22.4 3 18 13.6 13.6Z M0 0 7 7 M36 0 29 7 M0 36 7 29 M36 36 29 29 M18 0v3 M18 33v3 M0 18h3 M33 18h3" />
        </pattern>
        <linearGradient id="ch-arch-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" /><stop offset=".7" stopColor="#fff" stopOpacity=".55" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
        <mask id="ch-arch-mask"><rect width="360" height="330" fill="url(#ch-arch-fade)" /></mask>
      </defs>
      <g mask="url(#ch-arch-mask)">
        <path className="ch-arch-tiles" fillRule="evenodd" d="M0 0H360V330H0Z M34 330V160C34 96 112 52 180 14 248 52 326 96 326 160V330Z" fill="url(#ch-girih)" />
        <path className="ch-arch-line" d="M34 330V160C34 96 112 52 180 14 248 52 326 96 326 160V330" />
        <path className="ch-arch-line is-inner" d="M44 330V163C44 104 116 62 180 27 244 62 316 104 316 163V330" />
        <path className="ch-arch-knot" d="M180 2 186 14 180 26 174 14Z" />
      </g>
    </svg>
  )
}
