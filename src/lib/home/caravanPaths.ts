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

export type PathId = 'kings' | 'shahnameh' | 'roots'
export const PATH_IDS: readonly PathId[] = ['kings', 'shahnameh', 'roots']

export interface Stop { href: string; title: string }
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
      { href: '/king/cyrus-ii', title: 'کوروش بزرگ' },
      { href: '/king/darius-i', title: 'داریوش بزرگ' },
      { href: '/battle/carrhae', title: 'نبرد حران' },
      { href: '/king/shapur-i', title: 'شاپور یکم' },
      { href: '/king/khosrow-i', title: 'خسرو انوشیروان' },
      { href: '/king/yaqub-laith', title: 'یعقوب لیث' },
      { href: '/king/ismail-i', title: 'شاه اسماعیل یکم' },
      { href: '/king/abbas-i', title: 'شاه عباس بزرگ' },
      { href: '/king/nader', title: 'نادرشاه' },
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
      { href: '/shahnameh', title: 'شاهنامهٔ فردوسی' },
      { href: '/shahnameh/keyumars', title: 'کیومرث' },
      { href: '/shahnameh/jamshid', title: 'جمشید' },
      { href: '/shahnameh/zal', title: 'زال' },
      { href: '/shahnameh/sohrab', title: 'رستم و سهراب' },
      { href: '/shahnameh/siyavash', title: 'سیاوش' },
      { href: '/library/khayyam', title: 'خیام' },
      { href: '/library/saadi', title: 'سعدی' },
      { href: '/library/hafez', title: 'حافظ' },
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
      { href: '/archives', title: 'تخت‌جمشید' },
      { href: '/province/fars', title: 'فارس' },
      { href: '/place/bisotun', title: 'بیستون' },
      { href: '/civilizations', title: 'تمدن‌های کهن' },
      { href: '/provinces', title: 'ایران من: ۳۱ استان' },
      { href: '/province/isfahan', title: 'اصفهان' },
      { href: '/province/tehran', title: 'تهران' },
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

export const isPathId = (v: unknown): v is PathId => typeof v === 'string' && (PATH_IDS as readonly string[]).includes(v)
export const pathOf = (id: PathId) => PATHS[id]

/** «منزل ۳ از ۹»: how many of a path's stops the reader has opened (from the reading log), and the next one */
export function pathProgress(p: CaravanPath, seen: (href: string) => boolean): { done: number; total: number; next: Stop | null; nextIndex: number } {
  const done = p.stops.filter((s) => seen(s.href)).length
  const nextIndex = p.stops.findIndex((s) => !seen(s.href))
  return { done, total: p.stops.length, next: nextIndex >= 0 ? p.stops[nextIndex] : null, nextIndex }
}
