/* The occasions of a day: the official calendar of Iran (holidays and the days it marks), the Iranian festivals the
 * site has pages for, and the world's days named by the United Nations and UNESCO. Nothing is invented: every entry
 * names where it comes from, and the festival dates are the ones the site's festival pages use.
 *
 * Solar and Gregorian entries sit on a fixed date. Lunar entries follow the lunar Hijri date of Iran's calendar (./hijri),
 * so they move about eleven days a year through the solar calendar. */
import { CATALOG } from '../../data/festivals/catalog'
import { startIn, toGregorian } from '../../data/festivals/calendar'
import { dayOf, monthLength, type Day } from './convert'
import { hijriMonthLength } from './hijri'

export type OccasionKind = 'holiday' | 'religious' | 'national' | 'culture' | 'ancient' | 'world'
export type SourceId = 'ut' | 'un' | 'unesco' | 'site' | 'unsc'

export const KIND_LABEL: Record<OccasionKind, string> = {
  holiday: 'تعطیل رسمی', religious: 'مناسبت مذهبی', national: 'مناسبت ملی و تاریخی', culture: 'فرهنگی و بزرگداشت', ancient: 'جشن ایرانی', world: 'روز جهانی',
}

export interface OccasionSource { id: SourceId; label: string; url?: string }
export const OCCASION_SOURCES: Record<SourceId, OccasionSource> = {
  ut: { id: 'ut', label: 'تقویم رسمی کشور، مرکز تقویم مؤسسهٔ ژئوفیزیک دانشگاه تهران', url: 'https://calendar.ut.ac.ir/' },
  un: { id: 'un', label: 'فهرست روزها و هفته‌های سازمان ملل متحد', url: 'https://www.un.org/en/observances/list-days-weeks' },
  unesco: { id: 'unesco', label: 'روزهای جهانی یونسکو', url: 'https://www.unesco.org/en/days' },
  site: { id: 'site', label: 'صفحهٔ جشن در همین سایت' },
  unsc: { id: 'unsc', label: 'قطعنامهٔ ۲۲۳۱ شورای امنیت سازمان ملل، پیوست برجام', url: 'https://main.un.org/securitycouncil/content/2231/background' },
}

export interface Occasion {
  id: string
  title: string
  kind: OccasionKind
  /** a day off by the official calendar */
  holiday: boolean
  src: SourceId
  /** a page of this site about it */
  href?: string
  /** the order of a day's list: Iranian first (0), then national, then religious, then the world's days (5) */
  rank: number
  /** a short line under the title */
  sub?: string
}

/** an Iranian festival or remembrance first, then the national days and holidays, the religious days, the world's days */
const RANK: Record<OccasionKind, number> = { ancient: 0, culture: 1, national: 2, holiday: 3, religious: 4, world: 5 }

type Solar = readonly [m: number, d: number, title: string, kind: OccasionKind, holiday?: boolean, href?: string, src?: SourceId]
/** the official calendar's fixed solar days */
const SOLAR: readonly Solar[] = [
  [1, 1, 'جشن نوروز، آغاز سال نو', 'holiday', true, '/festivals/nowruz'],
  [1, 2, 'جشن نوروز', 'holiday', true, '/festivals/nowruz'],
  [1, 3, 'جشن نوروز', 'holiday', true, '/festivals/nowruz'],
  [1, 4, 'جشن نوروز', 'holiday', true, '/festivals/nowruz'],
  [1, 12, 'تعطیل رسمی', 'holiday', true],
  [1, 13, 'روز طبیعت و سیزده‌به‌در', 'holiday', true, '/festivals/sizdah-bedar'],
  [1, 25, 'بزرگداشت عطار نیشابوری', 'culture'],
  [2, 1, 'بزرگداشت سعدی', 'culture'],
  [2, 12, 'روز معلم', 'national'],
  [2, 10, 'روز ملی خلیج فارس', 'national'],
  [2, 25, 'بزرگداشت فردوسی و روز پاسداشت زبان فارسی', 'culture'],
  [2, 26, 'بزرگداشت شیخ شهاب‌الدین سهروردی', 'culture'],
  [2, 28, 'بزرگداشت حکیم عمر خیام', 'culture'],
  [3, 3, 'سالروز آزادسازی خرمشهر', 'national'],
  [3, 14, 'تعطیل رسمی', 'holiday', true],
  [3, 15, 'تعطیل رسمی', 'holiday', true],
  [4, 23, 'توافق هسته‌ای برجام در وین میان ایران و شش قدرت جهانی (۱۳۹۴)', 'national', false, undefined, 'unsc'],
  [5, 14, 'روز مشروطیت', 'national', false, '/event/mashruteh'],
  [5, 28, 'سالروز کودتای ۲۸ مرداد ۱۳۳۲', 'national', false, '/event/28-mordad'],
  [6, 1, 'بزرگداشت ابوعلی سینا و روز پزشک', 'culture'],
  [6, 5, 'بزرگداشت محمد زکریای رازی و روز داروساز', 'culture'],
  [6, 27, 'بزرگداشت شهریار و روز شعر و ادب فارسی', 'culture'],
  [7, 8, 'بزرگداشت مولانا', 'culture'],
  [7, 20, 'بزرگداشت حافظ', 'culture'],
  [8, 13, 'روز دانش‌آموز', 'national'],
  [9, 16, 'روز دانشجو', 'national'],
  [11, 22, 'تعطیل رسمی', 'holiday', true],
  [12, 29, 'روز ملی شدن صنعت نفت ایران', 'holiday', true],
]

type Lunar = readonly [m: number, d: number, title: string, holiday?: boolean]
/** the official calendar's lunar days: Hijri month, day. The 30th of Safar falls on the 29th when the month has 29 days. */
const LUNAR: readonly Lunar[] = [
  [1, 9, 'تاسوعای حسینی', true],
  [1, 10, 'عاشورا، شهادت امام سوم شیعیان، امام حسین (ع)', true],
  [2, 20, 'اربعین حسینی', true],
  [2, 28, 'رحلت پیامبر اسلام و شهادت امام دوم شیعیان، امام حسن مجتبی (ع)', true],
  [2, 30, 'شهادت امام هشتم شیعیان، امام رضا (ع)', true],
  [3, 17, 'میلاد پیامبر اسلام و امام ششم شیعیان، امام جعفر صادق (ع)', true],
  [4, 8, 'ولادت امام یازدهم شیعیان، امام حسن عسکری (ع)'],
  [6, 3, 'شهادت حضرت فاطمه زهرا (س)', true],
  [6, 20, 'ولادت حضرت فاطمه زهرا (س) و روز مادر'],
  [7, 1, 'ولادت امام پنجم شیعیان، امام محمد باقر (ع)'],
  [7, 3, 'شهادت امام دهم شیعیان، امام علی النقی (ع)'],
  [7, 10, 'ولادت امام نهم شیعیان، امام محمد تقی (ع)'],
  [7, 13, 'ولادت امام اول شیعیان، امام علی (ع) و روز پدر', true],
  [7, 27, 'مبعث پیامبر اسلام', true],
  [8, 3, 'ولادت امام سوم شیعیان، امام حسین (ع)'],
  [8, 4, 'ولادت حضرت ابوالفضل العباس (ع)'],
  [8, 5, 'ولادت امام چهارم شیعیان، امام سجاد (ع)'],
  [8, 15, 'ولادت امام دوازدهم شیعیان، حضرت مهدی (عج)', true],
  [9, 15, 'ولادت امام دوم شیعیان، امام حسن مجتبی (ع)'],
  [9, 19, 'ضربت خوردن امام اول شیعیان، امام علی (ع)'],
  [9, 21, 'شهادت امام اول شیعیان، امام علی (ع)', true],
  [10, 1, 'عید سعید فطر', true],
  [10, 2, 'تعطیل به مناسبت عید فطر', true],
  [10, 25, 'شهادت امام ششم شیعیان، امام جعفر صادق (ع)', true],
  [11, 11, 'ولادت امام هشتم شیعیان، امام رضا (ع)'],
  [12, 10, 'عید سعید قربان', true],
  [12, 18, 'عید سعید غدیر خم', true],
]

type World = readonly [m: number, d: number, title: string, src: 'un' | 'unesco']
const WORLD: readonly World[] = [
  [2, 21, 'روز جهانی زبان مادری', 'unesco'],
  [3, 8, 'روز جهانی زن', 'un'],
  [3, 21, 'روز جهانی نوروز', 'un'],
  [3, 21, 'روز جهانی شعر', 'unesco'],
  [4, 22, 'روز جهانی زمین', 'un'],
  [4, 23, 'روز جهانی کتاب و حق مؤلف', 'unesco'],
  [5, 1, 'روز جهانی کارگر', 'un'],
  [5, 3, 'روز جهانی آزادی مطبوعات', 'un'],
  [6, 5, 'روز جهانی محیط زیست', 'un'],
  [9, 8, 'روز جهانی سوادآموزی', 'unesco'],
  [9, 21, 'روز جهانی صلح', 'un'],
  [10, 5, 'روز جهانی معلم', 'unesco'],
  [10, 24, 'روز ملل متحد', 'un'],
  [11, 25, 'روز جهانی مبارزه با خشونت علیه زنان', 'un'],
  [12, 1, 'روز جهانی ایدز', 'un'],
  [12, 3, 'روز جهانی افراد دارای معلولیت', 'un'],
  [12, 10, 'روز جهانی حقوق بشر', 'un'],
  [12, 11, 'روز جهانی کوهستان', 'un'],
]

/** the festival pages already carried by the official list above */
const COVERED = new Set(['nowruz', 'sizdah-bedar'])
const FESTIVALS = CATALOG.filter((f) => !COVERED.has(f.slug) && ['day', 'night-before', 'last-wednesday-eve'].includes(f.date.kind))

/** every occasion of one day, holidays first */
export function occasionsOn(day: Day): Occasion[] {
  const out: Occasion[] = []
  for (const [m, d, title, kind, holiday = false, href, src = 'ut'] of SOLAR) {
    if (m === day.j.m && d === day.j.d) out.push({ id: `s${m}-${d}`, title, kind, holiday, src, href, rank: RANK[kind] })
  }
  const shortMonth = hijriMonthLength(day.h.y, day.h.m) === 29
  for (const [m, d, title, holiday = false] of LUNAR) {
    if (m !== day.h.m) continue
    if (d === day.h.d || (d === 30 && shortMonth && day.h.d === 29)) {
      out.push({ id: `l${m}-${d}`, title, kind: holiday ? 'holiday' : 'religious', holiday, src: 'ut', rank: 4, sub: day.hExact ? undefined : 'تاریخ قمری این سال تخمینی است' })
    }
  }
  for (const f of FESTIVALS) {
    const s = startIn(f.date, day.j.y)
    if (s && s.m === day.j.m && s.d === day.j.d) out.push({ id: `f-${f.slug}`, title: f.name, kind: 'ancient', holiday: false, src: 'site', rank: 0, href: `/festivals/${f.slug}`, sub: f.dateLabel })
  }
  for (const [m, d, title, src] of WORLD) {
    if (m === day.g.m && d === day.g.d) out.push({ id: `w${m}-${d}-${src}`, title, kind: 'world', holiday: false, src, rank: 5 })
  }
  return out.sort((a, b) => a.rank - b.rank)
}

/** a day off: Friday, or a holiday of the official calendar */
export const isHoliday = (day: Day, list: readonly Occasion[] = occasionsOn(day)) => day.weekday === 6 || list.some((o) => o.holiday)

/** the days of one solar month with their occasions, for the grid */
export function monthDays(y: number, m: number): { day: Day; occasions: Occasion[]; off: boolean }[] {
  return Array.from({ length: monthLength('jalali', y, m) }, (_, i) => {
    const day = dayOf(toGregorian({ y, m, d: i + 1 }))
    const occasions = occasionsOn(day)
    return { day, occasions, off: isHoliday(day, occasions) }
  })
}

export interface GuideItem { d: number; title: string; holiday: boolean; href?: string }

/** the occasions that sit on the same solar date every year, by month, for the yearly guide (the lunar ones move and are not in it) */
export function fixedOccasions(y: number): { m: number; items: GuideItem[] }[] {
  return Array.from({ length: 12 }, (_, i) => {
    const m = i + 1
    const items: GuideItem[] = SOLAR.filter((s) => s[0] === m).map((s) => ({ d: s[1], title: s[2], holiday: !!s[4], href: s[5] }))
    for (const f of FESTIVALS) {
      const s = startIn(f.date, y)
      if (s && s.m === m) items.push({ d: s.d, title: f.name, holiday: false, href: `/festivals/${f.slug}` })
    }
    return { m, items: items.sort((a, b) => a.d - b.d) }
  })
}
