import type { ReactNode } from 'react'
import type { IconKey } from '../../data/festivals/types'

/** The emblems of the festivals: one hand-drawn line style on a 64-unit grid, round joins, a 2.4 stroke in
 * currentColor and a single soft fill (`.fi-fill`) for the shape that carries the meaning. Decorative only:
 * the festival's name is always printed beside its emblem. */
const S = 'fi-fill'

const ICONS: Record<IconKey, ReactNode> = {
  // Nowruz: the sun rising over a sprouting seed
  'sun-sprout': <>
    <circle cx="32" cy="22" r="9" className={S} />
    <path d="M32 6v4M45.4 11.6l-2.8 2.8M51 22h-4M18.6 11.6l2.8 2.8M13 22h4" />
    <path d="M32 58V38M32 44c-6 0-11-4-12-10 6 0 11 4 12 10ZM32 40c5 0 9-3 10-8-5 0-9 3-10 8Z" />
    <path d="M18 58h28" />
  </>,
  // Chaharshanbe Suri: a figure leaping over a small fire
  'fire-jump': <>
    <path d="M22 58c-5-4-6-10-2-15 1 4 3 5 5 5-1-5 2-10 7-13-1 6 3 8 5 12 2-2 2-4 2-6 4 5 3 12-2 17Z" className={S} />
    <circle cx="40" cy="9" r="3.5" />
    <path d="M38 14l-6 9 7 4M32 23l-9-2M39 27l6 6M36 18l9-3" />
  </>,
  // Sizdah Bedar: a sabzeh tied with a ribbon, by running water
  sabzeh: <>
    <path d="M18 40h28l-3 12H21Z" className={S} />
    <path d="M24 40c-2-10 0-18 4-24M32 40V12M40 40c2-10 0-18-4-24M28 40c-4-6-9-9-12-9M36 40c4-6 9-9 12-9" />
    <path d="M24 46h16M30 46l-3 6M34 46l3 6" />
    <path d="M8 58c4-3 8-3 12 0s8 3 12 0 8-3 12 0 8 3 12 0" />
  </>,
  // Farvardgan: a winged fravashi over a lit doorway
  souls: <>
    <path d="M22 58V38a10 10 0 0 1 20 0v20" className={S} />
    <path d="M16 58h32" />
    <circle cx="32" cy="12" r="4" />
    <path d="M32 18v6M8 20c8 0 16 2 24 4 8-2 16-4 24-4M12 26c7 0 14 1 20 2 6-1 13-2 20-2" />
    <path d="M32 44v6" />
  </>,
  // Ordibeheshtgan: an oil lamp with a tall flame
  lamp: <>
    <path d="M14 42h36c-2 7-9 10-18 10s-16-3-18-10Z" className={S} />
    <path d="M50 42c4 0 6-3 6-6M24 58h16M32 52v6" />
    <path d="M32 36c-5-4-5-10 0-16 1 4 3 5 4 8 1-2 1-4 0-6 4 5 3 11-4 14Z" />
    <path d="M32 6v4M22 10l2 3M42 10l-2 3" />
  </>,
  // Khordadgan: a single drop with a sprout inside
  drop: <>
    <path d="M32 6c9 14 16 23 16 33a16 16 0 0 1-32 0c0-10 7-19 16-33Z" className={S} />
    <path d="M32 52V40M32 44c-4 0-7-3-7-7 4 0 7 3 7 7ZM32 42c3 0 6-2 6-6-3 0-6 2-6 6Z" />
  </>,
  // Tirgan: an arrow flying past the star Tishtar
  arrow: <>
    <path d="M47 8l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" className={S} />
    <path d="M10 54 44 20M44 20l-10 1M44 20l-1 10M10 54l2-8M10 54l8-2M14 50l-6-1M14 50l1 6" />
    <path d="M8 60c6-2 10-2 14 0" />
  </>,
  // Amordadgan: a young plant with two leaves and a root
  plant: <>
    <path d="M32 40c-10 0-16-7-16-16 10 0 16 7 16 16ZM32 34c8 0 13-6 13-14-8 0-13 6-13 14Z" className={S} />
    <path d="M32 58V24M32 58c-4-2-7-2-10 0M32 58c4-2 7-2 10 0M18 58h28" />
  </>,
  // Shahrivargan: a crown hammered from metal
  crown: <>
    <path d="M12 44 8 18l14 12 10-18 10 18 14-12-4 26Z" className={S} />
    <path d="M12 52h40M12 44h40M32 32v4" />
    <circle cx="8" cy="16" r="2" /><circle cx="32" cy="10" r="2" /><circle cx="56" cy="16" r="2" />
  </>,
  // Mehregan: the sun-crown of the Sasanian kings
  'sun-crown': <>
    <circle cx="32" cy="22" r="10" className={S} />
    <path d="M32 4v4M45 9l-3 3M50 22h-4M19 9l3 3M14 22h4" />
    <path d="M16 58V42l8 6 8-10 8 10 8-6v16Z" />
    <path d="M16 52h32" />
  </>,
  // Abangan: three waves of the waters
  waves: <>
    <path d="M32 6c6 9 10 14 10 19a10 10 0 0 1-20 0c0-5 4-10 10-19Z" className={S} />
    <path d="M6 42c5-4 9-4 13 0s9 4 13 0 9-4 13 0 9 4 13 0M6 50c5-4 9-4 13 0s9 4 13 0 9-4 13 0 9 4 13 0M6 58c5-4 9-4 13 0s9 4 13 0 9-4 13 0 9 4 13 0" />
  </>,
  // Kusa: the beardless rider's fan
  fan: <>
    <path d="M32 40 10 18a31 31 0 0 1 44 0Z" className={S} />
    <path d="M32 40 21 12M32 40V9M32 40l11-28M32 40v18M26 58h12" />
  </>,
  // Azargan: a fire on a stepped altar
  'fire-altar': <>
    <path d="M32 30c-7-4-8-11-3-18 0 4 2 6 4 7 0-4 2-8 6-10-2 6 2 9 2 13 0 4-3 7-9 8Z" className={S} />
    <path d="M20 34h24M24 34v6h16v-6M28 40v10M36 40v10M22 50h20v4H22ZM18 58h28" />
  </>,
  // Yalda: a pomegranate, split
  pomegranate: <>
    <path d="M32 14c-12 0-20 9-20 21s9 21 20 21 20-9 20-21-8-21-20-21Z" className={S} />
    <path d="M26 14l2-6 4 4 4-4 2 6" />
    <circle cx="26" cy="32" r="2" /><circle cx="34" cy="30" r="2" /><circle cx="30" cy="38" r="2" /><circle cx="38" cy="38" r="2" /><circle cx="26" cy="44" r="2" /><circle cx="34" cy="46" r="2" />
  </>,
  // Deygan: the sun returning over the horizon on Khorram-ruz
  sunrise: <>
    <path d="M14 46a18 18 0 0 1 36 0Z" className={S} />
    <path d="M32 14v6M14 22l4 4M50 22l-4 4M6 38h6M52 38h6M6 46h52M14 54h36" />
  </>,
  // Bahmangan: the bahman flower
  flower: <>
    <circle cx="32" cy="22" r="5" className={S} />
    <path d="M32 17c-3-6 3-11 0-11s3 5 0 11ZM32 17c0-7 7-9 7-9s0 7-7 9ZM37 22c6-2 9 4 9 4s-6 1-9-4ZM27 22c-6-2-9 4-9 4s6 1 9-4ZM32 27c0 6-6 8-6 8M32 27c0 6 6 8 6 8" />
    <path d="M32 27v31M32 46c-6 0-10-4-10-9 6 0 10 4 10 9ZM32 50c5 0 9-3 9-8-5 0-9 3-9 8Z" />
  </>,
  // Sadeh: a great bonfire of crossed logs
  bonfire: <>
    <path d="M32 46c-10-3-13-12-7-22 1 5 3 7 5 7-1-8 2-14 8-19-1 9 5 12 6 18 2-1 3-3 3-6 5 8 2 19-15 22Z" className={S} />
    <path d="M12 58 52 46M12 46l40 12" />
  </>,
  // Abrizgan: rain falling from a cloud
  rain: <>
    <path d="M18 34a10 10 0 0 1 2-20 14 14 0 0 1 26 4 8 8 0 0 1 0 16Z" className={S} />
    <path d="M22 42l-3 6M32 42l-3 6M42 42l-3 6M27 52l-3 6M37 52l-3 6" />
  </>,
  // Sepandarmazgan: the earth with its furrows
  earth: <>
    <circle cx="32" cy="32" r="24" className={S} />
    <path d="M8 32h48M12 20c12 4 28 4 40 0M12 44c12-4 28-4 40 0M32 8c-8 8-8 40 0 48M32 8c8 8 8 40 0 48" />
  </>,
  // Gahanbar: six seasons around one table
  seasons: <>
    <circle cx="32" cy="32" r="9" className={S} />
    <circle cx="32" cy="9" r="3.5" /><circle cx="52" cy="20.5" r="3.5" /><circle cx="52" cy="43.5" r="3.5" />
    <circle cx="32" cy="55" r="3.5" /><circle cx="12" cy="43.5" r="3.5" /><circle cx="12" cy="20.5" r="3.5" />
    <path d="M32 13v10M48.5 22.5l-8.7 5M48.5 41.5l-8.7-5M32 51V41M15.5 41.5l8.7-5M15.5 22.5l8.7 5" />
  </>,
}

export const ICON_KEYS = Object.keys(ICONS) as IconKey[]

/** The bare strokes of an emblem, for drawing inside another <svg> on the same 64-unit grid. */
export const emblemPaths = (name: IconKey): ReactNode => ICONS[name]

export function FestivalIcon({ name, className, title }: { name: IconKey; className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={`fi ${className ?? ''}`} fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" role={title ? 'img' : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      {ICONS[name]}
    </svg>
  )
}
