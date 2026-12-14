/** Original line-drawn ornaments for the book reader, in the manner of Persian manuscript pages. Colours come from the reader's variables. */

const f = (n: number) => Math.round(n * 100) / 100

/** A sixteen-pointed «شمسه»: rings, a star of sixteen points and a ring of petals. */
export function Shamseh({ className = '', fill = false }: { className?: string; fill?: boolean }) {
  const pts: string[] = []
  for (let i = 0; i < 32; i++) {
    const a = (Math.PI * 2 * i) / 32 - Math.PI / 2
    const r = i % 2 === 0 ? 46 : 30
    pts.push(`${f(50 + r * Math.cos(a))},${f(50 + r * Math.sin(a))}`)
  }
  const petals = Array.from({ length: 16 }, (_, i) => i * 22.5)
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1">
      <circle cx="50" cy="50" r="49" />
      <circle cx="50" cy="50" r="47.2" opacity=".5" />
      <polygon points={pts.join(' ')} fill={fill ? 'currentColor' : 'none'} fillOpacity=".12" strokeLinejoin="round" />
      <g opacity=".75">
        {petals.map((a) => (
          <path key={a} transform={`rotate(${a} 50 50)`} d="M50 50C46 42 46 33 50 25C54 33 54 42 50 50Z" />
        ))}
      </g>
      <circle cx="50" cy="50" r="9" />
      <circle cx="50" cy="50" r="3" fill="currentColor" stroke="none" />
    </svg>
  )
}

/** One corner of the ruled frame: a double rule that turns, with a fan of leaves and a small rosette. Mirrored for the other corners. */
export function FrameCorner({ className = '' }: { className?: string }) {
  const leaves = [0, 18, 36, 54, 72, 90]
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round">
      <path d="M3 117V30Q3 3 30 3H117" />
      <path d="M11 117V34Q11 11 34 11H117" opacity=".45" strokeWidth="1" />
      <g transform="translate(30 30)">
        {leaves.map((a, i) => (
          <path key={a} transform={`rotate(${a})`} d={i % 2 ? 'M8 0C20 -6 34 -6 46 0C34 6 20 6 8 0Z' : 'M8 0C18 -9 40 -9 62 0C40 9 18 9 8 0Z'} fill="currentColor" fillOpacity={i % 2 ? 0.1 : 0.2} />
        ))}
        <circle r="8.5" fill="var(--vr-bg, #0e1734)" />
        <circle r="8.5" />
        <circle r="3" fill="var(--vr-accent2, #7fd1c7)" stroke="none" />
      </g>
      <path d="M72 11c8 0 12 5 12 10s-5 8-9 6" opacity=".8" />
      <path d="M11 72c0 8 5 12 10 12s8-5 6-9" opacity=".8" />
    </svg>
  )
}

/** A small border band for the scene heading: lozenges on a line with a rosette in the middle. */
export function Sarlowh({ className = '' }: { className?: string }) {
  const lozenges = [-4, -3, -2, 2, 3, 4]
  return (
    <svg viewBox="0 0 320 24" className={className} aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.2">
      <path d="M0 12H126M194 12H320" opacity=".6" />
      {lozenges.map((k) => (
        <path key={k} d={`M${160 + k * 28 - 8} 12l8-6 8 6-8 6z`} fill="currentColor" fillOpacity=".14" />
      ))}
      <g transform="translate(160 12)">
        <circle r="9" />
        <path d="M0 -9V9M-9 0H9M-6.4 -6.4L6.4 6.4M6.4 -6.4L-6.4 6.4" opacity=".7" />
        <circle r="2.4" fill="var(--vr-accent2, #7fd1c7)" stroke="none" />
      </g>
    </svg>
  )
}
