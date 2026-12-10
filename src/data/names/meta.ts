/* The meta description of a name page (/name/<slug>): whole sentences from the entry and the people who bore the name,
 * fitted to what a search result shows uncut (lib/metaDescription). */
import { composeDescription, firstFitting, listFitting } from '../../lib/metaDescription'
import type { NameEntry } from './types'

export function nameDescription(n: NameEntry, people: { rulers: readonly { name: string }[] }): string {
  return composeDescription(
    `نام ${n.name}${n.meaning ? ` یعنی «${n.meaning}»` : ''}.`,
    `ریشهٔ آن${n.cuneiform ? '، صورتش به خط میخی پارسی باستان' : ''}${n.pahlavi ? '، صورت پهلوی‌اش' : ''}${n.shahnameh ? '، جایش در شاهنامه' : ''} و هم‌نام‌هایش در تاریخ ایران، با منبع.`,
    n.shahnameh && { fill: firstFitting(`در شاهنامه نخستین بار در داستان ${n.shahnameh.first.story} آمده است.`) },
    people.rulers.length > 0 && { fill: listFitting('فرمانروایان هم‌نام: ', people.rulers.map((r) => r.name)) },
    n.variants.length > 0 && { fill: listFitting('املاهای دیگر: ', n.variants) },
    { fill: firstFitting('هر معنا و ریشه با پیوند به منبعش آمده است.', 'هر معنا با منبعش آمده است.') },
    { fill: firstFitting(`کارت نام ${n.name} را بساز و برای دوستانت بفرست.`, 'کارتش را بساز و بفرست.') },
  )
}
