import type { HouseEmblemKey } from '../../data/houses/types'

/** Line emblems drawn for this site, one per house card. They are NOT historical devices: no banner or badge of
 * these houses has come down to us, and the pages say so wherever an emblem is shown large. Each picks up one thing
 * the sources do say: the Suren's crowning right, the Karen's descent from Kaveh the smith, Mihr (the sun) in the
 * Mihran name, the spahbed's standard, Esfandiyar the archer, the fire of Azerbaijan, and «وراز» = boar. */
const PATHS: Record<HouseEmblemKey, string> = {
  diadem: 'M7 21a17 7 0 1 0 34 0a17 7 0 1 0-34 0M7 21v5a17 7 0 0 0 34 0v-5M24 28v5M20 30.5l4-2.5 4 2.5-4 2.5zM13 26.500v4.500M35 26.500v4.500M41 25c4 3 1 8 3 14M39 28c2 4-1 8 0 13',
  anvil: 'M9 16h25c0 4-3 7-8 7v5l6 8H14l6-8v-5c-6 0-11-3-11-7zM34 16h6l-4 4M12 40h24M22 8l8 3-1 3-8-3z',
  sun: 'M24 32a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM24 6v6M24 36v6M6 24h6M36 24h6M11 11l4 4M33 33l4 4M11 37l4-4M33 15l4-4',
  standard: 'M14 44V6M14 9h20v16H14M34 9l6 4-6 4 6 4-6 4M19 14h10M19 20h10M10 44h8M14 6l-2-2M14 6l2-2',
  bow: 'M17 6c14 6 14 30 0 36M17 6v36M8 24h31M39 24l-5-4M39 24l-5 4M8 24l3-3M8 24l3 3',
  fire: 'M13 42h22M16 42v-5h16v5M14 37h20M19 37l2-6h6l2 6M24 31c-6-3-6-9-2-13 0 3 2 4 3 4 0-5 1-9 5-12-1 5 4 8 4 13 0 4-3 7-6 8',
  boar: 'M6 27c3-8 10-12 19-12 8 0 14 3 17 8l-1 5-7 2-3 4H17l-4-4-7-3zM33 30l2-7M19 15l-1-6 7 5M27 21h2M14 34v7M29 34v7M41 26l2 2',
}

export function HouseEmblem({ name, className, title, style }: { name: HouseEmblemKey; className?: string; title?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 48 48" className={className} style={style} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <circle cx="24" cy="24" r="22.5" fill="none" stroke="currentColor" strokeOpacity=".35" strokeWidth="1" strokeDasharray="2 3" />
      <path d={PATHS[name]} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
