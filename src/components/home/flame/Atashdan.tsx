/* The آتشدان: a stone fire-holder with a flame that grows with the streak (six sizes) and dims, never dies, after a
 * missed day. Animated with transform and opacity only; still under reduced motion (see home.css). */
import { fa } from '../../../lib/format'
import type { FlameProps } from './types'

export function Atashdan({ streak, stage, dimmed, change, size = 'lg' }: FlameProps) {
  const label = dimmed ? `آتشدان، کم‌سو، ${fa(streak)} روز` : `آتشدان، ${fa(streak)} روز پیوسته`
  return (
    <svg className={`hm-fire hm-fire-${size}`} data-stage={stage} data-dimmed={dimmed || undefined} data-change={change} viewBox="0 0 120 150" role="img" aria-label={label}>
      <defs>
        <radialGradient id="hm-glow" cx=".5" cy=".6" r=".5">
          <stop offset="0" stopColor="#f2b84b" stopOpacity=".55" />
          <stop offset="1" stopColor="#f2b84b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hm-flame" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#c8402a" />
          <stop offset=".55" stopColor="#e9862f" />
          <stop offset="1" stopColor="#f6d27a" />
        </linearGradient>
      </defs>
      <circle className="hm-fire-glow" cx="60" cy="70" r="56" fill="url(#hm-glow)" />
      <g className="hm-fire-flame">
        <path d="M60 18 C 76 42, 86 56, 82 76 C 79 92, 68 100, 60 100 C 50 100, 40 92, 38 78 C 36 62, 48 54, 52 40 C 55 50, 58 54, 62 56 C 64 44, 62 32, 60 18 Z" fill="url(#hm-flame)" />
        <path className="hm-fire-core" d="M60 54 C 68 66, 72 74, 70 84 C 68 92, 64 96, 60 96 C 55 96, 50 92, 50 85 C 50 76, 56 72, 60 54 Z" fill="#fbe7a6" />
      </g>
      <path className="hm-fire-bowl" d="M28 100 h64 l-8 14 h-48 z" />
      <path className="hm-fire-stem" d="M48 114 h24 l4 22 h-32 z" />
      <path className="hm-fire-base" d="M34 136 h52 v8 h-52 z" />
      <path className="hm-fire-band" d="M30 104 h60" />
    </svg>
  )
}
