/* The آتشدان: a stepped stone fire-holder (three steps below, three above, as on the altars of Pasargadae and
 * Naqsh-e Rostam) with a flame of three tongues that grows with the streak (six sizes) and dims, never dies, after a
 * missed day. Animated with transform and opacity only; still under reduced motion (see home.css). */
import { fa } from '../../../lib/format'
import type { FlameProps } from './types'

const EMBERS: readonly [number, number, number][] = [[48, 0, 2.6], [66, .9, 3.1], [57, 1.7, 2.3], [72, 2.4, 3.4], [44, 3.1, 2.9]]

export function Atashdan({ streak, stage, dimmed, change, size = 'lg' }: FlameProps) {
  const label = dimmed ? `آتشدان، کم‌سو، ${fa(streak)} روز` : `آتشدان، ${fa(streak)} روز پیوسته`
  return (
    <svg className={`hm-fire hm-fire-${size}`} data-stage={stage} data-dimmed={dimmed || undefined} data-change={change} viewBox="0 0 120 160" role="img" aria-label={label}>
      <defs>
        <radialGradient id="hm-glow" cx=".5" cy=".55" r=".5">
          <stop offset="0" stopColor="#f6c35a" stopOpacity=".6" />
          <stop offset=".45" stopColor="#e9862f" stopOpacity=".22" />
          <stop offset="1" stopColor="#e9862f" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hm-flame" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#b8321f" />
          <stop offset=".5" stopColor="#e9762b" />
          <stop offset="1" stopColor="#f6c35a" />
        </linearGradient>
        <linearGradient id="hm-flame-in" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#f08a2c" />
          <stop offset="1" stopColor="#fbe3a0" />
        </linearGradient>
        <linearGradient id="hm-stone" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#5d4127" />
          <stop offset=".45" stopColor="#a47c4c" />
          <stop offset="1" stopColor="#4a331f" />
        </linearGradient>
      </defs>
      <circle className="hm-fire-glow" cx="60" cy="62" r="58" fill="url(#hm-glow)" />
      <g className="hm-fire-embers" aria-hidden="true">
        {EMBERS.map(([x, delay, dur]) => <circle key={x} cx={x} cy="84" r="1.3" style={{ animationDelay: `${delay}s`, animationDuration: `${dur}s` }} />)}
      </g>
      <g className="hm-fire-flame">
        <path className="hm-fire-tongue" d="M60 12 C 73 34, 88 50, 84 72 C 81 88, 70 96, 60 96 C 49 96, 38 88, 36 73 C 34 58, 45 50, 50 36 C 53 46, 56 50, 60 52 C 63 40, 62 27, 60 12 Z" fill="url(#hm-flame)" />
        <path className="hm-fire-mid" d="M61 38 C 70 52, 77 62, 75 76 C 73 88, 67 94, 60 94 C 52 94, 45 88, 44 78 C 43 67, 51 62, 54 52 C 56 58, 58 60, 60 61 C 62 54, 62 46, 61 38 Z" fill="url(#hm-flame-in)" />
        <path className="hm-fire-core" d="M60 60 C 66 70, 69 76, 68 84 C 67 90, 64 93, 60 93 C 56 93, 52 90, 52 85 C 52 78, 57 74, 60 60 Z" fill="#fff3cf" />
      </g>
      <g className="hm-fire-stone" fill="url(#hm-stone)">
        <path d="M26 96 h68 v6 h-68 z M32 102 h56 v6 h-56 z M38 108 h44 v6 h-44 z" />
        <path d="M47 114 h26 v22 h-26 z" />
        <path d="M38 136 h44 v6 h-44 z M32 142 h56 v6 h-56 z M26 148 h68 v7 h-68 z" />
      </g>
      <path className="hm-fire-band" d="M26 96.5 h68 M47 120 h26 M47 130 h26 M26 148.5 h68" />
    </svg>
  )
}
