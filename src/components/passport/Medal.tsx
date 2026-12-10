/* A badge's medal, drawn here (no image files): an eight-pointed star on a disc, the badge's glyph in the middle. */

export function Medal({ glyph, earned, size = 72 }: { glyph: string; earned: boolean; size?: number }) {
  const pts = Array.from({ length: 16 }, (_, i) => {
    const a = (Math.PI / 8) * i - Math.PI / 2
    const r = i % 2 ? 26 : 40
    return `${(50 + r * Math.cos(a)).toFixed(1)},${(50 + r * Math.sin(a)).toFixed(1)}`
  }).join(' ')
  const long = glyph.length > 2
  return (
    <svg className="pp-medal" data-earned={earned || undefined} viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
      <circle cx="50" cy="50" r="47" className="pp-medal-rim" />
      <polygon points={pts} className="pp-medal-star" />
      <circle cx="50" cy="50" r="22" className="pp-medal-core" />
      <text x="50" y="50" dy=".35em" textAnchor="middle" className="pp-medal-glyph" fontSize={long ? 11 : 20}>{glyph}</text>
    </svg>
  )
}
