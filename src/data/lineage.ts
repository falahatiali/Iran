/* Interactive Dynastic Family Trees & Intellectual Teacher-Student Network
 * («شجره‌نامهٔ دودمان‌ها و شبکهٔ استاد و شاگرد»).
 * Every rulerSlug matches an exact ruler slug in src/data/dynasties.ts (verified by unit tests).
 * Every libraryPath matches an exact existing route in src/routes/. */

export type DynastyTreeId = 'achaemenids' | 'sasanians' | 'safavids' | 'qajars'

export interface DynastyTreeNode {
  id: string
  rulerSlug: string
  name: string
  reignLabel: string
  generation: number
  /** Horizontal position in SVG (0..720) */
  x: number
  /** Vertical position in SVG (0..440) */
  y: number
  parentIds: readonly string[]
  relationNote: string
  keyAchievement: string
  source: string
}

export interface DynastyTree {
  id: DynastyTreeId
  name: string
  spanLabel: string
  accentColor: string
  summary: string
  nodes: readonly DynastyTreeNode[]
}

export const DYNASTY_TREES: readonly DynastyTree[] = [
  {
    id: 'achaemenids',
    name: 'دودمان هخامنشی',
    spanLabel: '۵۵۰ تا ۳۳۰ پیش از میلاد',
    accentColor: '#D4AF37',
    summary:
      'پیوند خویشاوندی دو شاخهٔ هخامنشی (شاخهٔ کوروش بزرگ و شاخهٔ داریوش بزرگ از تبار چیش‌پیش) که بزرگ‌ترین شاهنشاهی دنیای باستان را برپا داشتند.',
    nodes: [
      {
        id: 'ach-teispes',
        rulerSlug: 'teispes',
        name: 'چیش‌پیش',
        reignLabel: 'ح. ۶۷۵–۶۴۰ پ.م.',
        generation: 1,
        x: 360,
        y: 48,
        parentIds: [],
        relationNote: 'جد مشترک دو شاخهٔ کوروش و داریوش در کتیبهٔ بیستون',
        keyAchievement: 'پادشاه انشان و بنیان‌گذار دو شاخهٔ فرمانروایی هخامنشی در پارس.',
        source: 'کتیبهٔ بیستون (بند ۲) و استوانهٔ کوروش',
      },
      {
        id: 'ach-cyrus1',
        rulerSlug: 'cyrus-i',
        name: 'کوروش یکم',
        reignLabel: 'ح. ۶۴۰–۶۰۰ پ.م.',
        generation: 2,
        x: 215,
        y: 122,
        parentIds: ['ach-teispes'],
        relationNote: 'پسر چیش‌پیش و پدربزرگ کوروش بزرگ',
        keyAchievement: 'پادشاه انشان؛ مهر او در الواح باروی تخت‌جمشید (مهر بارو) بازمانده است.',
        source: 'استوانهٔ کوروش و الواح باروی تخت‌جمشید',
      },
      {
        id: 'ach-cambyses1',
        rulerSlug: 'cambyses-i',
        name: 'کمبوجیه یکم',
        reignLabel: 'ح. ۶۰۰–۵۵۹ پ.م.',
        generation: 3,
        x: 185,
        y: 196,
        parentIds: ['ach-cyrus1'],
        relationNote: 'پسر کوروش یکم و پدر کوروش بزرگ',
        keyAchievement: 'پیوند خاندان پارس با دربار ماد که زمینهٔ برآمدن کوروش بزرگ را فراهم کرد.',
        source: 'استوانهٔ کوروش و هرودوت (کتاب ۱)',
      },
      {
        id: 'ach-cyrus2',
        rulerSlug: 'cyrus-ii',
        name: 'کوروش بزرگ',
        reignLabel: '۵۵۹–۵۳۰ پ.م.',
        generation: 4,
        x: 160,
        y: 274,
        parentIds: ['ach-cambyses1'],
        relationNote: 'بنیان‌گذار شاهنشاهی هخامنشی؛ دخترش آتوسا همسر داریوش بزرگ شد',
        keyAchievement: 'اتحاد ماد و پارس، فتح لیدیه و بابل، صدور استوانهٔ کوروش و احترام به آزادی کیش و مالکیت.',
        source: 'استوانهٔ کوروش (BM 90920) و رویدادنامهٔ نبونئید',
      },
      {
        id: 'ach-cambyses2',
        rulerSlug: 'cambyses-ii',
        name: 'کمبوجیه دوم',
        reignLabel: '۵۳۰–۵۲۲ پ.م.',
        generation: 5,
        x: 90,
        y: 360,
        parentIds: ['ach-cyrus2'],
        relationNote: 'پسر ارشد کوروش بزرگ',
        keyAchievement: 'گسترش شاهنشاهی هخامنشی به مصر و تثبیت مرزهای غربی.',
        source: 'کتیبهٔ بیستون و اسناد مصری اوجاهوررسنت',
      },
      {
        id: 'ach-darius1',
        rulerSlug: 'darius-i',
        name: 'داریوش بزرگ',
        reignLabel: '۵۲۲–۴۸۶ پ.م.',
        generation: 4,
        x: 475,
        y: 196,
        parentIds: ['ach-teispes'],
        relationNote: 'از شاخهٔ آریارمنه و آرشام (پسر ویشتاسپ)؛ همسر آتوسا دختر کوروش بزرگ',
        keyAchievement: 'تأسیس تخت‌جمشید، ضرب سکهٔ دریک، ساخت راه شاهی، کانال سوئز و نظام ساتراپی و مالیاتی.',
        source: 'کتیبهٔ بیستون و الواح باروی تخت‌جمشید',
      },
      {
        id: 'ach-xerxes1',
        rulerSlug: 'xerxes-i',
        name: 'خشایارشا',
        reignLabel: '۴۸۶–۴۶۵ پ.م.',
        generation: 5,
        x: 420,
        y: 274,
        parentIds: ['ach-darius1', 'ach-cyrus2'],
        relationNote: 'پسر داریوش بزرگ و آتوسا (دختر کوروش بزرگ) — پیونددهندهٔ دو شاخه',
        keyAchievement: 'تکمیل دروازهٔ ملل و تالار آپادانا در تخت‌جمشید و لشکرکشی بزرگ به یونان.',
        source: 'کتیبه‌های تخت‌جمشید (XPa, XPh) و هرودوت',
      },
      {
        id: 'ach-artaxerxes1',
        rulerSlug: 'artaxerxes-i',
        name: 'اردشیر یکم',
        reignLabel: '۴۶۵–۴۲۴ پ.م.',
        generation: 6,
        x: 345,
        y: 356,
        parentIds: ['ach-xerxes1'],
        relationNote: 'پسر خشایارشا (معروف به درازدست)',
        keyAchievement: 'صلح کالیاس با آتن، ثبات چهل‌سالهٔ شاهنشاهی و تکمیل تالار صدستون.',
        source: 'توسیدید و اسناد بابلی خاندان موراشو',
      },
      {
        id: 'ach-artaxerxes2',
        rulerSlug: 'artaxerxes-ii',
        name: 'اردشیر دوم',
        reignLabel: '۴۰۴–۳۵۸ پ.م.',
        generation: 7,
        x: 500,
        y: 356,
        parentIds: ['ach-artaxerxes1'],
        relationNote: 'نوهٔ اردشیر یکم (پسر داریوش دوم)',
        keyAchievement: 'طولانی‌ترین سلطنت هخامنشی (۴۶ سال) و صلح شاهی (آنتالکیداس) با یونانیان.',
        source: 'پلوتارک (زندگی اردشیر) و کتیبه‌های شوش',
      },
      {
        id: 'ach-darius3',
        rulerSlug: 'darius-iii',
        name: 'داریوش سوم',
        reignLabel: '۳۳۶–۳۳۰ پ.م.',
        generation: 8,
        x: 635,
        y: 356,
        parentIds: ['ach-artaxerxes2'],
        relationNote: 'از شاخهٔ فرعی تبار داریوش دوم و اردشیر دوم',
        keyAchievement: 'آخرین شاهنشاه هخامنشی؛ فرمانده ایران در نبردهای ایسوس و گوگمل در برابر اسکندر.',
        source: 'لوح نجومی بابلی و پی‌یر بریان',
      },
    ],
  },
  {
    id: 'sasanians',
    name: 'دودمان ساسانی',
    spanLabel: '۲۲۴ تا ۶۵۱ میلادی',
    accentColor: '#38BDF8',
    summary:
      'چهار سده فرمانروایی خاندان ساسان از اردشیر بابکان و شاپور یکم تا اوج اقتدار خسرو انوشیروان، فرمانروایی پوراندخت و پایان شاهنشاهی با یزدگرد سوم.',
    nodes: [
      {
        id: 'sas-ardashir1',
        rulerSlug: 'ardashir-i',
        name: 'اردشیر بابکان',
        reignLabel: '۲۲۴–۲۴۲ م',
        generation: 1,
        x: 360,
        y: 48,
        parentIds: [],
        relationNote: 'بنیان‌گذار شاهنشاهی ساسانی (پسر بابک از خاندان ساسان)',
        keyAchievement: 'بنیان‌گذاری دولت متمرکز ساسانی، ساخت شهر اردشیرخوره (فیروزآباد) و ساماندهی دیوان و سکه.',
        source: 'کتیبهٔ نقش رستم و کارنامهٔ اردشیر بابکان',
      },
      {
        id: 'sas-shapur1',
        rulerSlug: 'shapur-i',
        name: 'شاپور یکم',
        reignLabel: '۲۴۰–۲۷۰ م',
        generation: 2,
        x: 360,
        y: 122,
        parentIds: ['sas-ardashir1'],
        relationNote: 'پسر اردشیر بابکان',
        keyAchievement: 'پیروزی در نبرد ادسا و اسارت امپراتور والرین، ساخت بیشاپور و بند قیصر شوشتر، کتیبهٔ ŠKZ.',
        source: 'کتیبهٔ کعبهٔ زرتشت (ŠKZ)',
      },
      {
        id: 'sas-narseh',
        rulerSlug: 'narseh',
        name: 'نرسی',
        reignLabel: '۲۹۳–۳۰۲ م',
        generation: 3,
        x: 215,
        y: 196,
        parentIds: ['sas-shapur1'],
        relationNote: 'پسر شاپور یکم و جد شاپور دوم',
        keyAchievement: 'تثبیت شاخهٔ اصلی سلطنت ساسانی؛ کتیبهٔ دوزبانهٔ پایکولی سند مشروعیت اوست.',
        source: 'کتیبهٔ پایکولی (NPi)',
      },
      {
        id: 'sas-shapur2',
        rulerSlug: 'shapur-ii',
        name: 'شاپور دوم',
        reignLabel: '۳۰۹–۳۷۹ م',
        generation: 4,
        x: 195,
        y: 274,
        parentIds: ['sas-narseh'],
        relationNote: 'نوهٔ نرسی (پسر هرمز دوم) — طولانی‌ترین سلطنت تاریخ ایران (۷۰ سال)',
        keyAchievement: 'بازپس‌گیری نصیبین و ارمنستان از روم، شکست امپراتور ژولیان و تدوین اوستا.',
        source: 'آمیانوس مارسلینوس و تورج دریایی',
      },
      {
        id: 'sas-bahram5',
        rulerSlug: 'bahram-v',
        name: 'بهرام گور',
        reignLabel: '۴۲۰–۴۳۸ م',
        generation: 5,
        x: 115,
        y: 356,
        parentIds: ['sas-shapur2'],
        relationNote: 'از تبار شاپور دوم (پسر یزدگرد یکم)',
        keyAchievement: 'شکست هپتالیان در شرق، حمایت از موسیقی و هنر و چهرهٔ محبوب ادب فارسی.',
        source: 'تاریخ طبری و شاهنامهٔ فردوسی',
      },
      {
        id: 'sas-kavad1',
        rulerSlug: 'kavad-i',
        name: 'قباد یکم',
        reignLabel: '۴۸۸–۵۳۱ م',
        generation: 4,
        x: 475,
        y: 196,
        parentIds: ['sas-shapur1'],
        relationNote: 'از تبار ساسانیان (پسر پیروز یکم)؛ پدر خسرو انوشیروان',
        keyAchievement: 'آغاز اصلاحات مالیاتی و ارضی پس از جنبش مزدک و زمینه‌سازی برای عصر طلایی ساسانی.',
        source: 'پروکوپیوس و تاریخ طبری',
      },
      {
        id: 'sas-khosrow1',
        rulerSlug: 'khosrow-i',
        name: 'خسرو انوشیروان',
        reignLabel: '۵۳۱–۵۷۹ م',
        generation: 5,
        x: 475,
        y: 274,
        parentIds: ['sas-kavad1'],
        relationNote: 'پسر قباد یکم',
        keyAchievement: 'اصلاح نظام مالیاتی و ارتش (چهار سپهبد)، شکوفایی دانشگاه گندی‌شاپور و ترجمهٔ کلیله و دمنه.',
        source: 'تاریخ طبری و Encyclopaedia Iranica',
      },
      {
        id: 'sas-khosrow2',
        rulerSlug: 'khosrow-ii',
        name: 'خسرو پرویز',
        reignLabel: '۵۹۰–۶۲۸ م',
        generation: 6,
        x: 345,
        y: 356,
        parentIds: ['sas-khosrow1'],
        relationNote: 'نوهٔ خسرو انوشیروان (پسر هرمز چهارم)',
        keyAchievement: 'بیشترین گسترهٔ مرزی ساسانیان تا مصر و آناتولی و عصر باربد؛ اما جنگ طولانی با بیزانس کشور را فرسود.',
        source: 'تئوفیلاکت سیموکاتا و طبری',
      },
      {
        id: 'sas-boran',
        rulerSlug: 'boran',
        name: 'پوراندخت',
        reignLabel: '۶۳۰–۶۳۲ م',
        generation: 7,
        x: 500,
        y: 356,
        parentIds: ['sas-khosrow2'],
        relationNote: 'دختر خسرو پرویز؛ نخستین شهبانوی فرمانروای ساسانی',
        keyAchievement: 'صلح با بیزانس، بازگرداندن آرامش اداری و ضرب سکه با عنوان «بازگردانندهٔ تبار خدایگان».',
        source: 'سکه‌شناسی ساسانی (تورج دریایی)',
      },
      {
        id: 'sas-yazdegerd3',
        rulerSlug: 'yazdegerd-iii',
        name: 'یزدگرد سوم',
        reignLabel: '۶۳۲–۶۵۱ م',
        generation: 7,
        x: 635,
        y: 356,
        parentIds: ['sas-khosrow2'],
        relationNote: 'نوهٔ خسرو پرویز (پسر شهریار)',
        keyAchievement: 'آخرین شاهنشاه ساسانی؛ مبدأ تقویم یزدگردی که هنوز در سنت زرتشتی به کار می‌رود.',
        source: 'تاریخ طبری و بلاذری',
      },
    ],
  },
  {
    id: 'safavids',
    name: 'دودمان صفوی',
    spanLabel: '۱۵۰۱ تا ۱۷۳۶ میلادی (۸۸۰ تا ۱۱۱۵ خ)',
    accentColor: '#34D399',
    summary:
      'بنیان‌گذاری دولت یکپارچهٔ ایران نوین از شاه اسماعیل یکم و عصر طلایی اصفهان شاه عباس بزرگ تا پایان دوران صفوی.',
    nodes: [
      {
        id: 'saf-ismail1',
        rulerSlug: 'ismail-i',
        name: 'شاه اسماعیل یکم',
        reignLabel: '۱۵۰۱–۱۵۲۴ م',
        generation: 1,
        x: 360,
        y: 52,
        parentIds: [],
        relationNote: 'بنیان‌گذار سلسلهٔ صفوی (از تبار شیخ صفی‌الدین اردبیلی)',
        keyAchievement: 'یکپارچه‌سازی دوبارهٔ ایران پس از سده‌ها تجزیه و تاج‌گذاری در تبریز (۹۰۷ ق).',
        source: 'احسن‌التواریخ و راجر سیوری',
      },
      {
        id: 'saf-tahmasp1',
        rulerSlug: 'tahmasp-i',
        name: 'شاه تهماسب یکم',
        reignLabel: '۱۵۲۴–۱۵۷۶ م',
        generation: 2,
        x: 360,
        y: 128,
        parentIds: ['saf-ismail1'],
        relationNote: 'پسر ارشد شاه اسماعیل یکم (۵۲ سال سلطنت)',
        keyAchievement: 'انتقال پایتخت به قزوین، حفظ ایران در برابر حملات عثمانی و خلق شاهنامهٔ شاه‌تهماسبی.',
        source: 'تذکرهٔ شاه تهماسب و عالم‌آرای عباسی',
      },
      {
        id: 'saf-ismail2',
        rulerSlug: 'ismail-ii',
        name: 'شاه اسماعیل دوم',
        reignLabel: '۱۵۷۶–۱۵۷۷ م',
        generation: 3,
        x: 200,
        y: 204,
        parentIds: ['saf-tahmasp1'],
        relationNote: 'پسر شاه تهماسب یکم',
        keyAchievement: 'دورهٔ کوتاه و پرتنش جانشینی پس از مرگ تهماسب.',
        source: 'عالم‌آرای عباسی',
      },
      {
        id: 'saf-khodabanda',
        rulerSlug: 'mohammad-khodabanda',
        name: 'سلطان محمد خدابنده',
        reignLabel: '۱۵۷۸–۱۵۸۷ م',
        generation: 3,
        x: 430,
        y: 204,
        parentIds: ['saf-tahmasp1'],
        relationNote: 'پسر ارشد شاه تهماسب و پدر شاه عباس بزرگ',
        keyAchievement: 'واگذاری تاج به پسرش عباس میرزا که ایران را از بحران داخلی نجات داد.',
        source: 'عالم‌آرای عباسی',
      },
      {
        id: 'saf-abbas1',
        rulerSlug: 'abbas-i',
        name: 'شاه عباس بزرگ',
        reignLabel: '۱۵۸۷–۱۶۲۹ م',
        generation: 4,
        x: 430,
        y: 280,
        parentIds: ['saf-khodabanda'],
        relationNote: 'پسر سلطان محمد خدابنده',
        keyAchievement: 'پایتختی اصفهان (میدان نقش جهان)، آزادسازی هرمز، شبکهٔ کاروان‌سراها و اصلاح ارتش و تجارت.',
        source: 'عالم‌آرای عباسی و نصرالله فلسفی',
      },
      {
        id: 'saf-safi',
        rulerSlug: 'safi',
        name: 'شاه صفی',
        reignLabel: '۱۶۲۹–۱۶۴۲ م',
        generation: 5,
        x: 215,
        y: 358,
        parentIds: ['saf-abbas1'],
        relationNote: 'نوهٔ شاه عباس بزرگ (پسر صفی‌میرزا)',
        keyAchievement: 'عهدنامهٔ زهاب (قصر شیرین، ۱۶۳۹ م) که مرز غربی ایران را برای سده‌ها تثبیت کرد.',
        source: 'خلاصةالسیر و راجر سیوری',
      },
      {
        id: 'saf-abbas2',
        rulerSlug: 'abbas-ii',
        name: 'شاه عباس دوم',
        reignLabel: '۱۶۴۲–۱۶۶۶ م',
        generation: 6,
        x: 365,
        y: 358,
        parentIds: ['saf-safi'],
        relationNote: 'پسر شاه صفی',
        keyAchievement: 'بازپس‌گیری قندهار، ساخت پل خواجو و کاخ چهل‌ستون و رونق بازرگانی اصفهان.',
        source: 'عباس‌نامهٔ وحید قزوینی',
      },
      {
        id: 'saf-suleiman',
        rulerSlug: 'suleiman-i',
        name: 'شاه سلیمان',
        reignLabel: '۱۶۶۶–۱۶۹۴ م',
        generation: 7,
        x: 510,
        y: 358,
        parentIds: ['saf-abbas2'],
        relationNote: 'پسر شاه عباس دوم',
        keyAchievement: 'دورهٔ آرامش بیرونی اما آغاز ضعف اداری و اقتصادی؛ سفرنامهٔ شاردن از عصر اوست.',
        source: 'سفرنامهٔ ژان شاردن',
      },
      {
        id: 'saf-hosayn',
        rulerSlug: 'soltan-hosayn',
        name: 'شاه سلطان حسین',
        reignLabel: '۱۶۹۴–۱۷۲۲ م',
        generation: 8,
        x: 645,
        y: 358,
        parentIds: ['saf-suleiman'],
        relationNote: 'پسر شاه سلیمان',
        keyAchievement: 'آخرین پادشاه مقتدر اسمی صفوی در اصفهان پیش از محاصره و سقوط شهر به دست محمود افغان.',
        source: 'رودی متی، ایران در بحران',
      },
    ],
  },
  {
    id: 'qajars',
    name: 'دودمان قاجار',
    spanLabel: '۱۷۹۶ تا ۱۹۲۵ میلادی (۱۱۷۵ تا ۱۳۰۴ خ)',
    accentColor: '#F472B6',
    summary:
      'سیر هفت پادشاه قاجار از بنیان‌گذاری پایتختی تهران توسط آقامحمدخان تا عصر امیرکبیر، انقلاب مشروطه و پایان دودمان در مجلس پنجم.',
    nodes: [
      {
        id: 'qaj-agha',
        rulerSlug: 'agha-mohammad',
        name: 'آقامحمدخان',
        reignLabel: '۱۷۹۶–۱۷۹۷ م',
        generation: 1,
        x: 360,
        y: 52,
        parentIds: [],
        relationNote: 'بنیان‌گذار دودمان قاجار (عموی فتحعلی‌شاه)',
        keyAchievement: 'انتخاب تهران به پایتختی و بازگرداندن یکپارچگی سیاسی به ایران پس از آشوب‌های سدهٔ هجدهم.',
        source: 'ناسخ‌التواریخ و Encyclopaedia Iranica',
      },
      {
        id: 'qaj-fathali',
        rulerSlug: 'fath-ali',
        name: 'فتحعلی‌شاه',
        reignLabel: '۱۷۹۷–۱۸۳۴ م',
        generation: 2,
        x: 360,
        y: 128,
        parentIds: ['qaj-agha'],
        relationNote: 'برادرزاده و جانشین آقامحمدخان؛ پدر عباس‌میرزا',
        keyAchievement: 'عصر جنگ‌های ایران و روس (عهدنامه‌های گلستان و ترکمانچای) و اصلاحات عباس‌میرزا در تبریز.',
        source: 'تاریخ منتظم ناصری و هما ناطق',
      },
      {
        id: 'qaj-mohammad',
        rulerSlug: 'mohammad-shah',
        name: 'محمدشاه',
        reignLabel: '۱۸۳۴–۱۸۴۸ م',
        generation: 3,
        x: 360,
        y: 204,
        parentIds: ['qaj-fathali'],
        relationNote: 'نوهٔ فتحعلی‌شاه (پسر عباس‌میرزا)',
        keyAchievement: 'دورهٔ صدارت قائم‌مقام فراهانی و میرزا آقاسی و آغاز انتشار نخستین روزنامهٔ فارسی.',
        source: 'فریدون آدمیت، امیرکبیر و ایران',
      },
      {
        id: 'qaj-naser',
        rulerSlug: 'naser-al-din',
        name: 'ناصرالدین‌شاه',
        reignLabel: '۱۸۴۸–۱۸۹۶ م',
        generation: 4,
        x: 360,
        y: 280,
        parentIds: ['qaj-mohammad'],
        relationNote: 'پسر محمدشاه (۴۸ سال سلطنت)',
        keyAchievement: 'تأسیس دارالفنون، تلگراف و روزنامهٔ وقایع اتفاقیه در صدارت امیرکبیر؛ نیز جنبش تنباکو.',
        source: 'عباس امانت، قبلهٔ عالم',
      },
      {
        id: 'qaj-mozaffar',
        rulerSlug: 'mozaffar-al-din',
        name: 'مظفرالدین‌شاه',
        reignLabel: '۱۸۹۶–۱۹۰۷ م',
        generation: 5,
        x: 185,
        y: 358,
        parentIds: ['qaj-naser'],
        relationNote: 'پسر ناصرالدین‌شاه',
        keyAchievement: 'امضای فرمان مشروطیت (۱۴ مرداد ۱۲۸۵ خ) و گشایش نخستین مجلس شورای ملی ایران.',
        source: 'احمد کسروی، تاریخ مشروطهٔ ایران',
      },
      {
        id: 'qaj-mohammadali',
        rulerSlug: 'mohammad-ali-shah',
        name: 'محمدعلی‌شاه',
        reignLabel: '۱۹۰۷–۱۹۰۹ م',
        generation: 6,
        x: 380,
        y: 358,
        parentIds: ['qaj-mozaffar'],
        relationNote: 'پسر مظفرالدین‌شاه',
        keyAchievement: 'به توپ بستن مجلس و آغاز استبداد صغیر که با مقاومت تبریز و فتح تهران به خلع او انجامید.',
        source: 'احمد کسروی و ادوارد براون',
      },
      {
        id: 'qaj-ahmad',
        rulerSlug: 'ahmad-shah',
        name: 'احمدشاه',
        reignLabel: '۱۹۰۹–۱۹۲۵ م',
        generation: 7,
        x: 565,
        y: 358,
        parentIds: ['qaj-mohammadali'],
        relationNote: 'پسر محمدعلی‌شاه؛ آخرین پادشاه قاجار',
        keyAchievement: 'سلطنت در دوران پرتلاطم جنگ جهانی اول تا تصویب انقراض قاجاریه در ۹ آبان ۱۳۰۴ خ.',
        source: 'مشروح مذاکرات مجلس پنجم',
      },
    ],
  },
] as const

/* ================= Mode B: Intellectual & Poetic Network ================= */

export type ThinkerTrack = 'فلسفه و علم' | 'شعر و ادب'

export interface ThinkerNode {
  id: string
  name: string
  lifespan: string
  track: ThinkerTrack
  city: string
  /** SVG viewBox 0..760 x 0..420 */
  x: number
  y: number
  role: string
  summary: string
  keyWorks: readonly string[]
  libraryPath?: string
  libraryLabel?: string
  source: string
}

export interface ThinkerEdge {
  from: string
  to: string
  kind: 'استاد و شاگرد' | 'تأثیر فکری مستقیم' | 'مناظره و هم‌نشینی'
  note: string
}

export const THINKER_NODES: readonly ThinkerNode[] = [
  // Philosophy & Science chain
  {
    id: 'farabi',
    name: 'ابونصر فارابی',
    lifespan: 'ح. ۸۷۲–۹۵۰ م',
    track: 'فلسفه و علم',
    city: 'فاراب و بغداد',
    x: 90,
    y: 95,
    role: 'معلم ثانی، بنیان‌گذار فلسفهٔ سیاسی و نظریه‌پرداز موسیقی',
    summary:
      'فارابی با «احصاءالعلوم» و «آراء اهل مدینهٔ فاضله» چارچوب فلسفهٔ مشایی در جهان اسلام را پی ریخت؛ ابن‌سینا صراحتاً نوشته که معنای مابعدالطبیعهٔ ارسطو را تنها پس از خواندن رسالهٔ فارابی درک کرد.',
    keyWorks: ['آراء اهل مدینهٔ فاضله', 'الموسیقی الکبیر', 'احصاءالعلوم'],
    source: 'Encyclopaedia Iranica, "Fārābī"',
  },
  {
    id: 'ibn-sina',
    name: 'ابوعلی سینا',
    lifespan: '۹۸۰–۱۰۳۷ م',
    track: 'فلسفه و علم',
    city: 'بخارا، ری، همدان و اصفهان',
    x: 245,
    y: 95,
    role: 'پزشک و فیلسوف؛ نویسندهٔ قانون و شفا',
    summary:
      'پلی میان فارابی و نسل‌های بعدی علم ایران؛ کتاب «قانون در طب» او تا سدهٔ هفدهم در دانشگاه‌های اروپا تدریس می‌شد و مناظرهٔ مکتوب او با بیرونی از اوج‌های نقد علمی قرون میانه است.',
    keyWorks: ['القانون فی الطب', 'کتاب الشفاء', 'دانشنامهٔ علایی (به فارسی)'],
    source: 'Dimitri Gutas, Avicenna and the Aristotelian Tradition',
  },
  {
    id: 'biruni',
    name: 'ابوریحان بیرونی',
    lifespan: '۹۷۳–۱۰۴۸ م',
    track: 'فلسفه و علم',
    city: 'خوارزم و غزنین',
    x: 245,
    y: 205,
    role: 'اخترشناس، ریاضی‌دان، جغرافی‌دان و مردم‌شناس',
    summary:
      'پیشگام روش تجربی و سنجش دقیق در تاریخ علم؛ شعاع زمین را در قلعهٔ نندنه با خطایی کمتر از ۱٪ محاسبه کرد و در ۱۸ پرسش مشهور خود، فیزیک ارسطویی ابن‌سینا را با استدلال تجربی به چالش کشید.',
    keyWorks: ['قانون مسعودی', 'التفهیم (به فارسی)', 'تحقیق ماللهند', 'آثارالباقیه'],
    source: 'S. H. Nasr & M. Mohaghegh, Al-Biruni and Ibn Sina: Al-As’ilah wa’l-Ajwibah',
  },
  {
    id: 'khayyam',
    name: 'حکیم عمر خیام',
    lifespan: '۱۰۴۸–۱۱۳۱ م',
    track: 'فلسفه و علم',
    city: 'نیشابور و اصفهان',
    x: 400,
    y: 95,
    role: 'ریاضی‌دان، منجم (تقویم جلالی) و رباعی‌سرا',
    summary:
      'خود را شاگرد معنوی مکتب ابن‌سینا می‌دانست؛ معادلات درجهٔ سوم را با مقاطع مخروطی حل کرد، اصل پنجم اقلیدس را نقد کرد و سرپرست تدوین دقیق‌ترین تقویم خورشیدی جهان (تقویم جلالی) بود.',
    keyWorks: ['رسالهٔ جبر و مقابله', 'زیج ملکشاهی و تقویم جلالی', 'رباعیات'],
    libraryPath: '/library/khayyam',
    libraryLabel: 'آثار خیام در کتابخانه',
    source: 'Roshdi Rashed, Omar Khayyam the Mathematician',
  },
  {
    id: 'tusi',
    name: 'خواجه نصیرالدین طوسی',
    lifespan: '۱۲۰۱–۱۲۷۴ م',
    track: 'فلسفه و علم',
    city: 'طوس و مراغه',
    x: 545,
    y: 95,
    role: 'بنیان‌گذار رصدخانهٔ مراغه، ریاضی‌دان و فیلسوف',
    summary:
      'با احیای فلسفهٔ ابن‌سینا، پایه‌گذاری مثلثات به‌عنوان شاخه‌ای مستقل و ابداع «جفت طوسی» در رصدخانهٔ مراغه، الگوی ریاضی حرکت سیارات را دگرگون کرد و مکتب علمی مراغه را به نسل‌های بعدی سپرد.',
    keyWorks: ['زیج ایلخانی', 'التذکره فی علم الهیئه', 'اخلاق ناصری'],
    source: 'George Saliba, Islamic Science and the Making of the European Renaissance',
  },
  {
    id: 'shirazi',
    name: 'قطب‌الدین شیرازی',
    lifespan: '۱۲۳۶–۱۳۱۱ م',
    track: 'فلسفه و علم',
    city: 'شیراز، مراغه و تبریز',
    x: 545,
    y: 205,
    role: 'شاگرد برجستهٔ طوسی؛ فیزیک‌دان (نورشناسی) و منجم',
    summary:
      'برجسته‌ترین شاگرد خواجه نصیر در رصدخانهٔ مراغه که به همراه شاگردش کمال‌الدین فارسی نخستین تبیین دقیق علمی رنگین‌کمان را بر پایهٔ شکست و بازتاب نور در قطرات باران ارائه کرد.',
    keyWorks: ['درةالتاج لغرةالدباج (به فارسی)', 'نهایةالادراک در هیئت'],
    source: 'Encyclopaedia Iranica, "Qoṭb-al-Din Širāzi"',
  },
  {
    id: 'kashani',
    name: 'غیاث‌الدین جمشید کاشانی',
    lifespan: 'ح. ۱۳۸۰–۱۴۲۹ م',
    track: 'فلسفه و علم',
    city: 'کاشان و سمرقند',
    x: 685,
    y: 145,
    role: 'ریاضی‌دان، محاسبه‌گر عدد پی تا ۱۶ رقم و مدیر رصدخانهٔ سمرقند',
    summary:
      'ادامه‌دهندهٔ سنت ریاضی مراغه در رصدخانهٔ سمرقند؛ کسرهای اعشاری را نظام‌مند کرد، قانون کسینوس‌ها را بیان داشت و مقدار ۲π را با دقتی محاسبه کرد که تا ۱۸۰ سال در جهان بی‌رقیب ماند.',
    keyWorks: ['مفتاح‌الحساب', 'رسالةالمحیطیه', 'زیج خاقانی'],
    source: 'Encyclopaedia Iranica, "Kāši, Ḡiāṯ-al-Din Jamšid"',
  },

  // Literature & Poetry chain
  {
    id: 'rudaki',
    name: 'رودکی سمرقندی',
    lifespan: 'ح. ۸۵۸–۹۴۱ م',
    track: 'شعر و ادب',
    city: 'پنجکنت و بخارا',
    x: 90,
    y: 315,
    role: 'پدر شعر فارسی دری در دربار سامانیان',
    summary:
      'نخستین استاد بزرگ شعر فارسی پس از اسلام که قالب‌های قصیده، غزل و مثنوی فارسی را استوار کرد و راه را برای حماسهٔ فردوسی گشود.',
    keyWorks: ['قصیدهٔ بوی جوی مولیان', 'منظومهٔ کلیله و دمنه (بخش‌های بازمانده)'],
    source: 'ذبیح‌الله صفا، تاریخ ادبیات در ایران، ج ۱',
  },
  {
    id: 'ferdowsi',
    name: 'حکیم ابوالقاسم فردوسی',
    lifespan: '۹۴۰–۱۰۲۰ م',
    track: 'شعر و ادب',
    city: 'طوس',
    x: 225,
    y: 315,
    role: 'حماسه‌سرای ملی ایران و حافظ زبان فارسی',
    summary:
      'با سی سال کار بر شاهنامه (حدود ۵۰ هزار بیت) و تکیه بر شاهنامهٔ ابومنصوری، حافظهٔ اسطوره‌ای و تاریخی ایران و ستون فقرات زبان فارسی را برای هزار سال جاودانه کرد.',
    keyWorks: ['شاهنامه'],
    libraryPath: '/shahnameh',
    libraryLabel: 'خوانش شاهنامه در سایت',
    source: 'جلال خالقی مطلق، تصحیح شاهنامه',
  },
  {
    id: 'sanai',
    name: 'حکیم سنایی غزنوی',
    lifespan: 'ح. ۱۰۸۰–۱۱۳۱ م',
    track: 'شعر و ادب',
    city: 'غزنین و بلخ',
    x: 350,
    y: 315,
    role: 'بنیان‌گذار مثنوی عرفانی و تعلیمی در شعر فارسی',
    summary:
      'نخستین شاعری که زبان شعر فارسی را از مدح درباری به نقد اخلاقی و سیر عرفانی پیوند زد؛ مولانا دربارهٔ او و عطار گفته است: «عطار روح بود و سنایی دو چشم او».',
    keyWorks: ['حدیقةالحقیقه', 'دیوان قصاید و غزلیات'],
    source: 'محمدرضا شفیعی کدکنی، تازیانه‌های سلوک',
  },
  {
    id: 'attar',
    name: 'عطار نیشابوری',
    lifespan: 'ح. ۱۱۴۵–۱۲۲۱ م',
    track: 'شعر و ادب',
    city: 'نیشابور',
    x: 470,
    y: 315,
    role: 'استاد قصه‌پردازی عرفانی؛ خالق منطق‌الطیر',
    summary:
      'با آفرینش تمثیل «سیمرغ و سی مرغ» و هفت وادی طلب در منطق‌الطیر، اوج روایتگری رمزی فارسی را ساخت و الهام‌بخش مستقیم مولانا جلال‌الدین شد.',
    keyWorks: ['منطق‌الطیر', 'تذکرةالاولیا', 'الهی‌نامه', 'مصیبت‌نامه'],
    libraryPath: '/library/mantiq-al-tayr',
    libraryLabel: 'منطق‌الطیر در کتابخانه',
    source: 'شفیعی کدکنی، مقدمهٔ منطق‌الطیر',
  },
  {
    id: 'rumi',
    name: 'مولانا جلال‌الدین بلخی',
    lifespan: '۱۲۰۷–۱۲۷۳ م',
    track: 'شعر و ادب',
    city: 'بلخ و قونیه',
    x: 595,
    y: 315,
    role: 'خالق مثنوی معنوی و دیوان شمس',
    summary:
      'پس از دیدار سرنوشت‌ساز با شمس تبریزی (۱۲۴۴ م)، سنت سنایی و عطار را به بلندترین قلهٔ شعر شورمند و حکمت انسانی در مثنوی و غزلیات شمس رساند.',
    keyWorks: ['مثنوی معنوی', 'دیوان کبیر (غزلیات شمس)', 'فیه ما فیه'],
    libraryPath: '/library/masnavi',
    libraryLabel: 'مثنوی معنوی در کتابخانه',
    source: 'بدیع‌الزمان فروزانفر، زندگانی مولانا',
  },
  {
    id: 'saadi',
    name: 'سعدی شیرازی',
    lifespan: 'ح. ۱۲۱۰–۱۲۹۲ م',
    track: 'شعر و ادب',
    city: 'شیراز',
    x: 525,
    y: 392,
    role: 'استاد سخن، نثر مسجع گلستان و غزل عاشقانه',
    summary:
      'فصاحت و اعتدال زبان فارسی را در گلستان و بوستان به کمال رساند و الگوی غزل عاشقانهٔ روان را پیش روی حافظ شیرازی گذاشت.',
    keyWorks: ['گلستان', 'بوستان', 'غزلیات سعدی'],
    libraryPath: '/library/saadi',
    libraryLabel: 'آثار سعدی در کتابخانه',
    source: 'غلامحسین یوسفی، مقدمهٔ گلستان و بوستان',
  },
  {
    id: 'hafez',
    name: 'حافظ شیرازی',
    lifespan: 'ح. ۱۳۱۵–۱۳۹۰ م',
    track: 'شعر و ادب',
    city: 'شیراز',
    x: 685,
    y: 392,
    role: 'لسان‌الغیب؛ پیونددهندهٔ غزل عاشقانهٔ سعدی و شور عرفانی مولانا',
    summary:
      'با آمیختن فصاحت و موسیقی کلام سعدی با ایهام، طنز رندانه و ژرفای عرفانی، غزل فارسی را به اوج چندلایگی و ماندگاری رساند.',
    keyWorks: ['دیوان حافظ'],
    libraryPath: '/library/hafez',
    libraryLabel: 'دیوان حافظ در کتابخانه',
    source: 'بهاءالدین خرمشاهی، حافظ‌نامه',
  },
] as const

export const THINKER_EDGES: readonly ThinkerEdge[] = [
  { from: 'farabi', to: 'ibn-sina', kind: 'تأثیر فکری مستقیم', note: 'ابن‌سینا معنای مابعدالطبیعه را از رسالهٔ «اغراض» فارابی آموخت' },
  { from: 'ibn-sina', to: 'biruni', kind: 'مناظره و هم‌نشینی', note: '۱۸ پرسش و پاسخ علمی مشهور دربارهٔ نور، گرما، خلأ و حرکت افلاک' },
  { from: 'ibn-sina', to: 'khayyam', kind: 'تأثیر فکری مستقیم', note: 'خیام خود را شاگرد فکری مکتب ابن‌سینا می‌دانست' },
  { from: 'khayyam', to: 'tusi', kind: 'تأثیر فکری مستقیم', note: 'خواجه نصیر نقدهای خیام بر اصل پنجم اقلیدس و نجوم را ادامه داد' },
  { from: 'tusi', to: 'shirazi', kind: 'استاد و شاگرد', note: 'قطب‌الدین شیرازی برجسته‌ترین شاگرد خواجه نصیر در رصدخانهٔ مراغه بود' },
  { from: 'shirazi', to: 'kashani', kind: 'تأثیر فکری مستقیم', note: 'میراث رصدخانهٔ مراغه و نورشناسی به رصدخانهٔ سمرقند و کاشانی رسید' },
  { from: 'rudaki', to: 'ferdowsi', kind: 'تأثیر فکری مستقیم', note: 'فردوسی در شاهنامه به بزرگی رودکی در نظم کلیله و دمنه اشاره کرده است' },
  { from: 'sanai', to: 'attar', kind: 'تأثیر فکری مستقیم', note: 'عطار قالب مثنوی عرفانی سنایی را به قصه‌پردازی رمزی رساند' },
  { from: 'attar', to: 'rumi', kind: 'تأثیر فکری مستقیم', note: 'مولانا خود را پیرو سنایی و عطار و وارث سنت آنان می‌خواند' },
  { from: 'saadi', to: 'hafez', kind: 'تأثیر فکری مستقیم', note: 'حافظ بسیاری از غزل‌هایش را در استقبال و گفت‌وگو با غزل‌های سعدی سروده است' },
  { from: 'rumi', to: 'hafez', kind: 'تأثیر فکری مستقیم', note: 'شور عرفانی و آزادی معنوی مولانا در غزل رندانهٔ حافظ بازتاب یافت' },
] as const

export interface FamousDebateItem {
  number: string
  topic: string
  biruniQuestion: string
  ibnSinaReply: string
  modernNote: string
}

/** Selected highlights from the documented 18 Questions & Answers (الاسئلة والاجوبة)
 * exchanged between Abu Rayhan al-Biruni and Ibn Sina around 1000 CE. */
export const BIRUNI_IBN_SINA_DEBATE: readonly FamousDebateItem[] = [
  {
    number: 'پرسش ۱',
    topic: 'آیا جهان‌های دیگری جز این جهان ممکن است وجود داشته باشد؟',
    biruniQuestion:
      'بیرونی می‌پرسد چرا ارسطو وجود جهان‌های دیگر را ناممکن می‌داند؛ از راه تجربه نمی‌توانیم احتمال وجود جهان‌های موازی یا دیگر را انکار کنیم.',
    ibnSinaReply:
      'ابن‌سینا با استدلال فلسفی مشایی پاسخ می‌دهد که عناصر طبیعی میل به مرکز واحد دارند و وجود چند مرکز سبب تناقض در حرکت طبیعی اجسام می‌شود.',
    modernNote: 'پرسش تجربه‌گرایانهٔ بیرونی هزار سال پیش، دریچهٔ بحث مدرن دربارهٔ کثرت عوالم را گشود.',
  },
  {
    number: 'پرسش ۶',
    topic: 'آیا نور جسم است یا بی‌جرم و آیا زمان دارد؟',
    biruniQuestion:
      'بیرونی دربارهٔ ماهیت گرما و نور می‌پرسد و از این‌که چرا پرتو خورشید در شیشهٔ آب متمرکز می‌شود و آتش می‌افروزد، توضیح تجربی می‌خواهد.',
    ibnSinaReply:
      'ابن‌سینا میان نور به‌عنوان کیفیت و گرمای ناشی از بازتاب و شکست تمایز می‌گذارد و به محدود بودن سرعت نور اشاره می‌کند.',
    modernNote: 'هر دو دانشمند به دنبال تبیین فیزیکی پدیده‌های نوری بودند، بی‌آنکه به اقتدار صرف متون کهن بسنده کنند.',
  },
  {
    number: 'پرسش ۱۱',
    topic: 'آیا اجسام در حال تغییر تدریجی‌اند یا دگرگونی ناگهانی؟',
    biruniQuestion:
      'بیرونی با مشاهدهٔ انبساط و ترکیدن ظرف آب هنگام یخ‌زدن، فیزیک ارسطویی دربارهٔ انقباض همهٔ اجسام در سرما را به چالش می‌کشد.',
    ibnSinaReply:
      'ابن‌سینا تلاش می‌کند این پدیده را با تغییر حالت هوا و بخار درون آب توجیه کند و به دفاع از چارچوب طبیعیات ارسطویی می‌پردازد.',
    modernNote: 'مشاهدهٔ دقیق بیرونی دربارهٔ انبساط آب هنگام یخ زدن (ناهنجاری چگالی آب) امروزه یک اصل پایهٔ فیزیک است.',
  },
  {
    number: 'پرسش ۱۸',
    topic: 'چرا کوزه‌ها هنگام یخ‌زدن آب در زمستان می‌شکنند؟',
    biruniQuestion:
      'بیرونی بار دیگر بر مشاهدهٔ مستقیم اصرار می‌ورزد: آب هنگام یخ‌زدن حجم بیشتری می‌گیرد و دیوارهٔ کوزه را از درون می‌شکافد.',
    ibnSinaReply:
      'ابن‌سینا با تکیه بر نظریهٔ منع خلأ (Horror vacui) در فیزیک قدیم پاسخ می‌دهد و شکستگی را به مکش درونی نسبت می‌دهد.',
    modernNote: 'این ۱۸ نامهٔ واقعی نشان می‌دهد که در سدهٔ چهارم هجری، گفت‌وگوی آزاد، نقد علمی و احترام به آزمایش در فرهنگ علمی ایران زنده بوده است.',
  },
] as const
