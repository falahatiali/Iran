/* One camel of the caravan, walking toward the reading direction (to the left): a drawing for the camp's scene and
 * for the marker on the path's next stop. Decorative; the caller hides it from readers of the page's names. */
export function Camel({ x = 0, scale = 1, step = 0 }: { x?: number; scale?: number; step?: number }) {
  const lag = { animationDelay: `${-step * 0.31}s` }
  return (
    <g className="cv-camel" transform={`translate(${x} ${46 * (1 - scale)}) scale(${scale})`}>
      <g className="cv-bob" style={lag}>
        <path className="cv-leg cv-leg-a" style={lag} d="M25 27 L23.5 45" />
        <path className="cv-leg cv-leg-b" style={lag} d="M30 28 L30.5 45" />
        <path className="cv-leg cv-leg-a" style={lag} d="M41 28 L40.5 45" />
        <path className="cv-leg cv-leg-b" style={lag} d="M46 27 L47.5 45" />
        <path className="cv-neck" d="M22 24 C15 23 13.5 15 12 9" />
        <path d="M13.5 5.5 C10 5 6.5 6.5 4 9 C3.4 10.4 4.6 11.6 6.5 11.4 C9.5 11.6 12.5 10.6 14.6 8.6 Z M12.2 5.8 l.9 -3 l1.4 3.2 z" />
        <path d="M19 25 C19 20 23 18.5 27 18.5 C28.5 10 40 9.5 42.5 18.5 C47 18.5 50 20.5 50 25 C50 30 45 31.5 34.5 31.5 C24 31.5 19 30 19 25 Z" />
        <path className="cv-load" d="M28.5 18 C30.5 11.5 38.5 11.5 41 18 L40.2 23.5 H29.3 Z" />
        <path className="cv-tail" d="M49.6 22.5 q2.6 3 1.6 8.5" />
      </g>
    </g>
  )
}
