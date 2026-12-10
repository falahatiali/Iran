/* The «همه / بی‌ستاره / ستاره‌دار / در هر دو گزینش» chips of the Rubaiyat page. Its own module: the route's
 * validateSearch reads it, and anything a route reads outside its loader and component ships in the shared entry. */
import type { HedayatQuatrain } from '../../../data/library/khayyam/types'

export const STATUS_FILTERS = {
  all: { label: 'همه', test: () => true },
  core: { label: 'بی‌ستاره', test: (q: HedayatQuatrain) => !q.doubtful },
  doubtful: { label: 'ستاره‌دار (مشکوک)', test: (q: HedayatQuatrain) => q.doubtful },
  both: { label: 'در هر دو گزینش', test: (q: HedayatQuatrain) => q.fg !== null },
} as const

export type StatusFilter = keyof typeof STATUS_FILTERS
