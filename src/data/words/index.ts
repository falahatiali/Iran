import { WORDS } from './words'
import type { Word, WordGroup } from './types'
export { WORDS } from './words'
export type { Word, WordGroup } from './types'

export const GROUPS: readonly { id: WordGroup; title: string; blurb: string }[] = [
  { id: 'power', title: 'فرمانروایی و دیوان', blurb: 'کارگزاران، عنوان‌ها و نهادها.' },
  { id: 'property', title: 'مالکیت و مالیات', blurb: 'زمین، درآمد، وقف و حق مردم.' },
  { id: 'place', title: 'بنا و شهر', blurb: 'آنچه در شهر و راه ساخته شد.' },
  { id: 'writing', title: 'نوشتن', blurb: 'کتیبه و خط.' },
  { id: 'money', title: 'پول', blurb: 'سکه‌ها و واحدها.' },
  { id: 'modern', title: 'ایران نو', blurb: 'مشروطه و قانون.' },
]
export const wordBySlug = (slug: string): Word | undefined => WORDS.find((w) => w.slug === slug)
