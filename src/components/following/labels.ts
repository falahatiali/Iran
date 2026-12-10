/* Words of «دنبال‌شده‌ها», kept apart from the components so they can be tested. Pure. */
import { fa } from '../../lib/format'

/** «امروز»، «فردا»، «۱۲ روز دیگر»، «دیروز»، «۵ روز پیش» */
export function daysLabel(days: number): string {
  if (days === 0) return 'امروز'
  if (days === 1) return 'فردا'
  if (days === -1) return 'دیروز'
  return days > 0 ? `${fa(days)} روز دیگر` : `${fa(-days)} روز پیش`
}

/** «نخستین سالگرد»، «۱۴۸مین سالگرد» */
export const nthLabel = (n: number): string => (n === 1 ? 'نخستین سالگرد' : `${fa(n)}مین سالگرد`)

/** «۳ روز در تقویم» or the honest empty line */
export const daysInCalendar = (n: number): string => (n ? `${fa(n)} روز در تقویم` : 'هنوز روز دقیقی در داده‌های سایت ندارد')
