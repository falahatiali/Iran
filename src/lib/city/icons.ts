/** Icons and the skyline of the dig, as 24×24 path data shared by the page and the build-time poster. */
import type { FindType } from '../../data/cities/types'

export const FIND_ICON: Record<FindType, string> = {
  // a column on its plinth, for a building
  building: 'M3 21h18v2H3zM5 8h14v2H5zM4 4h16l-1.5 3h-13zM7 11h2.5v9H7zm3.75 0h2.5v9h-2.5zM14.5 11H17v9h-2.5z',
  // a bust, for a person
  person: 'M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zm-8 10c0-4.6 3.6-8 8-8s8 3.4 8 8z',
  // an eight-pointed star, for an event
  event: 'M12 1l2.6 4.7L19.8 4.2 18.3 9.4 23 12l-4.7 2.6 1.5 5.2-5.2-1.5L12 23l-2.6-4.7-5.2 1.5 1.5-5.2L1 12l4.7-2.6L4.2 4.2l5.2 1.5z',
  // a jar, for an excavated object
  artefact: 'M8.5 2h7v2.2l-1.2 1.3C18 6.8 20 10 20 14c0 4.6-3.6 8-8 8s-8-3.4-8-8c0-4 2-7.2 5.7-8.5L8.5 4.2z',
}

export const QUESTION_ICON = 'M12 1a11 11 0 1 0 0 22 11 11 0 0 0 0-22zm1.2 17.5h-2.6v-2.6h2.6zm2.4-8.2c-.5.8-1.3 1.4-2 1.9-.6.4-.8.8-.8 1.6v.5h-2.4v-.7c0-1.4.5-2.2 1.6-3 .8-.6 1.5-1.1 1.5-2 0-.9-.7-1.5-1.6-1.5-1 0-1.7.6-1.8 1.7H7.7C7.8 6.4 9.7 5 12 5c2.5 0 4.2 1.4 4.2 3.5 0 .7-.2 1.3-.6 1.8z'

/** Today's street as a silhouette: low hills, the four-towered caravanserai and date palms. SVG markup, trusted (no input). */
export function skyline(w: number, ground: number): string {
  const g = ground
  const palm = (x: number, hgt: number) => `<path d="M${x} ${g}c2-${hgt * 0.5} 4-${hgt * 0.8} 2-${hgt}" stroke="#0b1226" stroke-width="7" fill="none"/>` +
    `<path d="M${x + 2} ${g - hgt}c-30 -6 -48 6 -58 20c20-14 40-16 58-12c-24 4 -38 18 -42 36c12-18 28-28 42-30c-4 16 0 32 8 44c0-20 -2-34 -6-44c18 6 30 20 36 38c-2-22 -14-38 -30-46c20-2 38 6 50 18c-10-18 -30-28 -54-24c14-12 32-14 48-8c-14-14 -34-14 -52-2z" fill="#0b1226"/>`
  const cx = w * 0.56
  const fort = `<path d="M${cx - 150} ${g}v-78h20v-20h22v20h216v-20h22v20h20v78z" fill="#0b1226"/><path d="M${cx - 26} ${g}v-44a26 26 0 0 1 52 0v44z" fill="#e8c873" fill-opacity=".35"/>`
  const hills = `<path d="M0 ${g - 60}C${w * 0.18} ${g - 150} ${w * 0.3} ${g - 120} ${w * 0.42} ${g - 90}S${w * 0.8} ${g - 170} ${w} ${g - 80}V${g}H0z" fill="#1a2547" fill-opacity=".85"/>`
  return hills + fort + palm(w * 0.14, 150) + palm(w * 0.24, 120) + palm(w * 0.82, 160) + palm(w * 0.9, 118)
}
