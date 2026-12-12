import { WOMEN } from './women'
import type { Woman, WomanGroup } from './types'
export { WOMEN } from './women'
export type { Woman, WomanGroup } from './types'

export const WOMAN_GROUPS: readonly { id: WomanGroup; title: string; blurb: string }[] = [
  { id: 'power', title: 'فرمانروایی و دربار', blurb: 'بانوانی که بر کشور یا شهری فرمان راندند یا بر آن اثر گذاشتند.' },
  { id: 'arts', title: 'شعر و هنر', blurb: 'سخن و تصویر.' },
  { id: 'rights', title: 'کار، اندیشه و حق', blurb: 'مزد و قلم و رأی.' },
]
export const womanBySlug = (slug: string): Woman | undefined => WOMEN.find((w) => w.slug === slug)
export const womenInOrder = (): Woman[] => [...WOMEN].sort((a, b) => a.at - b.at)
