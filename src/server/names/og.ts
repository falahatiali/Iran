/* Share cards of «نام تو در تاریخ»: for every name of the dataset, a link preview (/og/name/<slug>.jpg) and the three
 * shareable sizes (/og/name-story|name-post|name-wide/<slug>.jpg), plus the cover of /name. Only sourced lines reach a card. */
import { names, type NameEntry } from '../../data/names'
import type { OgCard } from '../../lib/og/card'
import type { NameCard } from '../../lib/og/nameCard'
import { fa } from '../../lib/format'

export function nameCard(n: NameEntry): NameCard {
  const script = n.cuneiform ? { kind: 'cuneiform' as const, text: n.cuneiform.text, ...(n.cuneiform.tr ? { tr: n.cuneiform.tr } : {}) }
    : n.pahlavi ? { kind: 'pahlavi' as const, text: n.pahlavi.text, ...(n.pahlavi.tr ? { tr: n.pahlavi.tr } : {}) } : undefined
  const first = n.shahnameh?.first
  return {
    slug: n.slug, name: n.name, latin: n.latin[0],
    ...(n.meaning ? { meaning: n.meaning } : {}),
    ...(script ? { script } : {}),
    ...(n.shahnameh ? { couplets: n.shahnameh.couplets } : {}),
    ...(first?.verse ? { verse: first.verse, story: `داستان ${first.story}` } : {}),
  }
}

export const nameCards = (): NameCard[] => names.map(nameCard)

/** the cover of /name, drawn by the common card renderer */
export function nameCoverCard(): OgCard {
  return {
    kind: 'name', id: 'cover', accent: '#d9b45a',
    kicker: 'نام تو در تاریخ',
    title: 'نامت را بنویس، ریشه‌اش را ببین',
    sub: `معنا و ریشهٔ ${fa(names.length)} نام ایرانی با منبع، صورت کهن میخی و پهلوی آن‌جا که گواهی دارد، و بیت‌هایی از شاهنامه.`,
    chips: ['بی‌نیاز از ثبت‌نام', 'iiraan.com/name'],
  }
}
