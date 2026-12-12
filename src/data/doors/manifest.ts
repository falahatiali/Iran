/* Light part of the doors (no entries): what the search dialog, the explore page and the menus need. */
import type { DoorMeta } from './types'

export const DOOR_METAS: readonly DoorMeta[] = [
  { key: 'myths', path: '/myths', label: 'افسانه و واقعیت', sub: 'باورهای رایج دربارهٔ تاریخ ایران و آنچه منبع‌ها می‌گویند', explore: 'library',
    keywords: 'افسانه واقعیت باور رایج خرافه درست غلط جاویدانان آتش تخت جمشید منشور حقوق بشر کوروش myths facts misconceptions' },
]
