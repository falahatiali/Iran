/** The light catalog of festivals, in the order of the Iranian year: enough for cards, the calendar ring and the
 * countdown. Full pages live in ./content and load on demand. */
import type { FestivalSummary } from './types'

export const CATALOG: readonly FestivalSummary[] = [
  { slug: 'nowruz', name: 'نوروز', latin: 'Nowruz', kind: 'great', season: 'spring', date: { kind: 'day', month: 1, day: 1 }, dateLabel: '۱ فروردین، آغاز بهار', icon: 'sun-sprout', accent: '#7fd18b', tagline: 'روز نو: جشن بازگشت گرما و سبزی و بزرگ‌ترین جشن ملی ایرانیان.' },
  { slug: 'sizdah-bedar', name: 'سیزده‌به‌در', latin: 'Sizdah Bedar', kind: 'seasonal', season: 'spring', date: { kind: 'day', month: 1, day: 13 }, dateLabel: '۱۳ فروردین', icon: 'sabzeh', accent: '#9be36b', tagline: 'روز بیرون‌شدن از خانه: سبزه، دشت، آب روان و پایان روزهای نوروز.' },
  { slug: 'farvardgan', name: 'فروردگان', latin: 'Farvardigan', aka: ['فروردینگان', 'جشن فروهرها'], kind: 'name-day', season: 'spring', date: { kind: 'day', month: 1, day: 19 }, dateLabel: '۱۹ فروردین؛ و ده روز پایان سال', icon: 'souls', accent: '#b9a7ff', tagline: 'روزهای مهمانی فروهرها: یاد درگذشتگان در آستانهٔ سال نو.' },
  { slug: 'ordibeheshtgan', name: 'اردیبهشتگان', latin: 'Ardibeheshtgan', kind: 'name-day', season: 'spring', date: { kind: 'day', month: 2, day: 3 }, dateLabel: '۳ اردیبهشت', icon: 'lamp', accent: '#ffb35c', tagline: 'جشن اشه‌وهیشته، «بهترین راستی»، نگهبان آتش و روشنایی.' },
  { slug: 'khordadgan', name: 'خردادگان', latin: 'Khordadgan', kind: 'name-day', season: 'spring', date: { kind: 'day', month: 3, day: 6 }, dateLabel: '۶ خرداد', icon: 'drop', accent: '#62c6ff', tagline: 'جشن خرداد، امشاسپند «رسایی و تندرستی» و نگهبان پاکی آب.' },
  { slug: 'tirgan', name: 'تیرگان', latin: 'Tirgan', kind: 'name-day', season: 'summer', date: { kind: 'day', month: 4, day: 13 }, dateLabel: '۱۳ تیر', icon: 'arrow', accent: '#4fd1c5', tagline: 'جشن تیشتر و تیر آرش: آب‌بازی در گرمای تابستان و یاد مرزی که با یک تیر کشیده شد.' },
  { slug: 'amordadgan', name: 'امردادگان', latin: 'Amordadgan', kind: 'name-day', season: 'summer', date: { kind: 'day', month: 5, day: 7 }, dateLabel: '۷ امرداد', icon: 'plant', accent: '#8bd17c', tagline: 'جشن امرتات، «بی‌مرگی»، نگهبان گیاهان و خوراک.' },
  { slug: 'shahrivargan', name: 'شهریورگان', latin: 'Shahrivargan', aka: ['آذرجشن تخارستان'], kind: 'name-day', season: 'summer', date: { kind: 'day', month: 6, day: 4 }, dateLabel: '۴ شهریور', icon: 'crown', accent: '#e8c766', tagline: 'جشن خشثره‌وئیریه، «شهریاری آرمانی»، نگهبان فلزها.' },
  { slug: 'mehregan', name: 'مهرگان', latin: 'Mehregan', kind: 'great', season: 'autumn', date: { kind: 'day', month: 7, day: 16 }, dateLabel: '۱۶ مهر', icon: 'sun-crown', accent: '#f2a541', tagline: 'جشن مهر و پیمان، همزاد پاییزی نوروز و یادگار پیروزی فریدون بر ضحاک.' },
  { slug: 'abangan', name: 'آبانگان', latin: 'Abangan', kind: 'name-day', season: 'autumn', date: { kind: 'day', month: 8, day: 10 }, dateLabel: '۱۰ آبان', icon: 'waves', accent: '#5ab0ff', tagline: 'جشن آب‌ها؛ روزی که به روایت بیرونی، زو پسر تهماسب فرمان کندن جوی‌ها را داد.' },
  { slug: 'kusa', name: 'کوسه‌برنشین', latin: 'Kusa Barneshin', aka: ['رکوب الکوسج', 'بهارجشن'], kind: 'seasonal', season: 'autumn', date: { kind: 'day', month: 9, day: 1 }, dateLabel: '۱ آذر در گاه‌شماری کهن', icon: 'fan', accent: '#d9a46b', tagline: 'نمایش خنده‌دار کوسه‌ای سوار بر خر که با بادبزن، پایان سرما را مژده می‌داد.' },
  { slug: 'azargan', name: 'آذرگان', latin: 'Azargan', aka: ['آذرجشن'], kind: 'name-day', season: 'autumn', date: { kind: 'day', month: 9, day: 9 }, dateLabel: '۹ آذر', icon: 'fire-altar', accent: '#ff8a4c', tagline: 'جشن آتش و ایزد نگهبان آن، روز رفتن به آتشکده‌ها.' },
  { slug: 'yalda', name: 'شب یلدا', latin: 'Yalda', aka: ['شب چله'], kind: 'seasonal', season: 'winter', date: { kind: 'night-before', month: 10, day: 1 }, dateLabel: 'شب ۳۰ آذر به ۱ دی', icon: 'pomegranate', accent: '#e0475b', tagline: 'بلندترین شب سال: انار و هندوانه، فال حافظ و قصه در خانهٔ بزرگ‌ترها.' },
  { slug: 'deygan', name: 'دیگان و خرم‌روز', latin: 'Deygan & Khorram-ruz', aka: ['نودروز'], kind: 'name-day', season: 'winter', date: { kind: 'day', month: 10, day: 1 }, dateLabel: '۱ دی؛ و ۸، ۱۵ و ۲۳ دی', icon: 'sunrise', accent: '#f6d37a', tagline: 'روزی که شاه جامهٔ سپید می‌پوشید و با برزگران بر یک سفره می‌نشست.' },
  { slug: 'bahmangan', name: 'بهمنگان', latin: 'Bahmangan', aka: ['بهمنجنه'], kind: 'name-day', season: 'winter', date: { kind: 'day', month: 11, day: 2 }, dateLabel: '۲ بهمن', icon: 'flower', accent: '#f08fb0', tagline: 'جشن بهمن، «اندیشهٔ نیک»: دیگ بهمنجنه و گل بهمن برای نیروی یاد.' },
  { slug: 'sadeh', name: 'سده', latin: 'Sadeh', kind: 'great', season: 'winter', date: { kind: 'day', month: 11, day: 10 }, dateLabel: '۱۰ بهمن', icon: 'bonfire', accent: '#ff6a2b', tagline: 'آتش بزرگ در دل زمستان: صد روز از آغاز زمستان بزرگ، پنجاه روز مانده به نوروز.' },
  { slug: 'abrizgan', name: 'آبریزگان', latin: 'Abrizgan', kind: 'seasonal', season: 'winter', date: { kind: 'day', month: 11, day: 30 }, dateLabel: '۳۰ بهمن در اصفهان کهن', icon: 'rain', accent: '#7fb8ff', tagline: 'جشن سپاس باران پس از خشک‌سالی روزگار پیروز ساسانی.' },
  { slug: 'sepandarmazgan', name: 'سپندارمذگان', latin: 'Sepandarmazgan', aka: ['مژدگیران'], kind: 'name-day', season: 'winter', date: { kind: 'day', month: 12, day: 5 }, dateLabel: '۵ اسفند', icon: 'earth', accent: '#c7a26b', tagline: 'جشن سپندارمذ، نگهبان زمین؛ روزی که مردان به زنان پیشکش می‌دادند.' },
  { slug: 'chaharshanbe-suri', name: 'چهارشنبه‌سوری', latin: 'Chaharshanbe Suri', kind: 'seasonal', season: 'winter', date: { kind: 'last-wednesday-eve' }, dateLabel: 'شب آخرین چهارشنبهٔ سال', icon: 'fire-jump', accent: '#ff7a3d', tagline: 'پریدن از روی آتش: «زردی من از تو، سرخی تو از من».' },
  { slug: 'gahanbar', name: 'گاهنبارها', latin: 'Gahanbar', kind: 'seasonal', season: 'winter', date: { kind: 'many' }, dateLabel: 'شش جشن فصلی در سال', icon: 'seasons', accent: '#a4d4ae', tagline: 'شش جشن کهن فصل‌ها، با سفرهٔ همگانی که دارا و ندار را کنار هم می‌نشاند.' },
]

export const SEASON_LABEL = { spring: 'بهار', summer: 'تابستان', autumn: 'پاییز', winter: 'زمستان' } as const
export const KIND_LABEL = { great: 'جشن بزرگ', 'name-day': 'جشن ماهانه', seasonal: 'جشن فصلی و مردمی' } as const

export function summaryOf(slug: string): FestivalSummary {
  const s = CATALOG.find((f) => f.slug === slug)
  if (!s) throw new Error(`no festival ${slug}`)
  return s
}
