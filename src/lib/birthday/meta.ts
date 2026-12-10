/* The meta description of a birthday page (/birthday/MM-DD): whole sentences drawn from the day's own data, fitted to
 * what a search result shows uncut (lib/metaDescription). */
import { composeDescription, firstFitting } from '../metaDescription'
import type { BirthdayDay } from './types'

export function birthdayDescription(d: BirthdayDay): string {
  const first = d.festivals[0]?.name ?? d.births.find((x) => x.offset === 0)?.title
  return composeDescription(
    d.ancient.named ? `زادروز ${d.labels.jalali}، ${d.ancient.rooz} در گاه‌شمار باستان.` : `زادروز ${d.labels.jalali} (${d.labels.gregorian}) در تاریخ ایران.`,
    first && firstFitting(`هم‌روز با ${first}.`),
    firstFitting('نامداران و رویدادهای همین روز به ترتیب اهمیت، همه با منبع.', 'نامداران و رویدادهای همین روز، با منبع.'),
    d.month && { fill: firstFitting(`با معنای ماه ${d.month.name} و جشن ${d.month.feast.name}.`, `با معنای ماه ${d.month.name}.`) },
    { fill: firstFitting(`برابر با ${d.labels.gregorian} در گاه‌شمار میلادی.`) },
    { fill: firstFitting('کارت این روز را بساز و برای دوستانت بفرست.', 'کارتش را بساز و بفرست.') },
  )
}
