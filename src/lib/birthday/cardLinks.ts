/* Where a share card lives: its image (drawn by the server) and its page (the link that shows the card in a preview). */
import type { DayCardSize } from '../og/dayCard'

const withName = (name: string | null) => (name ? `?n=${encodeURIComponent(name)}` : '')
/** /card/birthday/08-10/story?n=… */
export const cardImagePath = (key: string, size: DayCardSize, name: string | null) => `/card/birthday/${key}/${size}${withName(name)}`
/** /birthday/card/08-10?n=… */
export const cardPagePath = (key: string, name: string | null) => `/birthday/card/${key}${withName(name)}`
export const cardFileName = (key: string, size: DayCardSize) => `iiraan-birthday-${key}-${size}.png`
