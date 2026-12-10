/* «۱۹ مرداد» for a twin page's MM-DD key (Jalali month and day). Its own module, read by the route's head, so the
 * page component stays in the route's lazy chunk. */
import { MONTHS } from '../../data/festivals/calendar'
import { fa } from '../format'

export const dayLabel = (key: string) => { const [m, d] = key.split('-').map(Number); return `${fa(d)} ${MONTHS[m - 1]}` }
