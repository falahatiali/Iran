/* Our own drawings for «عروسی در هفت اقلیم»: the mirror between two candlesticks (آینه و شمعدان) and seven small
 * decorative tiles. The tiles are ornament only; they are not copies of any region's textile (the page says so). */
import type { Region } from '../../data/weddings/weddings'

export function MirrorAndCandles({ className }: { className?: string }) {
  const candle = (x: number) => (
    <g transform={`translate(${x} 0)`}>
      <path d="M0 40c-5 8-5 14 0 18c5-4 5-10 0-18z" className="wd-flame" />
      <rect x="-5" y="60" width="10" height="64" rx="2" className="wd-wax" />
      <path d="M-18 124h36l-6 10h-24zM-4 134h8v34h-8zM-26 168h52l-5 10h-42z" className="wd-brass" />
    </g>
  )
  return (
    <svg viewBox="0 0 400 190" className={className} role="img" aria-label="آینه میان دو شمعدان، نمادِ سفرهٔ عقد؛ نقاشی تزئینی ما">
      <ellipse cx="200" cy="184" rx="150" ry="5" className="wd-shadow" />
      {candle(70)}{candle(330)}
      <g>
        <ellipse cx="200" cy="82" rx="62" ry="78" className="wd-frame" />
        <ellipse cx="200" cy="82" rx="52" ry="68" className="wd-glass" />
        <path d="M168 40c10-12 26-18 40-18" className="wd-gleam" />
        <path d="M150 166h100l-10 14h-80z" className="wd-brass" />
        <path d="M200 8l5 9h-10zM135 20l7 7-9 3zM265 20l-7 7 9 3z" className="wd-brass" />
      </g>
    </svg>
  )
}

const TILE: Record<Region['motif'], string> = {
  0: 'M20 4l16 16-16 16L4 20zM20 12l8 8-8 8-8-8z',
  1: 'M4 20a16 16 0 0 1 32 0a16 16 0 0 1-32 0zM12 20a8 8 0 0 1 16 0a8 8 0 0 1-16 0z',
  2: 'M4 4h14v14H4zM22 22h14v14H22zM22 4l14 14M4 22l14 14',
  3: 'M20 3l4 13 13 4-13 4-4 13-4-13-13-4 13-4z',
  4: 'M4 28c8-24 24-24 32 0M10 28c6-14 14-14 20 0M20 8v8',
  5: 'M4 12h32M4 20h32M4 28h32M12 4v32M28 4v32',
  6: 'M20 4c8 6 8 12 0 16c-8 4-8 10 0 16M8 12l24 16M32 12L8 28',
}
export function Tile({ motif, className }: { motif: Region['motif']; className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" focusable="false">
      <path d={TILE[motif]} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  )
}
