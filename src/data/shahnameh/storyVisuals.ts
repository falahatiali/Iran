/**
 * Illustrated Shahnameh stories («داستان، گام به گام با تصویر»).
 *
 * Each registered slug renders the same alternating two-column layout as the approved
 * Haft Khan section. Verses are copied verbatim from poems/<slug>.json (Ganjoor text
 * after the Moscow edition) and checked by storyVisuals.test.ts. A verse stores the
 * Ganjoor section URL because section numbers restart in each book of the poem
 * (Zahhak, for example, has both jamshid/sh2 and zahak/sh2).
 *
 * Images are built by scripts/shahnameh-story-images.mjs into
 * public/media/shahnameh/<slug>/ under stable names.
 */
import fereydunManifest from '../../../public/media/shahnameh/fereydun/manifest.json'
import bizhanManizhehManifest from '../../../public/media/shahnameh/bizhan-manizheh/manifest.json'
import rostamBirthManifest from '../../../public/media/shahnameh/rostam-birth/manifest.json'
import rostamEsfandiarManifest from '../../../public/media/shahnameh/rostam-esfandiar/manifest.json'
import rostamShaghadManifest from '../../../public/media/shahnameh/rostam-shaghad/manifest.json'
import keyumarsManifest from '../../../public/media/shahnameh/keyumars/manifest.json'
import hushangManifest from '../../../public/media/shahnameh/hushang/manifest.json'
import tahmurasManifest from '../../../public/media/shahnameh/tahmuras/manifest.json'
import jamshidManifest from '../../../public/media/shahnameh/jamshid/manifest.json'
import irajManifest from '../../../public/media/shahnameh/iraj/manifest.json'
import manuchehrManifest from '../../../public/media/shahnameh/manuchehr/manifest.json'
import bahramGurManifest from '../../../public/media/shahnameh/bahram-gur/manifest.json'
import anushirvanManifest from '../../../public/media/shahnameh/anushirvan/manifest.json'
import zalManifest from '../../../public/media/shahnameh/zal/manifest.json'
import sohrabManifest from '../../../public/media/shahnameh/sohrab/manifest.json'
import siyavashManifest from '../../../public/media/shahnameh/siyavash/manifest.json'
import kayKhosrowManifest from '../../../public/media/shahnameh/kay-khosrow/manifest.json'
import zahhakManifest from '../../../public/media/shahnameh/zahhak/manifest.json'
import { bizhanManizhehVisual } from './visuals/bizhan-manizheh'
import { rostamBirthVisual } from './visuals/rostam-birth'
import { rostamEsfandiarVisual } from './visuals/rostam-esfandiar'
import { rostamShaghadVisual } from './visuals/rostam-shaghad'
import { keyumarsVisual } from './visuals/keyumars'
import { hushangVisual } from './visuals/hushang'
import { tahmurasVisual } from './visuals/tahmuras'
import { jamshidVisual } from './visuals/jamshid'
import { irajVisual } from './visuals/iraj'
import { manuchehrVisual } from './visuals/manuchehr'
import { bahramGurVisual } from './visuals/bahram-gur'
import { anushirvanVisual } from './visuals/anushirvan'
import { zalVisual } from './visuals/zal'
import { sohrabVisual } from './visuals/sohrab'
import { siyavashVisual } from './visuals/siyavash'
import { kayKhosrowVisual } from './visuals/kay-khosrow'
import {
  haftKhanImageSize,
  haftKhanImageSrc,
  haftKhanPanels,
  haftKhanVerseUrl,
} from './haftKhanVisual'

export type StoryVisualImage = {
  id: string
  /** Short label on the picture: what this scene shows. */
  caption: string
  alt: string
}

/** A couplet located by its Ganjoor section URL and couplet number inside that section. */
export type StoryVisualVerse = {
  section: number
  n: number
  lines: [string, string]
  url: string
}

export type StoryVisualPanel = {
  /** Anchor id, also used by the «در این داستان» list. */
  id: string
  label: string
  title: string
  summary: string
  setting: string
  characters: string[]
  images: StoryVisualImage[]
  verses: StoryVisualVerse[]
  /** Extra couplets shown only on wide desktop screens, where the row has room for them. */
  moreVerses?: StoryVisualVerse[]
}

export type StoryVisual = {
  slug: string
  headingId: string
  title: string
  subtitle: string
  mapLabel: string
  panels: StoryVisualPanel[]
}

export const STORY_IMAGE_WIDTHS = [480, 800, 1200] as const

type Manifest = Record<string, { width: number; height: number; source: string }>

const manifests: Record<string, Manifest> = {
  zahhak: zahhakManifest as Manifest,
  fereydun: fereydunManifest as Manifest,
  'bizhan-manizheh': bizhanManizhehManifest as Manifest,
  'rostam-esfandiar': rostamEsfandiarManifest as Manifest,
  'rostam-birth': rostamBirthManifest as Manifest,
  'rostam-shaghad': rostamShaghadManifest as Manifest,
  'keyumars': keyumarsManifest as Manifest,
  'hushang': hushangManifest as Manifest,
  'tahmuras': tahmurasManifest as Manifest,
  'jamshid': jamshidManifest as Manifest,
  'iraj': irajManifest as Manifest,
  'manuchehr': manuchehrManifest as Manifest,
  'bahram-gur': bahramGurManifest as Manifest,
  'anushirvan': anushirvanManifest as Manifest,
  'zal': zalManifest as Manifest,
  'sohrab': sohrabManifest as Manifest,
  'siyavash': siyavashManifest as Manifest,
  'kay-khosrow': kayKhosrowManifest as Manifest,
}

export function storyImageSize(slug: string, id: string) {
  if (slug === 'haft-khan') return haftKhanImageSize(id as Parameters<typeof haftKhanImageSize>[0])
  const m = manifests[slug]?.[id]
  return { width: m?.width ?? 1200, height: m?.height ?? 675 }
}

export function storyImageSrc(slug: string, id: string, ext: 'avif' | 'webp') {
  if (slug === 'haft-khan') return haftKhanImageSrc(id as Parameters<typeof haftKhanImageSrc>[0], ext)
  const base = '/media/shahnameh/' + slug + '/' + slug + '-' + id
  return {
    src: base + '.' + ext,
    srcSet: STORY_IMAGE_WIDTHS.map((w) => base + (w === 1200 ? '' : '-' + w) + '.' + ext + ' ' + w + 'w').join(', '),
  }
}

export function storyThumbSrc(slug: string, id: string, ext: 'avif' | 'webp') {
  return '/media/shahnameh/' + slug + '/' + slug + '-' + id + '-480.' + ext
}

const zahhakPanels: StoryVisualPanel[] = [
  {
    id: 'zh-mardas',
    label: 'مرداس تازی',
    title: 'مرداس، شاه نیک‌مرد',
    summary: 'مرداس تازی به داد و دهش نامبردار بود و گله‌های بسیار داشت. پسرش ضحاک دلیر و سبک‌سار بود و از مهر پدر بهرهٔ اندکی داشت.',
    setting: 'دشت سواران نیزه‌گذار',
    characters: ['مرداس', 'ضحاک'],
    images: [
      { id: '01', caption: 'مرداس در میان گله‌ها', alt: 'مرداس، شاه سپیدریش با ردای بنفش و تاج کنگره‌دار، در باغی پر از اسب و کنار حوض ایستاده است.' },
    ],
    verses: [
      { section: 2, n: 3, url: 'https://ganjoor.net/ferdousi/shahname/jamshid/sh2', lines: ['که مرداس نام گرانمایه بود', 'به داد و دهش برترین پایه بود'] },
      { section: 2, n: 9, url: 'https://ganjoor.net/ferdousi/shahname/jamshid/sh2', lines: ['جهانجوی را نام ضحّاک بود', 'دلیر و سبکسار و ناپاک بود'] },
    ],
    moreVerses: [
      { section: 2, n: 4, url: 'https://ganjoor.net/ferdousi/shahname/jamshid/sh2', lines: ['مر او را ز دوشیدنی چارپای', 'ز هر یک هزار آمدندی به جای'] },
    ],
  },
  {
    id: 'zh-iblis',
    label: 'فریب ابلیس',
    title: 'وسوسه و چاه در راه باغ',
    summary: 'ابلیس به سان نیک‌خواه نزد ضحاک آمد و او را به گرفتن جای پدر خواند. شبی چاهی ژرف در راه باغ کند و آن را با خاشاک پوشاند. مرداس شبانه در چاه افتاد.',
    setting: 'باغ سرای مرداس',
    characters: ['ابلیس', 'ضحاک', 'مرداس'],
    images: [
      { id: '02', caption: 'نجوای ابلیس', alt: 'ابلیس با ردای روشن در گوش ضحاک جوان، که تاج کنگره‌دار بر سر دارد، نجوا می‌کند.' },
      { id: '03', caption: 'چاه پوشیده در باغ', alt: 'مرداس سپیدریش با چراغ در دست شبانه کنار چاهی می‌ایستد که با خاشاک پوشیده شده است.' },
    ],
    verses: [
      { section: 2, n: 14, url: 'https://ganjoor.net/ferdousi/shahname/jamshid/sh2', lines: ['چنان بد که ابلیس روزی پگاه', 'بیامد به سان یکی نیک‌خواه'] },
      { section: 2, n: 37, url: 'https://ganjoor.net/ferdousi/shahname/jamshid/sh2', lines: ['به چاه اندر افتاد و بشکست پست', 'شد آن نیک‌دل مرد یزدان‌پرست'] },
    ],
    moreVerses: [
      { section: 2, n: 34, url: 'https://ganjoor.net/ferdousi/shahname/jamshid/sh2', lines: ['بیاورد وارونه ابلیس بند', 'یکی ژرف چاهی به ره بر بکند'] },
    ],
  },
  {
    id: 'zh-cook',
    label: 'خوالیگر',
    title: 'بوسه بر شانه‌های ضحاک',
    summary: 'ابلیس خود را خوالیگری نامور نمود و کلید خورش‌خانه را گرفت. سپس خواست شانهٔ شاه را ببوسد. ببوسید و ناپدید شد.',
    setting: 'خورش‌خانه و ایوان ضحاک',
    characters: ['ضحاک', 'ابلیس در جامهٔ خوالیگر'],
    images: [
      { id: '04', caption: 'خوان خوالیگر', alt: 'خوالیگری با ردای سرخ خوانی از گوشت پیش ضحاک تاج‌دار می‌گذارد.' },
      { id: '05', caption: 'بوسه بر شانه', alt: 'ابلیس با جامهٔ سیاه بر شانهٔ برهنهٔ ضحاک بوسه می‌زند و درباریان گرد تخت ایستاده‌اند.' },
    ],
    verses: [
      { section: 3, n: 8, url: 'https://ganjoor.net/ferdousi/shahname/jamshid/sh3', lines: ['بدو گفت اگر شاه را در خورم', 'یکی نامور پاک خوالیگرم'] },
      { section: 3, n: 34, url: 'https://ganjoor.net/ferdousi/shahname/jamshid/sh3', lines: ['ببوسید و شد بر زمین ناپدید', 'کس اندر جهان این شگفتی ندید'] },
    ],
    moreVerses: [
      { section: 3, n: 30, url: 'https://ganjoor.net/ferdousi/shahname/jamshid/sh3', lines: ['که فرمان دهد تا سر کتف اوی', 'ببوسم بدو بر نهم چشم و روی'] },
    ],
  },
  {
    id: 'zh-snakes',
    label: 'رویش مارها',
    title: 'دو مار سیاه از دو کتف',
    summary: 'از جای بوسه‌ها دو مار سیاه رست. ضحاک آن‌ها را برید، اما مارها دوباره چون شاخ درخت برآمدند. پزشکان چاره‌ای نیافتند و ابلیس گفت خوراک مارها مغز مردم باشد.',
    setting: 'بارگاه ضحاک',
    characters: ['ضحاک', 'پزشکان', 'ابلیس'],
    images: [
      { id: '06', caption: 'مارهای شانه‌ها', alt: 'ضحاک جوان با تاج کنگره‌دار میان پیران ایستاده و دو مار سیاه از شانه‌هایش برآمده‌اند.' },
    ],
    verses: [
      { section: 3, n: 35, url: 'https://ganjoor.net/ferdousi/shahname/jamshid/sh3', lines: ['دو مار سیه از دو کتفش برست', 'غمی گشت و از هر سویی چاره جست'] },
      { section: 3, n: 43, url: 'https://ganjoor.net/ferdousi/shahname/jamshid/sh3', lines: ['به جز مغز مردم مده‌شان خورش', 'مگر خود بمیرند از این پرورش'] },
    ],
    moreVerses: [
      { section: 3, n: 37, url: 'https://ganjoor.net/ferdousi/shahname/jamshid/sh3', lines: ['چو شاخ درخت آن دو مار سیاه', 'برآمد دگر باره از کتف شاه'] },
    ],
  },
  {
    id: 'zh-sisters',
    label: 'دختران جمشید',
    title: 'شهرناز و ارنواز',
    summary: 'چون ضحاک شهریار جهان شد، هزار سال بر او گذشت. هنر خوار شد و جادویی ارجمند. دو دختر جمشید، شهرناز و ارنواز، را به ایوان او بردند.',
    setting: 'ایوان ضحاک',
    characters: ['ضحاک', 'شهرناز', 'ارنواز'],
    images: [
      { id: '07', caption: 'شهرناز و ارنواز', alt: 'دو زن تاج‌دار با جامه‌های روشن و سرخ، اندوهگین میان نگهبانان زره‌پوش در تالار راه می‌روند.' },
    ],
    verses: [
      { section: 1, n: 8, url: 'https://ganjoor.net/ferdousi/shahname/zahak/sh1', lines: ['ز پوشیده‌رویان یکی شهرناز', 'دگر پاکدامن به نام ارنواز'] },
      { section: 1, n: 9, url: 'https://ganjoor.net/ferdousi/shahname/zahak/sh1', lines: ['به ایوان ضحاک بردندشان', 'بر آن اژدهافش سپردندشان'] },
    ],
    moreVerses: [
      { section: 1, n: 4, url: 'https://ganjoor.net/ferdousi/shahname/zahak/sh1', lines: ['هنر خوار شد جادویی ارجمند', 'نهان راستی آشکارا گزند'] },
    ],
  },
  {
    id: 'zh-cooks',
    label: 'ارمایل و گرمایل',
    title: 'رهانیدن یکی از هر دو تن',
    summary: 'هر شب دو جوان را برای خوراک مارها می‌کشتند. ارمایل و گرمایل خوالیگر شدند تا از هر دو تن یکی را برهانند. رهاشدگان را به دشت و کوه فرستادند.',
    setting: 'خورش‌خانهٔ شاه و دشت و کوه',
    characters: ['ارمایل', 'گرمایل', 'جوانان گرفتار'],
    images: [
      { id: '08', caption: 'رهاشدگان در دشت', alt: 'جوانانی با جامهٔ سفید و چوبدست شبانی میان گوسفندان در دشت کوهستانی ایستاده‌اند.' },
    ],
    verses: [
      { section: 2, n: 5, url: 'https://ganjoor.net/ferdousi/shahname/zahak/sh2', lines: ['یکی نام ارمایل پاک‌دین', 'دگر نام گرمایل پیشبین'] },
      { section: 2, n: 10, url: 'https://ganjoor.net/ferdousi/shahname/zahak/sh2', lines: ['مگر زین دو تن را که ریزند خون', 'یکی را توان آوریدن برون'] },
    ],
    moreVerses: [
      { section: 2, n: 21, url: 'https://ganjoor.net/ferdousi/shahname/zahak/sh2', lines: ['نگر تا نباشی به آباد شهر', 'تو را از جهان دشت و کوه است بهر'] },
    ],
  },
  {
    id: 'zh-dream',
    label: 'خواب ضحاک',
    title: 'پیش‌بینی برآمدن فریدون',
    summary: 'ضحاک در خواب سه مرد دید که یکی با گرز گاوسار بر سرش می‌زند. موبدان گفتند نام آن کس آفریدون است و هنوز از مادر نزاده است. ضحاک از آن پس آرام و خواب نداشت.',
    setting: 'خوابگاه و بارگاه ضحاک',
    characters: ['ضحاک', 'سه مرد خواب', 'موبدان'],
    images: [
      { id: '09', caption: 'خواب سهمگین', alt: 'ضحاک با مارهای شانه در خواب است و سه مرد، یکی با گرز گاوسر، بر فراز او ایستاده‌اند.' },
    ],
    verses: [
      { section: 3, n: 49, url: 'https://ganjoor.net/ferdousi/shahname/zahak/sh3', lines: ['کجا نام او آفریدون بود', 'زمین را سپهری همایون بود'] },
      { section: 3, n: 54, url: 'https://ganjoor.net/ferdousi/shahname/zahak/sh3', lines: ['زند بر سرت گُرزهٔ گاوسار', 'بگیردت زار و ببنددت خوار'] },
    ],
    moreVerses: [
      { section: 3, n: 64, url: 'https://ganjoor.net/ferdousi/shahname/zahak/sh3', lines: ['نه آرام بودش نه خواب و نه خورد', 'شده روز روشن بر او لاژورد'] },
    ],
  },
]

const fereydunPanels: StoryVisualPanel[] = [
  {
    id: 'fr-birth',
    label: 'زادن فریدون',
    title: 'فریدون و گاو برمایه',
    summary: 'فریدون از مادر زاد و گاو برمایه، که به هر موی رنگی تازه داشت، دایهٔ او شد. فرانک کودک را به نگهبان مرغزار سپرد و سه سال از شیر آن گاو پرورده شد.',
    setting: 'مرغزار گاو برمایه',
    characters: ['فرانک', 'فریدون', 'گاو برمایه', 'نگهبان مرغزار'],
    images: [
      { id: '01', caption: 'سپردن کودک', alt: 'فرانک کودک را به مردی زره‌پوش می‌سپارد و گاوی رنگارنگ چون طاووس پشت سر او ایستاده است.' },
    ],
    verses: [
      { section: 4, n: 2, url: 'https://ganjoor.net/ferdousi/shahname/zahak/sh4', lines: ['خجسته فریدون ز مادر بزاد', 'جهان را یکی دیگر آمد نهاد'] },
      { section: 4, n: 8, url: 'https://ganjoor.net/ferdousi/shahname/zahak/sh4', lines: ['ز مادر جدا شد چو طاووس نر', 'بهر موی بر تازه رنگی دگر'] },
    ],
    moreVerses: [
      { section: 4, n: 26, url: 'https://ganjoor.net/ferdousi/shahname/zahak/sh4', lines: ['سه سالش همی داد زان گاو شیر', 'هشیوار بیدار زنهارگیر'] },
    ],
  },
  {
    id: 'fr-alborz',
    label: 'البرز کوه',
    title: 'بردن کودک به البرز و کشتن گاو',
    summary: 'فرانک فرزند را به البرز کوه برد و به مردی دینی سپرد. ضحاک از گاو برمایه خبر یافت، آن را کشت و ایوان فریدون را آتش زد.',
    setting: 'البرز کوه و مرغزار',
    characters: ['فرانک', 'فریدون', 'مرد دینی', 'ضحاک', 'گاو برمایه'],
    images: [
      { id: '03', caption: 'راه البرز', alt: 'فرانک دست کودک را گرفته از دامنهٔ کوه بالا می‌رود و پیرمردی سپیدریش از دهانهٔ غار بیرون آمده است.' },
      { id: '02', caption: 'کشته شدن گاو برمایه', alt: 'ضحاک با مارهای شانه شمشیر بر گاو رنگارنگ فرود می‌آورد و مردان تاج‌دار گرد او ایستاده‌اند.' },
    ],
    verses: [
      { section: 5, n: 6, url: 'https://ganjoor.net/ferdousi/shahname/zahak/sh5', lines: ['شوم ناپدید از میان گروه', 'برم خوب‌رخ را به البرز کوه'] },
      { section: 5, n: 14, url: 'https://ganjoor.net/ferdousi/shahname/zahak/sh5', lines: ['بیامد از آن کینه چون پیل مست', 'مر آن گاو برمایه را کرد پست'] },
    ],
    moreVerses: [
      { section: 5, n: 17, url: 'https://ganjoor.net/ferdousi/shahname/zahak/sh5', lines: ['به ایوان او آتش اندر فگند', 'ز پای اندر آورد کاخ بلند'] },
    ],
  },
  {
    id: 'fr-sixteen',
    label: 'شانزده‌سالگی',
    title: 'پرسش فریدون از مادر',
    summary: 'چون فریدون شانزده ساله شد از البرز به دشت آمد و از مادر پرسید پدرش که بود. فرانک داستان آبتین و گاو برمایه را گفت و فریدون کین ضحاک را در دل گرفت.',
    setting: 'نزد فرانک',
    characters: ['فریدون', 'فرانک'],
    images: [
      { id: '04', caption: 'گفت‌وگو با مادر', alt: 'فریدون جوان روبه‌روی مادر سپیدمویش نشسته و مادر با دست سخن می‌گوید.' },
    ],
    verses: [
      { section: 6, n: 1, url: 'https://ganjoor.net/ferdousi/shahname/zahak/sh6', lines: ['چو بگذشت از آن بر فریدون دو هشت', 'ز البرز کوه اندر آمد به دشت'] },
      { section: 6, n: 3, url: 'https://ganjoor.net/ferdousi/shahname/zahak/sh6', lines: ['بگو مر مرا تا که بودم پدر؟', 'کیم من؟ ز تخم کدامین گهر؟'] },
    ],
    moreVerses: [
      { section: 6, n: 28, url: 'https://ganjoor.net/ferdousi/shahname/zahak/sh6', lines: ['بپویم به فرمان یزدان پاک', 'برآرم ز ایوان ضحاک خاک'] },
    ],
  },
  {
    id: 'fr-kaveh',
    label: 'کاوهٔ دادخواه',
    title: 'دریدن محضر ضحاک',
    summary: 'ضحاک از بیم فریدون محضری نوشت که او جز راستی نمی‌گوید و مهتران از بیم گواهی دادند. کاوهٔ آهنگر فریاد دادخواهی برآورد، محضر را درید و به پای سپرد.',
    setting: 'درگاه ضحاک',
    characters: ['کاوه', 'ضحاک', 'مهتران'],
    images: [
      { id: '05', caption: 'خروش کاوه', alt: 'کاوهٔ آهنگر با پیش‌بند چرمی طوماری را پیش تخت ضحاک، که مارها بر شانه‌اش هستند، در دست دارد و فریاد می‌زند.' },
    ],
    verses: [
      { section: 7, n: 21, url: 'https://ganjoor.net/ferdousi/shahname/zahak/sh7', lines: ['خروشید و زد دست بر سر ز شاه', 'که شاها منم کاوهٔ دادخواه'] },
      { section: 7, n: 35, url: 'https://ganjoor.net/ferdousi/shahname/zahak/sh7', lines: ['خروشید و برجست لرزان ز جای', 'بدرّید و بسپرد محضر به پای'] },
    ],
    moreVerses: [
      { section: 7, n: 34, url: 'https://ganjoor.net/ferdousi/shahname/zahak/sh7', lines: ['نباشم بدین محضر اندر گوا', 'نه هرگز براندیشم از پادشا'] },
    ],
  },
  {
    id: 'fr-banner',
    label: 'درفش کاویانی',
    title: 'چرم آهنگران بر سر نیزه',
    summary: 'کاوه از آن چرم که آهنگران بر پشت پای می‌پوشند درفشی ساخت و مردم را به سوی فریدون خواند. فریدون آن پوست را به دیبا و گوهر آراست و درفش کاویانی نامید.',
    setting: 'بازارگاه و درگاه فریدون',
    characters: ['کاوه', 'مردم بازار', 'فریدون'],
    images: [
      { id: '06', caption: 'برافراشتن درفش', alt: 'کاوه در بازار چرم پاره‌ای را بر سر نیزه برافراشته و مردم گرد او جمع شده‌اند.' },
    ],
    verses: [
      { section: 7, n: 48, url: 'https://ganjoor.net/ferdousi/shahname/zahak/sh7', lines: ['همان کاوه آن بر سر نیزه کرد', 'همان‌گه ز بازار برخاست گَرد'] },
      { section: 7, n: 59, url: 'https://ganjoor.net/ferdousi/shahname/zahak/sh7', lines: ['فرو هشت ازو سرخ و زرد و بنفش', 'همی خواندش کاویانی درفش'] },
    ],
    moreVerses: [
      { section: 7, n: 50, url: 'https://ganjoor.net/ferdousi/shahname/zahak/sh7', lines: ['کسی کاو هوای فریدون کند', 'دل از بند ضحاک بیرون کند'] },
    ],
  },
  {
    id: 'fr-mace',
    label: 'گرز گاوسر',
    title: 'ساختن گرز گران',
    summary: 'فریدون آهنگران را خواند و پیکر گرز را به سان سر گاومیش بر خاک کشید. چون گرز ساخته شد، آن را پسندید و آهنگران را جامه و سیم و زر داد.',
    setting: 'کارگاه آهنگران',
    characters: ['فریدون', 'آهنگران'],
    images: [
      { id: '07', caption: 'ساختن گرز', alt: 'جوانی در کارگاه آهنگری با پرگار کنار سر گرز گاوشکل کار می‌کند و آهنگران گرد او ایستاده‌اند.' },
    ],
    verses: [
      { section: 7, n: 81, url: 'https://ganjoor.net/ferdousi/shahname/zahak/sh7', lines: ['نگاری نگارید بر خاک پیش', 'همیدون به سان سر گاومیش'] },
      { section: 7, n: 83, url: 'https://ganjoor.net/ferdousi/shahname/zahak/sh7', lines: ['به پیش جهان‌جوی بردند گرز', 'فروزان به کردار خورشید بُرز'] },
    ],
    moreVerses: [
      { section: 7, n: 77, url: 'https://ganjoor.net/ferdousi/shahname/zahak/sh7', lines: ['بیارید داننده آهنگران', 'یکی گرز فرمود باید گران'] },
    ],
  },
  {
    id: 'fr-arvand',
    label: 'اروندرود',
    title: 'گذشتن سپاه از اروندرود',
    summary: 'فریدون به اروندرود رسید و از نگهبان رود کشتی خواست. نگهبان بی‌جواز شاه کشتی نداد. فریدون و یارانش سواره به آب زدند و به خشکی رسیدند.',
    setting: 'اروندرود',
    characters: ['فریدون', 'کیانوش', 'پرمایه', 'سپاه'],
    images: [
      { id: '08', caption: 'گذشتن از رود', alt: 'فریدون با کلاه‌خود بال‌دار سوار بر اسب از رود می‌گذرد و سواران پشت سر او در آب می‌آیند.' },
    ],
    verses: [
      { section: 9, n: 5, url: 'https://ganjoor.net/ferdousi/shahname/zahak/sh9', lines: ['نیاورد کشتی نگهبان رود', 'نیامد بگفت فریدون فرود'] },
      { section: 9, n: 10, url: 'https://ganjoor.net/ferdousi/shahname/zahak/sh9', lines: ['سرش تیز شد کینه و جنگ را', 'به آب اندر افگند گلرنگ را'] },
    ],
    moreVerses: [
      { section: 8, n: 8, url: 'https://ganjoor.net/ferdousi/shahname/zahak/sh8', lines: ['اگر پهلوانی ندانی زبان', 'به تازی تو اروند را دجله خوان'] },
    ],
  },
]

const haftKhanVisual: StoryVisual = {
  slug: 'haft-khan',
  headingId: 'hk-visual-h',
  title: 'هفت‌خوان، خوان به خوان با تصویر',
  subtitle: 'از راه افتادن رستم تا درمان چشم کاووس، خوان به خوان، با بیت‌های خود فردوسی. نقل از گنجور، چاپ مسکو.',
  mapLabel: 'نقشهٔ خوان‌ها',
  panels: haftKhanPanels.map((panel) => ({
    ...panel,
    verses: panel.verses.map((v) => ({ ...v, url: haftKhanVerseUrl(v) })),
    moreVerses: panel.moreVerses?.map((v) => ({ ...v, url: haftKhanVerseUrl(v) })),
  })),
}

export const storyVisuals: Record<string, StoryVisual> = {
  'haft-khan': haftKhanVisual,
  zahhak: {
    slug: 'zahhak',
    headingId: 'zh-visual-h',
    title: 'ضحاک، گام به گام با تصویر',
    subtitle: 'از مرداس و فریب ابلیس تا خواب ضحاک و پیش‌بینی برآمدن فریدون، با بیت‌های خود فردوسی. نقل از گنجور، چاپ مسکو.',
    mapLabel: 'نقشهٔ داستان ضحاک',
    panels: zahhakPanels,
  },
  fereydun: {
    slug: 'fereydun',
    headingId: 'fr-visual-h',
    title: 'فریدون و کاوه، گام به گام با تصویر',
    subtitle: 'از زادن فریدون و گاو برمایه تا درفش کاویانی و گذشتن از اروندرود، با بیت‌های خود فردوسی. نقل از گنجور، چاپ مسکو.',
    mapLabel: 'نقشهٔ داستان فریدون و کاوه',
    panels: fereydunPanels,
  },
  'bizhan-manizheh': bizhanManizhehVisual,
  'rostam-esfandiar': rostamEsfandiarVisual,
  'rostam-birth': rostamBirthVisual,
  'rostam-shaghad': rostamShaghadVisual,
  'keyumars': keyumarsVisual,
  'hushang': hushangVisual,
  'tahmuras': tahmurasVisual,
  'jamshid': jamshidVisual,
  'iraj': irajVisual,
  'manuchehr': manuchehrVisual,
  'bahram-gur': bahramGurVisual,
  'anushirvan': anushirvanVisual,
  'zal': zalVisual,
  'sohrab': sohrabVisual,
  'siyavash': siyavashVisual,
  'kay-khosrow': kayKhosrowVisual,
}

export function storyVisualFor(slug: string): StoryVisual | undefined {
  return storyVisuals[slug]
}
