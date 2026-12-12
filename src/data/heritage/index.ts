import { HERITAGE } from './sites'
import type { HeritageEra, HeritageSite } from './types'
export { HERITAGE } from './sites'
export type { HeritageEra, HeritageSite } from './types'

export const ERA_ORDER: readonly { id: HeritageEra; title: string; blurb: string }[] = [
  { id: 'prehistory', title: 'پیش از تاریخ و ایلام', blurb: 'از غارهای دیرینه‌سنگی تا شهرهای عصر مفرغ.' },
  { id: 'ancient', title: 'ایران باستان', blurb: 'از ماد و هخامنشیان تا ساسانیان.' },
  { id: 'medieval', title: 'سده‌های میانه', blurb: 'مسجد و آرامگاه و دژ، از سدهٔ نهم میلادی.' },
  { id: 'recent', title: 'از صفویان تا امروز', blurb: 'میدان و بازار و کاخ و راه‌آهن.' },
  { id: 'long', title: 'راه، آب، باغ و آبادی', blurb: 'آنچه سده‌ها در پی هم ساخته و زنده نگه داشته شد.' },
  { id: 'nature', title: 'سرزمین و زیست‌بوم', blurb: 'دو اثر طبیعی.' },
]

export const heritageBySlug = (slug: string): HeritageSite | undefined => HERITAGE.find((h) => h.slug === slug)
export const unescoUrl = (h: HeritageSite) => `https://whc.unesco.org/en/list/${h.id}`
/** The order a reader walks the list: by era group, then by date inside it. */
export const heritageOrdered = (): HeritageSite[] =>
  ERA_ORDER.flatMap((e) => HERITAGE.filter((h) => h.era === e.id).sort((a, b) => a.from - b.from))
