/* The home page's three ways in, as data («سفرت را از کجا آغاز کنیم؟»). Until the caravan of phase 2 exists, a path
 * is an ordered list of pages the site already has, and its first stop is told on the home page itself.
 *
 * Every sentence of a first stop restates what a dossier of this site already says, with the same sources:
 * - kings: the taking of Babylon, from /king/cyrus-ii (src/data/cyrus: Nabonidus Chronicle ABC 7, Dandamayev);
 * - shahnameh: from the introduction of /shahnameh (src/data/shahnameh: Ganjoor on the Moscow edition, Iranica);
 * - roots: the founding of Persepolis, from the Achaemenid timeline and /archives (src/data/persepolis).
 * One detail of the brief was left out on purpose: «about thirty years of work» on the Shahnameh is not stated in
 * the site's sourced text, so it is not said here. Replace this module when the caravan's own stops exist. */
import type { SpecialStamp } from '../passport/stamps'

import { isPathId, PATH_IDS, type PathId } from './pathIds'

export { isPathId, PATH_IDS, type PathId }

export interface Stop { href: string; title: string; /** one sentence: why this stop comes here on the road */ why: string }
export interface StorySource { title: string; url?: string }
export interface StopQuestion {
  prompt: string
  options: readonly [string, string, string]
  answer: 0 | 1 | 2
  /** said kindly after a wrong answer, and as the reason after a right one */
  explain: string
}
export interface FirstStop {
  title: string
  /** the date as the dossier gives it (approximate dates say so) */
  when: string
  story: readonly string[]
  question: StopQuestion
  sources: readonly StorySource[]
  /** the drawing beside the story */
  art: 'gate' | 'book' | 'columns'
}
export interface CaravanPath {
  id: PathId
  title: string
  tagline: string
  icon: 'crown' | 'quill' | 'pin'
  /** in order; the first is the page of the first stop */
  stops: readonly Stop[]
  first: FirstStop
}

/** the stamp the first stop of any path earns in the passport (works without an account) */
export const FIRST_STOP_STAMP: SpecialStamp = 'caravan'

export const PATHS: Record<PathId, CaravanPath> = {
  kings: {
    id: 'kings',
    title: 'شاهان و نبردها',
    tagline: 'از کوروش تا نادر',
    icon: 'crown',
    stops: [
      { href: '/king/cyrus-ii', title: 'کوروش بزرگ', why: 'راه از بنیان‌گذار شاهنشاهی هخامنشی آغاز می‌شود.' },
      { href: '/king/darius-i', title: 'داریوش بزرگ', why: 'کوروش شاهنشاهی را بنیاد گذاشت؛ داریوش به آن سامان داد: راه شاهی، سکه و ساتراپی.' },
      { href: '/battle/carrhae', title: 'نبرد حران', why: 'پس از هخامنشیان نوبت اشکانیان است؛ در حران سپاه سورنا لشکر کراسوسِ رومی را شکست داد.' },
      { href: '/king/shapur-i', title: 'شاپور یکم', why: 'ساسانیان جای اشکانیان را گرفتند؛ شاپور یکم والرین، امپراتور روم، را اسیر کرد.' },
      { href: '/king/khosrow-i', title: 'خسرو انوشیروان', why: 'اوج ساسانیان: خسرو انوشیروان را با اصلاح مالیات و سپاه می‌شناسند.' },
      { href: '/king/yaqub-laith', title: 'یعقوب لیث', why: 'یعقوب لیث از سیستان برخاست و از نخستین فرمانروایان ایرانیِ مستقل پس از اسلام بود.' },
      { href: '/king/ismail-i', title: 'شاه اسماعیل یکم', why: 'شاه اسماعیل دولت صفوی را بنیاد گذاشت و ایران را دوباره زیر یک فرمان آورد.' },
      { href: '/king/abbas-i', title: 'شاه عباس بزرگ', why: 'صفویان با شاه عباس به اوج رسیدند و اصفهان پایتخت شد.' },
      { href: '/king/nader', title: 'نادرشاه', why: 'پس از افتادن اصفهان، نادر کشور را دوباره یکپارچه کرد.' },
    ],
    first: {
      title: 'دروازه‌های بابل',
      when: 'اکتبر ۵۳۹ پیش از میلاد',
      story: [
        'پاییز ۵۳۹ پیش از میلاد است و سپاه کوروش بر کرانهٔ دجله، نزدیک اوپیس، سپاه بابل را شکست داده است.',
        'سیپار بی‌نبرد گشوده می‌شود. دو روز بعد اوگبارو، فرماندار گوتیوم، با سپاه کوروش بی‌نبرد به بابل درمی‌آید.',
        'کوروش هفده روز بعد به شهر وارد می‌شود.',
        'به گفتهٔ تاریخ‌نامهٔ نبونئید، در این روزها آیین‌های پرستشگاه‌ها قطع نشد.',
      ],
      question: {
        prompt: 'بابل چگونه به دست سپاه کوروش افتاد؟',
        options: ['پس از محاصره‌ای چندساله', 'بی‌نبرد', 'با ویران شدن باروی شهر'],
        answer: 1,
        explain: 'به گفتهٔ تاریخ‌نامهٔ نبونئید، سپاه کوروش بی‌نبرد به بابل درآمد.',
      },
      sources: [
        { title: 'تاریخ‌نامهٔ نبونئید (ABC 7)، ترجمهٔ A. K. Grayson، در Livius.org', url: 'https://www.livius.org/sources/content/mesopotamian-chronicles-content/abc-7-nabonidus-chronicle/' },
        { title: 'M. A. Dandamayev، «Cyrus iii. Cyrus II the Great»، دانشنامهٔ ایرانیکا', url: 'https://www.iranicaonline.org/articles/cyrus-iii/' },
      ],
      art: 'gate',
    },
  },
  shahnameh: {
    id: 'shahnameh',
    title: 'شاهنامه و شعر',
    tagline: 'از فردوسی تا حافظ',
    icon: 'quill',
    stops: [
      { href: '/shahnameh', title: 'شاهنامهٔ فردوسی', why: 'راه از خودِ کتاب آغاز می‌شود.' },
      { href: '/shahnameh/keyumars', title: 'کیومرث', why: 'شاهنامه با کیومرث، نخستین شاه، آغاز می‌شود.' },
      { href: '/shahnameh/jamshid', title: 'جمشید', why: 'جمشید شاهی پرشکوه بود که غرور او را به زیر کشید.' },
      { href: '/shahnameh/zal', title: 'زال', why: 'زالِ سپیدموی را سیمرغ پرورد؛ او پدر رستم است.' },
      { href: '/shahnameh/sohrab', title: 'رستم و سهراب', why: 'پرآوازه‌ترین تراژدی شاهنامه: پدر و پسری که یکدیگر را نمی‌شناسند.' },
      { href: '/shahnameh/siyavash', title: 'سیاوش', why: 'سیاوش شاهزاده‌ای بی‌گناه بود که از آتش گذشت.' },
      { href: '/library/khayyam', title: 'خیام', why: 'از حماسه به رباعی می‌رسیم: خیام.' },
      { href: '/library/saadi', title: 'سعدی', why: 'پس از خیام، سعدی با گلستان و بوستان.' },
      { href: '/library/hafez', title: 'حافظ', why: 'راه شعر با غزل حافظ به پایان می‌رسد.' },
    ],
    first: {
      title: 'کتابی به بلندای یک تاریخ',
      when: 'حدود ۴۰۰ قمری (۱۰۱۰ میلادی)',
      story: [
        'فردوسی شاهنامه را در اواخر سدهٔ چهارم و آغاز سدهٔ پنجم هجری قمری سرود.',
        'پایان کار را معمولاً حدود سال ۴۰۰ قمری، برابر با ۱۰۱۰ میلادی، می‌دانند.',
        'کتاب نزدیک به پنجاه هزار بیت است و از آغاز پادشاهی تا فرجام ساسانیان را به نظم کشیده است.',
        'شاهنامه حماسه است، نه سند باستان‌شناختی؛ و بیت‌هایی که در این سایت می‌خوانی از متن گنجور، بر پایهٔ چاپ مسکو، است.',
      ],
      question: {
        prompt: 'شاهنامه نزدیک به چند بیت است؟',
        options: ['پنج هزار', 'پنجاه هزار', 'پانصد هزار'],
        answer: 1,
        explain: 'شاهنامه نزدیک به پنجاه هزار بیت است.',
      },
      sources: [
        { title: 'شاهنامهٔ فردوسی، متن گنجور (بر پایهٔ چاپ مسکو)', url: 'https://ganjoor.net/ferdousi/shahname' },
        { title: 'Encyclopaedia Iranica، «Ferdowsī»', url: 'https://www.iranicaonline.org/articles/ferdowsi-i' },
      ],
      art: 'book',
    },
  },
  roots: {
    id: 'roots',
    title: 'شهر و ریشه‌های من',
    tagline: 'تاریخ زادگاهت را ببین',
    icon: 'pin',
    stops: [
      { href: '/archives', title: 'تخت‌جمشید', why: 'راه از تخت‌جمشید و الواح آن آغاز می‌شود.' },
      { href: '/province/fars', title: 'فارس', why: 'تخت‌جمشید در فارس است؛ حالا خودِ استان را ببین.' },
      { href: '/place/bisotun', title: 'بیستون', why: 'داریوش کارنامه‌اش را بر کوه بیستون نوشت.' },
      { href: '/civilizations', title: 'تمدن‌های کهن', why: 'پیش از هخامنشیان هم این سرزمین تمدن‌های کهن داشت.' },
      { href: '/provinces', title: 'ایران من: ۳۱ استان', why: 'همهٔ ۳۱ استان را روی یک نقشه ببین.' },
      { href: '/province/isfahan', title: 'اصفهان', why: 'اصفهان پایتخت صفویان بود.' },
      { href: '/province/tehran', title: 'تهران', why: 'راه به تهران، پایتخت امروز، می‌رسد.' },
    ],
    first: {
      title: 'نخستین سنگ‌های تخت‌جمشید',
      when: 'حدود ۵۱۸ پیش از میلاد (سال آغاز تقریبی است)',
      story: [
        'در فارس، حدود ۵۱۸ پیش از میلاد، داریوش بزرگ ساخت صفهٔ تخت‌جمشید را آغاز کرد.',
        'کار در روزگار جانشینانش، تا اردشیر یکم و پس از او، ادامه یافت.',
        'الواح بارو و خزانه نشان می‌دهند کارگران آن مزد جنسی و نقدی می‌گرفتند.',
      ],
      question: {
        prompt: 'ساخت تخت‌جمشید در روزگار کدام پادشاه آغاز شد؟',
        options: ['کوروش بزرگ', 'داریوش بزرگ', 'خشایارشا'],
        answer: 1,
        explain: 'ساخت صفهٔ تخت‌جمشید را داریوش بزرگ آغاز کرد.',
      },
      sources: [
        { title: 'A. Sh. Shahbazi، «Persepolis»، دانشنامهٔ ایرانیکا', url: 'https://www.iranicaonline.org/articles/persepolis/' },
        { title: 'R. T. Hallock، Persepolis Fortification Tablets (OIP 92)، ۱۹۶۹' },
        { title: 'G. G. Cameron، Persepolis Treasury Tablets (OIP 65)، ۱۹۴۸' },
      ],
      art: 'columns',
    },
  },
}

export const pathOf = (id: PathId) => PATHS[id]

/** «منزل ۳ از ۹»: how many of a path's stops the reader has opened (from the reading log), and the next one */
export function pathProgress(p: CaravanPath, seen: (href: string) => boolean): { done: number; total: number; next: Stop | null; nextIndex: number } {
  const done = p.stops.filter((s) => seen(s.href)).length
  const nextIndex = p.stops.findIndex((s) => !seen(s.href))
  return { done, total: p.stops.length, next: nextIndex >= 0 ? p.stops[nextIndex] : null, nextIndex }
}
