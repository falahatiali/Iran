/* «کاوش»: every door of the site, grouped, in one list. The header keeps five destinations; whatever used to sit in
 * its dropdowns (and on the old home page) is reachable from here. A test checks that every page the old menu and
 * the footer linked to is still listed. */
import { DOOR_METAS } from '../../data/doors/manifest'
import { PLAY_PAGES } from '../../data/play/pages'
export interface ExploreLink { href: string; label: string; hint?: string }
export interface ExploreGroup { id: string; title: string; blurb: string; links: readonly ExploreLink[] }

export const EXPLORE_GROUPS: readonly ExploreGroup[] = [
  {
    id: 'daily', title: 'هر روز', blurb: 'آنچه هر روز تازه می‌شود.',
    links: [
      { href: '/today', label: 'امروز در تاریخ ایران', hint: 'رویدادهای همین روز سال، با منبع' },
      { href: '/chistan', label: 'چیستان تاریخ', hint: 'هر روز یک معما: «من کیستم؟»' },
      { href: '/quiz', label: 'آزمونک روز', hint: 'یک پرسش کوتاه هر روز' },
      { href: '/festivals', label: 'جشن‌های ایرانی', hint: 'از نوروز تا سده' },
      { href: '/greeting', label: 'کارت تبریک یلدا و نوروز', hint: 'با بیت حافظ و نام خودت' },
      { href: '/calendar', label: 'تقویم و ساعت', hint: 'تاریخ امروز، مناسبت‌ها و تبدیل تاریخ' },
      { href: '/today/daftar', label: 'دفتر برگ‌های من', hint: 'برگ‌هایی که خوانده‌ای، روز به روز' },
      { href: '/whats-new', label: 'تازه‌های سایت', hint: 'تایملاین بخش‌های تازه‌افزوده‌شده' },
    ],
  },
  {
    id: 'me', title: 'سفر من', blurb: 'آنچه فقط مال توست و در همین مرورگر می‌ماند.',
    links: [
      { href: '/passport', label: 'گذرنامهٔ تاریخ', hint: 'مُهر هر دودمانی که می‌خوانی' },
      { href: '/birthday', label: 'تولد تو در تاریخ', hint: 'روز تولدت در تاریخ ایران' },
      { href: '/birthday/year', label: 'سال تولدت در تاریخ ایران', hint: 'در سالی که به دنیا آمدی چه گذشت؟' },
      { href: '/birthday/compare', label: 'تولدت را با دیگران بسنج' },
      { href: '/medals', label: 'نشان‌های دودمانی', hint: 'برای هر دودمان یک نشان: مفرغ، سیم و زر' },
      { href: '/name', label: 'نام تو در تاریخ', hint: 'معنا، ریشه و صورت کهن نامت، با منبع' },
      { href: '/city', label: 'زادگاه من', hint: 'شهرت را لایه‌به‌لایه بکاو' },
      { href: '/following', label: 'دنبال‌شده‌ها', hint: 'سالگردها در تقویم شما' },
      { href: '/journeys', label: 'سفرها', hint: 'مسیرهای خواندن' },
      { href: '/weekly', label: 'پروندهٔ هفته', hint: 'هر هفته یک پرونده؛ اعضا یک هفته زودتر' },
      { href: '/ask', label: 'از راوی بپرس', hint: 'پاسخ پرسشت از متن‌های خود سایت' },
      { href: '/notebook', label: 'دفتر من', hint: 'جمله‌های خط‌کشیده و مرور' },
      { href: '/dilemma', label: 'دوراهی تاریخ', hint: 'جای فرمانروا بنشین' },
      { href: '/atlas', label: 'اطلس زمان', hint: 'ایران در هر سال، و شهر تو' },
      { href: '/nuqal', label: 'نقال', hint: 'تاریخ ایران برای شنیدن' },
      { href: '/pocket', label: 'ایران در جیب', hint: 'نصب روی گوشی و خواندن بی‌اینترنت' },
      { href: '/compass', label: 'قطب‌نما', hint: 'چهار پرسش، و راهی شخصی برای خواندن' },
      { href: '/start', label: 'از اینجا شروع کنید', hint: 'راه ورود به سایت' },
    ],
  },
  {
    id: 'talk', title: 'گفت‌وگو', blurb: 'جایی برای نوشتن و پاسخ دادن، میان خوانندگان.',
    links: [
      { href: '/anjoman', label: 'انجمن', hint: 'پست بنویس، پاسخ بده، بپسند' },
    ],
  },
  {
    id: 'history', title: 'تاریخ', blurb: 'دودمان‌ها، فرمانروایان و گاه‌شمار.',
    links: [
      { href: '/timeline', label: 'گاه‌شمار سراسری' },
      { href: '/everyday', label: 'روزگار مردم', hint: 'زندگی روزمرهٔ مردم در هر دوره' },
      { href: '/contemporaries', label: 'هم‌روزگاران', hint: 'ایران و جهان در یک سال' },
      { href: '/sync', label: 'ایران کنار جهان', hint: 'هم‌زمانی ۲۶۰۰ سالهٔ ایران با اروپا، چین و هند' },
      { href: '/kings', label: 'فرمانروایان در یک نگاه' },
      { href: '/luminaries', label: 'مشاهیر و دانشمندان ایران', hint: '۴۰ چهرهٔ تاریخ‌ساز علم، ادب و هنر با فیلتر شهر و هم‌عصران' },
      { href: '/lineage', label: 'شجره‌نامه و شبکهٔ استاد و شاگرد', hint: 'شجره‌نامهٔ دودمان‌ها و زنجیرهٔ دانشمندان و شاعران' },
      { href: '/king/cyrus-ii', label: 'کوروش بزرگ' },
      { href: '/king/darius-i', label: 'داریوش بزرگ' },
      { href: '/civilizations', label: 'تمدن‌های کهن', hint: 'از گنج‌دره تا چغازنبیل' },
      { href: '/houses', label: 'هفت خاندان بزرگ', hint: 'سورن، کارن، مهران و دیگران' },
      { href: '/versus', label: 'رویاروی', hint: 'دو فرمانروا را کنار هم بسنج' },
      { href: '/property', label: 'حقوق مالکیت' },
      { href: '/coins', label: 'موزهٔ سکه و مُهر', hint: '۱۲ سکهٔ تاریخی با نمای دوطرفه و محاسبه‌گر عیار' },
      { href: '/purchasing-power', label: 'قدرت خرید و دستمزد', hint: 'با دریک و درهم و تومان چه می‌شد خرید؟' },
      { href: '/era/ancient', label: 'ایران باستان', hint: 'دودمان‌های این دوران' },
      { href: '/era/classical', label: 'دوران کلاسیک', hint: 'دودمان‌های این دوران' },
      { href: '/era/medieval', label: 'سده‌های میانه', hint: 'دودمان‌های این دوران' },
      { href: '/era/early-modern', label: 'آغاز دوران نو', hint: 'دودمان‌های این دوران' },
      { href: '/era/modern', label: 'دوران معاصر', hint: 'دودمان‌های این دوران' },
    ],
  },
  {
    id: 'events', title: 'رویدادها', blurb: 'پرونده‌های بلند دربارهٔ چند رویداد کلیدی.',
    links: [
      { href: '/event/dey-1404', label: 'جاویدنامان ۱۸ و ۱۹ دی' },
      { href: '/event/mashruteh', label: 'انقلاب مشروطه' },
      { href: '/event/28-mordad', label: '۲۸ مرداد ۱۳۳۲' },
      { href: '/event/jashn-2500', label: 'جشن‌های ۲۵۰۰ ساله' },
      { href: '/battle/carrhae', label: 'نبرد حران' },
      { href: '/battles', label: 'اطلس تاکتیکی نبردهای ایران', hint: 'نقشهٔ مرحله‌به‌مرحلهٔ ۹ نبرد بزرگ از حران تا کرنال' },
      { href: '/decisions', label: 'جای شاه و وزیر', hint: 'شبیه‌ساز ۶ دوراهی واقعی تاریخ ایران' },
    ],
  },
  {
    id: 'library', title: 'ادبیات و اسناد', blurb: 'متن‌ها و سندها، با معنی و منبع.',
    links: [
      { href: '/library', label: 'کتابخانهٔ ادبیات', hint: 'حافظ، سعدی، خیام، عطار' },
      { href: '/rights-ledger', label: 'دفتر حق', hint: 'کِی حق مالک و آدمی گشوده‌تر شد، کِی تنگ‌تر؟' },
      { href: '/qabaleh', label: 'قباله‌خانه', hint: 'قباله‌های واقعی: فروش، وام، ازدواج، دعوا' },
      { href: '/words', label: 'واژه‌نامهٔ تاریخ', hint: 'ساتراپ، اتابک، تیول، وقف و دیگر واژه‌ها' },
      { href: '/loanwords', label: 'اطلس واژه‌های فارسی', hint: 'از پردیس تا شاه‌مات در زبان‌های جهان' },
      { href: '/music', label: 'موزهٔ شنیداری موسیقی ایران', hint: 'هفت دستگاه با صدای کُرن و ۹ ساز اصیل' },
      { href: '/arts', label: 'رمزگشای فرش، نگارگری و خط', hint: 'خواندن نقشهٔ قالی، مکاتب نگارگری و نستعلیق' },
      { href: '/geometry', label: 'کارگاه گره‌چینی', hint: 'طراحی شمسهٔ ۶ تا ۱۲ پر با خروجی SVG و PNG' },
      { href: '/cuisine', label: 'سفره و آشپزخانهٔ تاریخ ایران', hint: '۱۲ خوراک از ساسانی تا قاجار با نقشهٔ ادویه‌ها و دستور پخت' },
      { href: '/women', label: 'بانوان ایران‌زمین', hint: 'زنان نام‌دار تاریخ ایران، با منبع' },
      { href: '/shahnameh', label: 'شاهنامه' },
      { href: '/cylinder', label: 'استوانهٔ کوروش' },
      { href: '/archives', label: 'بایگانی تخت‌جمشید' },
      { href: '/inscriptions', label: 'سنگ‌نبشته‌ها', hint: 'بیستون، کعبهٔ زردشت و دیگر سندهای نوشته' },
      { href: '/letters', label: 'نامه‌ها و فرمان‌های تاریخ‌ساز', hint: 'از فرمان داریوش و سیاست‌نامه تا امیرکبیر و ستارخان' },
      { href: '/scripts', label: 'کتیبه‌نگار خط ایرانی', hint: 'میخی، پهلوی، اوستایی، کوفی و نستعلیق' },
    ],
  },
  {
    id: 'places', title: 'جاها', blurb: 'تاریخ از دریچهٔ شهر و استان.',
    links: [
      { href: '/monuments', label: 'بناهای سه‌بعدی ایران', hint: 'هشت بنای ماندگار در حالت امروز و بازسازی‌شده' },
      { href: '/heritage', label: 'گنج‌نامهٔ میراث', hint: 'سی اثر جهانی ایران' },
      { href: '/roads', label: 'راه‌ها', hint: 'راه شاهی، راه خراسان و راه ابریشم' },
      { href: '/trade-routes', label: 'شبیه‌ساز راه شاهی و ابریشم', hint: 'سفر با چاپار یا کاروان، ایستگاه به ایستگاه' },
      { href: '/chapar', label: 'چاپارخانه', hint: 'مقایسهٔ سرعت پیک، کاروان و کالسکه در ۶ مسیر' },
      { href: '/engineering', label: 'مهندسی بومی ایران', hint: 'برش تعاملی قنات، بادگیر، یخچال، آسباد و شوشتر' },
      { href: '/astronomy', label: 'آزمایشگاه علم و نجوم ایرانی', hint: 'شعاع زمین بیرونی، اسطرلاب و تقویم جلالی خیام' },
      { href: '/provinces', label: 'ایران من', hint: '۳۱ استان' },
      { href: '/place/bisotun', label: 'بیستون' },
    ],
  },
  {
    id: 'treasures', title: 'گنجینه‌ها', blurb: 'فهرست‌های منبع‌دار: هر ردیف صفحهٔ خودش را دارد.',
    links: DOOR_METAS.map((m) => ({ href: m.path, label: m.label, hint: m.sub })),
  },
  {
    id: 'play', title: 'بازی و ابزار', blurb: 'بازی، آزمون و راهنما، همه از داده‌های خود سایت.',
    links: [
      { href: '/seen', label: 'چند درصد ایران را دیده‌ای؟', hint: 'نقشهٔ استان‌هایی که رفته‌ای' },
      { href: '/corners', label: 'چهار گوشهٔ من', hint: 'زادگاه چهار پدربزرگ و مادربزرگت روی نقشه' },
      { href: '/rasti', label: 'راستش را بگو', hint: 'این جملهٔ مشهور واقعاً از کیست؟' },
      { href: '/khat-khan', label: 'خط‌خوان', hint: 'روزی یک خط از نسخهٔ خطی قدیمی را بخوان' },
      { href: '/family-scroll', label: 'طومار خاندان', hint: 'شجره‌نامهٔ خانواده‌ات کنار خط تاریخ ایران' },
      { href: '/ask-elders', label: 'از خودش بپرس', hint: 'برگهٔ پرسش برای گفت‌وگو با بزرگان خانواده' },
      { href: '/replay', label: 'نامه می‌رسد', hint: 'سفرنامه‌ای که به فاصله‌های خودش می‌رسد' },
      { href: '/year', label: 'کارنامهٔ سال', hint: 'یک سال تو با تاریخ ایران' },
      { href: '/class', label: 'کلاس من', hint: 'درس و آزمون برای کلاس، با جدول نمره' },
      { href: '/minute', label: 'ایران در یک دقیقه', hint: 'استوری هر روز، با عکس و ویدیو' },
      { href: '/cup', label: 'جام جمعه', hint: 'مسابقهٔ زنده، هر جمعه ساعت ۲۱' },
      { href: '/life', label: 'زندگی من کنار تاریخ', hint: 'از سال تولدت تا امروز، سال به سال' },
      { href: '/where', label: 'کجای ایران؟', hint: 'هر روز شکل یک استان؛ پنج حدس' },
      { href: '/duel', label: 'دوئل دوستان', hint: 'پنج پرسش در شصت ثانیه، با دوستانت' },
      { href: '/ancient-games', label: 'بازی‌های کهن ایران', hint: '۵۸ خانهٔ شهر سوخته، شترنج ساسانی و نرد بزرگمهر' },
      ...PLAY_PAGES.map((m) => ({ href: m.path, label: m.label, hint: m.sub })),
    ],
  },
  {
    id: 'about', title: 'دربارهٔ سایت', blurb: 'روش کار، منابع و حریم خصوصی.',
    links: [
      { href: '/about', label: 'روش‌شناسی و منابع' },
      { href: '/about#privacy', label: 'حریم خصوصی' },
      { href: '/contribute', label: 'پیشنهاد اصلاح', hint: 'خطایی دیدی؟ با منبع بفرست و نشان بگیر' },
    ],
  },
]

export const exploreHrefs = (): string[] => EXPLORE_GROUPS.flatMap((g) => g.links.map((l) => l.href))
