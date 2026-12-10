/* The small drawing beside a first stop: a city gate (Babylon), an open book (Shahnameh), columns (Persepolis). */
import type { FirstStop } from '../../lib/home/caravanPaths'

const LABELS: Record<FirstStop['art'], string> = { gate: 'دروازهٔ شهر بابل', book: 'کتابی گشوده', columns: 'ستون‌های تخت‌جمشید' }

export function StopArt({ kind }: { kind: FirstStop['art'] }) {
  return (
    <svg className="hm-art" viewBox="0 0 160 110" role="img" aria-label={LABELS[kind]} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path className="hm-art-ground" d="M6 100h148" />
      {kind === 'gate' && <>
        <path d="M30 100V40h20v60M110 100V40h20v60" /><path d="M30 40l4-8 4 8 4-8 4 8 4-8M110 40l4-8 4 8 4-8 4 8 4-8" />
        <path d="M50 100V58a30 30 0 0160 0v42" /><path d="M62 100V64a18 18 0 0136 0v36" />
        <path d="M58 74h44M58 86h44" strokeDasharray="3 5" />
      </>}
      {kind === 'book' && <>
        <path d="M80 34c-14-10-34-12-56-6v62c22-6 42-4 56 6 14-10 34-12 56-6V28c-22-6-42-4-56 6z" /><path d="M80 34v62" />
        <path d="M36 46c12-2 24-1 34 4M36 58c12-2 24-1 34 4M36 70c12-2 24-1 34 4M90 50c10-5 22-6 34-4M90 62c10-5 22-6 34-4M90 74c10-5 22-6 34-4" opacity=".6" />
      </>}
      {kind === 'columns' && <>
        <path d="M20 30h120M24 24h112" /><path d="M34 30v70M62 30v70M98 30v70M126 30v70" />
        <path d="M28 30c0-6 12-6 12 0M56 30c0-6 12-6 12 0M92 30c0-6 12-6 12 0M120 30c0-6 12-6 12 0" />
        <path d="M14 100h132M10 106h140" />
      </>}
    </svg>
  )
}
