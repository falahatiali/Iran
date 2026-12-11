/* The navigation's icons: simple strokes in currentColor, so the current one turns gold with its label. */
import type { NavIcon as Kind } from './menu'

const PATHS: Record<Kind | 'search', string> = {
  history: 'M7 4h10M7 20h10M8 4c0 4.5 8 3.5 8 8s-8 3.5-8 8M16 4c0 4.5-8 3.5-8 8s8 3.5 8 8',
  culture: 'M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5zM12 6.5v13',
  menu: 'M5 7h14M5 12h14M5 17h9',
  today: 'M5 6h14v13H5zM5 10h14M9 4v4M15 4v4M9 14h2',
  caravan: 'M3 18c3-6 6-9 9-9s5 2 9-2M6 18a1.5 1.5 0 1 0 0 .01M18 7a1.5 1.5 0 1 0 0 .01M12 9v-3',
  explore: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M15.5 8.5l-2 5-5 2 2-5z',
  me: 'M12 12a4 4 0 1 0 0-8a4 4 0 1 0 0 8M4.5 20c1.4-3.5 4.2-5 7.5-5s6.1 1.5 7.5 5',
  search: 'M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13M15.5 15.5 20 20',
}

export function NavIcon({ kind }: { kind: Kind | 'search' }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false" className="ih-ico">
      <path d={PATHS[kind]} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
