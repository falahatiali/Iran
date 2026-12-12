/* Light part of the doors (no entries): what the search dialog, the explore page and the menus need. */
import type { DoorMeta } from './types'

export const DOOR_METAS: readonly DoorMeta[] = [
  { key: 'myths', path: '/myths', label: 'افسانه و واقعیت', sub: 'باورهای رایج دربارهٔ تاریخ ایران و آنچه منبع‌ها می‌گویند', explore: 'library',
    keywords: 'افسانه واقعیت باور رایج خرافه درست غلط جاویدانان آتش تخت جمشید منشور حقوق بشر کوروش myths facts misconceptions' },
  { key: 'thinkers', path: '/thinkers', label: 'اندیشمندان', sub: 'خوارزمی، رازی، بیرونی، ابن‌سینا، خیام، میرزاخانی و دیگران', explore: 'library',
    keywords: 'اندیشمندان دانشمندان فیلسوفان خوارزمی رازی بیرونی ابن سینا خیام طوسی کاشانی ملاصدرا دهخدا میرزاخانی scientists philosophers Avicenna Khayyam' },
  { key: 'poets', path: '/poets', label: 'سخنوران', sub: 'رودکی تا فروغ: شاعران بزرگ پارسی با زمان، اثر و بیت', explore: 'library',
    keywords: 'سخنوران شاعران رودکی فردوسی نظامی عطار مولوی سعدی حافظ جامی نیما پروین فروغ poets Rumi Hafez Saadi Ferdowsi' },
]
