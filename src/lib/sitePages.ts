/** One registry for the site's fixed (non-slug) pages: their Persian and English paths,
 * labels for search and menus, and the search keywords. The sitemap, hreflang alternates,
 * the language switch and the search dialog all read from here, so a new page is added once.
 * Kept free of data-module imports: the header bundles it on every page. */

import { localeAlternates } from './locales'
import { DOOR_METAS } from '../data/doors/manifest'
import { PLAY_PAGES } from '../data/play/pages'

export interface SitePage {
  key: string
  fa: { path: string; label: string; sub: string }
  /** the English mirror, when one exists */
  en?: { path: string; label: string; sub: string }
  /** extra search keywords in both languages */
  keywords?: string
  /** listed in the search dialog as a page hit */
  searchable?: boolean
}

export const SITE_PAGES: readonly SitePage[] = [
  // «گنجینه‌ها»: the catalogue doors, from their light manifest
  ...DOOR_METAS.map((m): SitePage => ({ key: m.key, searchable: true, fa: { path: m.path, label: m.label, sub: m.sub }, keywords: m.keywords })),
  ...PLAY_PAGES.map((m): SitePage => ({ key: m.key, searchable: true, fa: { path: m.path, label: m.label, sub: m.sub }, keywords: m.keywords })),
  { key: 'home', fa: { path: '/', label: 'خانه', sub: 'تاریخ ایران' } },
  {
    key: 'explore', searchable: true,
    fa: { path: '/explore', label: 'کاوش', sub: 'همهٔ سایت در یک صفحه: دودمان‌ها، رویدادها، کتابخانه و بخش‌های روزانه' },
    keywords: 'کاوش همه بخش ها فهرست دودمان ها پادشاهان نقشه سایت explore all pages index dynasties',
  },
  {
    key: 'library', searchable: true,
    fa: { path: '/library', label: 'کتابخانهٔ ادبیات', sub: 'گنجینهٔ ادب پارسی، قفسه به قفسه' },
    keywords: 'ادبیات کتابخانه گنجینه ادب پارسی شعر فارسی منطق الطیر منطق‌الطیر عطار سیمرغ هفت وادی شاهنامه حافظ سعدی مولوی نظامی خیام literature library Persian poetry Attar Conference of the Birds',
  },
  {
    key: 'houses', searchable: true,
    fa: { path: '/houses', label: 'هفت خاندان بزرگ ایران', sub: 'سورن، کارن، مهران و دیگران: پشت تاج چه کسانی بودند' },
    keywords: 'هفت خاندان خاندان های بزرگ ایران خاندان‌های پارتی هفت خاندان ممتاز سورن سورنا کارن قارن مهران بهرام چوبین اسپهبدان بسطام بندوی وراز اسپندیاد اسفندیار زیک پهلو اشکانی ساسانی seven great houses of Iran Parthian clans Suren Karen Mihran Ispahbudhan Varaz Spandiyadh Zik',
  },
  {
    key: 'civilizations', searchable: true,
    fa: { path: '/civilizations', label: 'تمدن‌های کهن ایران', sub: 'دانشنامهٔ مصور، از گنج‌دره تا چغازنبیل' },
    keywords: 'تمدن های کهن ایران تمدن‌های باستانی پیش از تاریخ باستان‌شناسی جیرفت کنار صندل شهر سوخته شوش ایلام چغازنبیل زیگورات سیلک گنج دره گنج‌دره ancient civilizations Iran archaeology Jiroft Shahr-e Sukhteh Burnt City Susa Elam Chogha Zanbil Sialk Ganj Dareh',
  },
  {
    key: 'festivals', searchable: true,
    fa: { path: '/festivals', label: 'جشن‌های ایرانی', sub: 'از نوروز و سده تا مهرگان و یلدا' },
    keywords: 'جشن های ایرانی جشن‌های ایرانی جشن های باستانی نوروز سیزده بدر سیزده‌به‌در چهارشنبه سوری چهارشنبه‌سوری یلدا شب چله سده جشن سده مهرگان تیرگان آبانگان آذرگان بهمنگان سپندارمذگان اسفندگان فروردگان گاهنبار آبریزگان کوسه برنشین Iranian festivals Persian festivals Nowruz Yalda Sadeh Mehregan Tirgan Chaharshanbe Suri',
  },
  {
    key: 'shahnameh', searchable: true,
    fa: { path: '/shahnameh', label: 'شاهنامه', sub: 'فردوسی · Shahnameh' },
    en: { path: '/en/shahnameh', label: 'Shahnameh', sub: 'Ferdowsi’s Book of Kings' },
    keywords: 'شاهنامه فردوسی کیومرث هوشنگ تهمورث جمشید ضحاک فریدون کاوه ایرج منوچهر زال سیمرغ رستم سهراب سیاوش کیخسرو بیژن منیژه بهرام گور انوشیروان Ferdowsi Shahnameh',
  },
  {
    key: 'shahnameh-dossier', searchable: true,
    fa: { path: '/shahnameh/character', label: 'پروندهٔ شاهنامه', sub: 'چهره‌ها، شمار بیت‌ها و رشتهٔ تبار' },
    keywords: 'پرونده شاهنامه شخصیت چهره تبار شجره نامه خاندان رستم چند بیت',
  },
  {
    key: 'rah-khun', searchable: true,
    fa: { path: '/shahnameh/rah-khun', label: 'راه خون', sub: 'بازی خویشاوندی شاهنامه؛ هر روز یک معما' },
    keywords: 'راه خون بازی شاهنامه خویشاوندی شجره معما',
  },
  {
    key: 'cylinder', searchable: true,
    fa: { path: '/cylinder', label: 'استوانهٔ کوروش', sub: 'BM 90920 · Cyrus Cylinder' },
    en: { path: '/en/cylinder', label: 'The Cyrus Cylinder', sub: 'BM 90920 · Cyrus Cylinder' },
    keywords: 'استوانه کوروش Cyrus Cylinder BM 90920 منشور کتیبه بابل',
  },
  {
    key: 'archives', searchable: true,
    fa: { path: '/archives', label: 'بایگانی بارو و خزانهٔ تخت‌جمشید', sub: 'Persepolis Fortification · Treasury' },
    en: { path: '/en/archives', label: 'Persepolis Fortification and Treasury archives', sub: 'Persepolis Fortification · Treasury' },
    keywords: 'بایگانی بارو خزانه تخت‌جمشید Persepolis Fortification Treasury Hallock جیره الواح',
  },
  {
    key: 'carrhae', searchable: true,
    fa: { path: '/battle/carrhae', label: 'نبرد حران (۵۳ پ.م.)', sub: 'اشکانیان · ارد دوم · سورنا' },
    en: { path: '/en/battle/carrhae', label: 'The Battle of Carrhae (53 BCE)', sub: 'Arsacids · Orodes II · Surena' },
    keywords: 'نبرد حران کراسوس سورنا سورن ارد اشکانیان پارت Carrhae Crassus Surena Orodes Parthian battle',
  },
  {
    key: 'mordad28', searchable: true,
    fa: { path: '/event/28-mordad', label: '۲۸ مرداد ۱۳۳۲', sub: 'کودتای ۱۹۵۳' },
    en: { path: '/en/event/28-mordad', label: '28 Mordad 1332 / 19 August 1953', sub: 'The 1953 coup' },
    keywords: '28 مرداد کودتا مصدق 1953 coup Mosaddeq Mordad',
  },
  {
    key: 'jashn2500', searchable: true,
    fa: { path: '/event/jashn-2500', label: 'جشن‌های ۲۵۰۰ ساله', sub: 'مهر ۱۳۵۰' },
    en: { path: '/en/event/jashn-2500', label: 'The 2,500-year celebrations', sub: 'October 1971' },
    keywords: 'جشنهای 2500 ساله Persepolis 1971 celebrations jashn',
  },
  {
    key: 'mashruteh', searchable: true,
    fa: { path: '/event/mashruteh', label: 'انقلاب مشروطه', sub: '۱۲۸۴ تا ۱۲۹۰ خورشیدی' },
    en: { path: '/en/event/mashruteh', label: 'The Constitutional Revolution', sub: '1905–1911' },
    keywords: 'انقلاب مشروطه مشروطیت مجلس شورای ملی مظفرالدین شاه محمدعلی شاه ستارخان باقرخان بهبهانی طباطبایی Constitutional Revolution Mashruteh Majles 1906',
  },
  {
    key: 'dey1404', searchable: true,
    fa: { path: '/event/dey-1404', label: 'جاویدنامان ۱۸ و ۱۹ دی ۱۴۰۴', sub: 'یادنامهٔ خیزش دی‌ماه' },
    keywords: 'دی 1404 ۱۸ دی ۱۹ دی جاویدنامان جانباختگان کشتار اعتراضات خیزش آزادی لاله January 2026 protests massacre Iran names victims',
  },
  {
    key: 'property', searchable: true,
    fa: { path: '/property', label: 'حقوق مالکیت در تاریخ ایران', sub: 'لوح‌ها، قراردادها، هزار داوری' },
    en: { path: '/en/property', label: 'Property rights in the history of Iran', sub: 'Tablets, contracts, Mādayān ī hazār dādestān' },
    keywords: 'حقوق مالکیت property rights هزار داوری MHD Persepolis tablets Murashu Egibi',
  },
  {
    key: 'timeline', searchable: true,
    fa: { path: '/timeline', label: 'گاه‌شمار سراسری', sub: 'همهٔ رویدادها از ایلام تا امروز' },
    keywords: 'گاه‌شمار گاهشمار تقویم رویدادها timeline events chronology',
  },
  {
    key: 'kings', searchable: true,
    fa: { path: '/kings', label: 'فرمانروایان در یک نگاه', sub: 'نوار زمانی همهٔ فرمانروایان' },
    keywords: 'فرمانروایان پادشاهان شاهان فهرست rulers kings list',
  },
  {
    key: 'about', searchable: true,
    fa: { path: '/about', label: 'درباره و روش‌شناسی', sub: 'روش کار این سایت' },
    en: { path: '/en/about', label: 'About and methodology', sub: 'How this site works' },
    keywords: 'درباره روش‌شناسی about methodology magi magic مالکیت منابع sources',
  },
  {
    key: 'greeting', searchable: true,
    fa: { path: '/greeting', label: 'کارت تبریک یلدا و نوروز', sub: 'کارت تبریک با بیت حافظ و نام خودت' },
    keywords: 'کارت تبریک کارت پستال تبریک یلدا شب یلدا مبارک شب چله تبریک نوروز عید نوروز مبارک سال نو کارت تبریک با اسم استوری یلدا استوری نوروز شعر حافظ فال greeting card Yalda Nowruz ecard',
  },
  {
    key: 'year', searchable: true,
    fa: { path: '/year', label: 'کارنامهٔ سال', sub: 'یک سال تو با تاریخ ایران' },
    keywords: 'کارنامه سال کارنامهٔ من خلاصه سال مرور سال نوروز چه خواندم آمار من year in review wrapped report',
  },
  {
    key: 'class', searchable: true,
    fa: { path: '/class', label: 'کلاس من', sub: 'درس و آزمون برای کلاس، با جدول نمره' },
    keywords: 'کلاس من معلم دانش‌آموز درس آزمون تکلیف نمره جدول کلاس مدرسه آموزش teacher class students quiz homework gradebook',
  },
  {
    key: 'minute', searchable: true,
    fa: { path: '/minute', label: 'ایران در یک دقیقه', sub: 'استوری هر روز، با خروجی عکس و ویدیو' },
    keywords: 'ایران در یک دقیقه استوری روزانه ویدیو کوتاه ریلز امروز در تاریخ عکس استوری minute daily story video reel',
  },
  {
    key: 'cup', searchable: true,
    fa: { path: '/cup', label: 'جام جمعه', sub: 'مسابقهٔ زنده، هر جمعه ساعت ۲۱' },
    keywords: 'جام جمعه مسابقه زنده هفتگی آزمون تاریخ ایران جمعه شب مدال رقابت همزمان live quiz friday cup',
  },
  {
    key: 'life', searchable: true,
    fa: { path: '/life', label: 'زندگی من کنار تاریخ', sub: 'از سال تولدت تا امروز، سال به سال' },
    keywords: 'زندگی من کنار تاریخ خط زندگی سال تولد سن من رویدادهای عمر من وقتی به دنیا آمدم life line timeline birth year',
  },
  {
    key: 'where', searchable: true,
    fa: { path: '/where', label: 'کجای ایران؟', sub: 'هر روز شکل یک استان؛ پنج حدس' },
    keywords: 'کجای ایران بازی روزانه حدس استان شکل استان نقشه معما وردل جغرافیا daily province guess wordle worldle',
  },
  {
    key: 'duel', searchable: true,
    fa: { path: '/duel', label: 'دوئل دوستان', sub: 'پنج پرسش در شصت ثانیه، با دوستانت' },
    keywords: 'دوئل دوستان مسابقه دو نفره چالش دوستانه پرسش تاریخ ایران شصت ثانیه رقابت duel quiz challenge friends',
  },
  {
    key: 'seen', searchable: true,
    fa: { path: '/seen', label: 'چند درصد ایران را دیده‌ای؟', sub: 'نقشهٔ استان‌هایی که رفته‌ای' },
    keywords: 'چند درصد ایران را دیده ای نقشه سفر استان هایی که رفته ام ایرانگردی نقشه رنگی ایران سفرهای من میراث جهانی یونسکو travel map Iran provinces visited',
  },
  {
    key: 'corners', searchable: true,
    fa: { path: '/corners', label: 'چهار گوشهٔ من', sub: 'زادگاه چهار پدربزرگ و مادربزرگت روی نقشه' },
    keywords: 'چهار گوشه من زادگاه پدربزرگ مادربزرگ ریشه شهر خانواده اجداد نقشه ایران گره قالی رشته های خانواده four corners grandparents hometowns family roots map',
  },
  {
    key: 'daftar-pages', searchable: true,
    fa: { path: '/today/daftar', label: 'دفتر برگ‌های من', sub: 'برگ‌هایی که خوانده‌ای، روز به روز' },
    keywords: 'دفتر برگ خوانده خواندنی‌ها تاریخچه مطالعه my pages read log',
  },
  {
    key: 'following', searchable: true,
    fa: { path: '/following', label: 'دنبال‌شده‌ها', sub: 'سالگردها در تقویم شما' },
    keywords: 'دنبال شده سالگرد تقویم دنبال کردن follow anniversaries',
  },
  {
    key: 'weekly', searchable: true,
    fa: { path: '/weekly', label: 'پروندهٔ هفته', sub: 'هر هفته یک پرونده؛ اعضا یک هفته زودتر' },
    keywords: 'پرونده هفته هفتگی weekly dossier',
  },
  {
    key: 'ask-narrator', searchable: true,
    fa: { path: '/ask', label: 'از راوی بپرس', sub: 'پاسخ پرسشت از متن‌های خود سایت' },
    keywords: 'راوی پرسش بپرس سوال پاسخ ask narrator',
  },
  {
    key: 'notebook', searchable: true,
    fa: { path: '/notebook', label: 'دفتر من', sub: 'جمله‌های خط‌کشیده و مرور' },
    keywords: 'دفتر یادداشت خط کشیده هایلایت مرور notebook highlights',
  },
  {
    key: 'anjoman', searchable: true,
    fa: { path: '/anjoman', label: 'انجمن', sub: 'پست بنویس، پاسخ بده، بپسند' },
    keywords: 'انجمن گفتگو پست جامعه forum community',
  },
  {
    key: 'contribute', searchable: true,
    fa: { path: '/contribute', label: 'پیشنهاد اصلاح', sub: 'خطایی دیدی؟ با منبع بفرست و نشان بگیر' },
    keywords: 'پیشنهاد اصلاح خطا گزارش اشتباه تصحیح contribute correction',
  },
  {
    key: 'name-poem', searchable: true,
    fa: { path: '/name-poem', label: 'شعر پنهان در نام تو', sub: 'برای هر حرف نامت، آغاز غزلی از حافظ' },
    keywords: 'شعر پنهان نام تو شعر نام اکروستیک حافظ غزل حرف اول نام من در شعر حافظ نام شعر نامم حافظ acrostic name poem hafez',
  },
  {
    key: 'abjad', searchable: true,
    fa: { path: '/abjad', label: 'ابجدیار', sub: 'ارزش عددی نام و مصراع در حساب ابجد' },
    keywords: 'ابجد حساب ابجد حساب جمل جمّل ابجدیار ارزش حروف عدد نام مادّه تاریخ ماده تاریخ تاریخ سروده معما حروف ابجد abjad gematria chronogram',
  },
  {
    key: 'between', searchable: true,
    fa: { path: '/between', label: 'میان من و تو', sub: 'وسطِ راهِ دو شهر و نزدیک‌ترین شهر به آن' },
    keywords: 'میان من و تو وسط راه نقطه میانه فاصله دو شهر فاصله هوایی کیلومتر نیمه راه کجا ببینیم قرار وسط بین دو شهر midpoint distance between two cities',
  },
  {
    key: 'weddings', searchable: true,
    fa: { path: '/weddings', label: 'عروسی در هفت اقلیم', sub: 'رسم‌های عروسی ناحیه به ناحیه، هر رسم با منبع' },
    keywords: 'عروسی ازدواج رسم‌های عروسی خواستگاری عقد حنابندان جهیزیه حجله پاگشا پاتختی شیربها بله‌بران رخت‌بران عروس داماد سفرهٔ عقد آینه شمعدان شیراز گیلان کردستان خراسان بلوچستان اصفهان اورازان آیین ازدواج wedding customs marriage',
  },
  {
    key: 'house', searchable: true,
    fa: { path: '/house', label: 'خانه و حریم', sub: 'گذر چهار نفر از خانهٔ اعیانی حیاط‌دار' },
    keywords: 'خانه حریم اندرونی بیرونی دالان حیاط بادگیر خانه سنتی معماری خانه حیاط دار زنان مردان andarun biruni badgir courtyard house',
  },
  {
    key: 'safarnameh-book', searchable: true,
    fa: { path: '/library/safarnameh', label: 'سفرنامهٔ ناصرخسرو', sub: 'کتاب کامل با نقشهٔ راه' },
    keywords: 'سفرنامه ناصرخسرو ناصر خسرو قبادیانی کتاب سفر حج مصر مکه قاهره بلخ نقشه راه کاروان شتر safarnameh nasir khusraw travel book map',
  },
  {
    key: 'family-scroll', searchable: true,
    fa: { path: '/family-scroll', label: 'طومار خاندان', sub: 'شجره‌نامهٔ خانواده‌ات کنار خط تاریخ ایران' },
    keywords: 'طومار خاندان شجره نامه درخت خانوادگی نسب پدربزرگ مادربزرگ نیاکان نسل فرمانروا سال تولد چاپ دانلود family tree genealogy scroll ancestors',
  },
  {
    key: 'qabaleh', searchable: true,
    fa: { path: '/qabaleh', label: 'قباله‌خانه', sub: 'قباله‌های واقعی: فروش، وام، ازدواج، دعوا' },
    keywords: 'قباله خانه سند خصوصی قرارداد ازدواج وام فروش خانه هبه دعوا سوگند الفانتین پاپیروس آرامی هخامنشی مالکیت شاهد کاتب papyrus Elephantine contract marriage loan deed Cowley',
  },
  {
    key: 'rights-ledger', searchable: true,
    fa: { path: '/rights-ledger', label: 'دفتر حق', sub: 'کِی حق مالک و آدمی گشوده‌تر شد، کِی تنگ‌تر؟' },
    keywords: 'دفتر حق حقوق مالکیت ملک مالیات دادرسی آزادی فرد خط زمان گشوده تنگ مصادره قانون اساسی ثبت املاک وقف اقطاع امتیاز ledger property rights timeline liberty',
  },
  {
    key: 'rasti', searchable: true,
    fa: { path: '/rasti', label: 'راستش را بگو', sub: 'این جملهٔ مشهور واقعاً از کیست؟' },
    keywords: 'راستش را بگو جمله مشهور انتساب نادرست جعلی منبع سند کوروش داریوش فردوسی سعدی مولوی حافظ خیام شعر ساختگی fact check misattributed quote verify Cyrus Darius Ferdowsi Saadi Rumi',
  },
  {
    key: 'khat-khan', searchable: true,
    fa: { path: '/khat-khan', label: 'خط‌خوان', sub: 'روزی یک خط از نسخهٔ خطی قدیمی را بخوان' },
    keywords: 'خط خوان خواندن خط قدیمی نستعلیق نسخه خطی دست نوشته حافظ دیوان خطاطی هر روز یک خط manuscript nastaliq read old handwriting Hafez daily',
  },
  {
    key: 'ask-elders', searchable: true,
    fa: { path: '/ask-elders', label: 'از خودش بپرس', sub: 'برگهٔ پرسش برای گفت‌وگو با بزرگان خانواده' },
    keywords: 'از خودش بپرس مصاحبه پدربزرگ مادربزرگ بزرگان خانواده خاطره کتاب زندگی پرسش خاطرات تاریخ شفاهی oral history interview grandparents memoir questions',
  },
  {
    key: 'replay', searchable: true,
    fa: { path: '/replay', label: 'نامه می‌رسد', sub: 'سفرنامه‌ای که به فاصله‌های خودش می‌رسد' },
    keywords: 'نامه می رسد سفرنامه ناصرخسرو بخش به بخش روز به روز تاریخ هجری سریال متن تاریخی serial letters arrive Nasir Khusraw travelogue instalments',
  },
  {
    key: 'birthday', searchable: true,
    fa: { path: '/birthday', label: 'تولد تو در تاریخ ایران', sub: 'در روز تولدت در تاریخ ایران چه گذشته؟' },
    keywords: 'تولد تو در تاریخ ایران زادروز روز تولد تاریخ تولد امروز در تاریخ در چنین روزی ماه تولد معنی ماه تولد جشن روز تولد سال تولد birthday on this day Iranian history birth date',
  },
  {
    key: 'name', searchable: true,
    fa: { path: '/name', label: 'نام تو در تاریخ', sub: 'معنا، ریشه و صورت کهن نام‌های ایرانی، با منبع' },
    keywords: 'نام تو در تاریخ معنی نام معنای اسم ریشه نام نام ایرانی اسم پسر اسم دختر خط میخی پهلوی شاهنامه هم‌نام name meaning Persian names etymology cuneiform Pahlavi',
  },
  {
    key: 'chistan', searchable: true,
    fa: { path: '/chistan', label: 'چیستان تاریخ', sub: 'بازی روزانه: فرمانروای امروز را حدس بزنید' },
    keywords: 'چیستان بازی روزانه معما حدس فرمانروا پادشاه وردل wordle daily game quiz puzzle',
  },
  {
    key: 'birthday-year', searchable: true,
    fa: { path: '/birthday/year', label: 'سال تولدت در تاریخ ایران', sub: 'در سالی که به دنیا آمدی در ایران چه گذشت؟' },
    keywords: 'سال تولد سال تولدم در تاریخ ایران رویدادهای سال birth year what happened the year I was born',
  },
  {
    key: 'birthday-compare', searchable: true,
    fa: { path: '/birthday/compare', label: 'تولدهای ما در تاریخ ایران', sub: 'زادروز خودت و دوستانت را کنار هم بگذار' },
    keywords: 'مقایسه تولد دوستان خانواده زادروز ما تولدهای ما compare birthdays friends family',
  },
  {
    key: 'today', searchable: true,
    fa: { path: '/today', label: 'برگ امروز', sub: 'هر روز یک برگ از تاریخ ایران، با منبع' },
    keywords: 'برگ امروز امروز در تاریخ ایران در چنین روزی زادروز درگذشت رویداد روز تاریخ روز today in history on this day',
  },
  {
    key: 'compass', searchable: true,
    fa: { path: '/compass', label: 'قطب‌نما', sub: 'چهار پرسش، و راهی شخصی میان صفحه‌های سایت' },
    keywords: 'قطب نما قطب‌نما از کجا شروع کنم راهنما پیشنهاد چه بخوانم شروع compass where to start guide recommend',
  },
  {
    key: 'versus', searchable: true,
    fa: { path: '/versus', label: 'رویاروی', sub: 'دو فرمانروا را کنار هم بگذار و بسنج' },
    keywords: 'رویاروی مقایسه فرمانروایان مقایسه شاهان کوروش داریوش مقایسه دو شاه کنار هم versus compare rulers kings',
  },
  {
    key: 'monuments', searchable: true,
    fa: { path: '/monuments', label: 'بناهای سه‌بعدی ایران', sub: 'طاق کسری، تخت‌جمشید، چغازنبیل و پنج اثر دیگر — امروز و بازسازی‌شده' },
    keywords: 'بناهای سه بعدی سه‌بعدی طاق کسری تخت‌جمشید پاسارگاد آرامگاه کوروش چغازنبیل ارگ بم گنبد قابوس نقش جهان برج آزادی بازسازی 3D monuments Iran Taq Kasra Persepolis Pasargadae',
  },
  {
    key: 'heritage', searchable: true,
    fa: { path: '/heritage', label: 'گنج‌نامهٔ میراث', sub: 'سی اثر جهانی ایران، از غارهای کهن تا الموت' },
    keywords: 'میراث جهانی یونسکو تخت‌جمشید پاسارگاد شوش چغازنبیل بیستون نقش جهان گنبد قابوس سلطانیه الموت لوت جنگل هیرکانی قنات باغ ایرانی کاروانسرا UNESCO world heritage Iran',
  },
  {
    key: 'words', searchable: true,
    fa: { path: '/words', label: 'واژه‌نامهٔ تاریخ', sub: 'ساتراپ، اتابک، تیول، وقف و دیگر واژه‌ها، ساده' },
    keywords: 'واژه نامه واژه‌نامه معنی واژه ها ساتراپ اتابک تیول وقف خراج کاروانسرا قنات مشروطه اقطاع ایلخان glossary words meaning satrap atabeg waqf',
  },
  {
    key: 'women', searchable: true,
    fa: { path: '/women', label: 'بانوان ایران‌زمین', sub: 'زنان نام‌دار تاریخ ایران، هر کدام با منبع' },
    keywords: 'بانوان زنان تاریخ ایران پوراندخت آزرمی‌دخت آتوسا گوهرشاد پروین اعتصامی فروغ فرخ‌زاد طاهره قرة‌العین تاج‌السلطنه women queens poets Iranian history',
  },
  {
    key: 'inscriptions', searchable: true,
    fa: { path: '/inscriptions', label: 'سنگ‌نبشته‌ها', sub: 'بیستون، استوانهٔ کوروش، کعبهٔ زردشت و دیگر سندهای نوشته' },
    keywords: 'سنگ نبشته سنگ‌نبشته کتیبه بیستون کعبه زردشت کرتیر شاپور گنج نامه الوند منشور شوش inscription Behistun Ka\'ba-ye Zartosht Kerdir Susa charter',
  },
  {
    key: 'coins', searchable: true,
    fa: { path: '/coins', label: 'موزهٔ تعاملی سکه و مُهر ایران', sub: '۱۲ سکهٔ تاریخی ایران از دریک هخامنشی تا تومان قاجار با نمای دوطرفه و محاسبه‌گر وزن فلز' },
    keywords: 'سکه سکه خانه سکه‌خانه دریک سیگلوس درهم دینار تومان قران ریال پول ایران عباسی ساسانی اشکانی coins daric drachm dinar currency money',
  },
  {
    key: 'roads', searchable: true,
    fa: { path: '/roads', label: 'راه‌ها', sub: 'راه شاهی، راه خراسان و راه ابریشم روی نقشه' },
    keywords: 'راه ها راه شاهی راه ابریشم راه خراسان جاده ساردیس شوش ایستگاه پیک کاروان roads royal road silk road Khorasan road',
  },
  {
    key: 'contemporaries', searchable: true,
    fa: { path: '/contemporaries', label: 'هم‌روزگاران', sub: 'ایران و جهان در یک سال' },
    keywords: 'هم روزگاران هم‌روزگاران ایران و جهان در یک سال همزمان رم چین هند یونان اروپا contemporaries world history same year',
  },
  {
    key: 'everyday', searchable: true,
    fa: { path: '/everyday', label: 'روزگار مردم', sub: 'زندگی روزمرهٔ مردم ایران در هر دوره' },
    keywords: 'روزگار مردم زندگی روزمره مردم عادی خوراک مزد مالیات قانون پول هر دوره everyday life ordinary people daily life wages taxes',
  },
  {
    key: 'calendar', searchable: true,
    fa: { path: '/calendar', label: 'تقویم و ساعت', sub: 'تاریخ امروز، مناسبت‌ها، تبدیل تاریخ و ساعت شهرهای جهان' },
    keywords: 'تقویم تاریخ امروز مناسبت ها مناسبت‌ها تعطیلات رسمی تبدیل تاریخ شمسی میلادی قمری ساعت ساعت جهان تقویم ۱۴۰۵ calendar today date converter Persian calendar Solar Hijri world clock time.ir',
  },
  {
    key: 'quiz', searchable: true,
    fa: { path: '/quiz', label: 'آزمونک روز', sub: 'هر روز یک پرسش از تاریخ ایران' },
    keywords: 'آزمونک آزمون روزانه پرسش سوال تاریخ ایران کوییز quiz daily trivia',
  },
  {
    key: 'passport', searchable: true,
    fa: { path: '/passport', label: 'گذرنامهٔ تاریخ', sub: 'هر دودمانی که بخوانی، یک مُهر؛ و نشان هر دوران' },
    keywords: 'گذرنامه پاسپورت مهر مُهر نشان دستاورد پیشرفت دودمان دوران passport stamps badges progress achievements',
  },
  {
    key: 'medals', searchable: true,
    fa: { path: '/medals', label: 'نشان‌های دودمانی', sub: 'برای هر دودمان یک نشان: مفرغ، سیم و زر' },
    keywords: 'نشان نشان‌ها نشان ها مدال دودمان مفرغ سیم زر افتخار دستاورد پیشرفت medals badges honours dynasty',
  },
  {
    key: 'provinces', searchable: true,
    fa: { path: '/provinces', label: 'ایران من: سی‌ویک استان', sub: 'هر استان یک صفحه: مرکز، جمعیت و تاریخش در پرونده‌های سایت' },
    keywords: 'استان استان‌ها ایران من شهر تهران اصفهان فارس خراسان آذربایجان province provinces',
  },
  {
    key: 'cities', searchable: true,
    fa: { path: '/city', label: 'زادگاه من: کاوش شهرها', sub: 'شهرت را لایه‌به‌لایه بکاو، از امروز تا کهن‌ترین لایه' },
    keywords: 'زادگاه من شهر من شهر کاوش لایه باستان شناسی برازجان دشتستان بوشهر کاخ هخامنشی چرخاب کاروانسرا my city hometown Borazjan',
  },
  {
    key: 'journeys', searchable: true,
    fa: { path: '/journeys', label: 'سفرها', sub: 'از کوروش تا پهلوی، شاهنامه و حافظ، گام به گام' },
    keywords: 'سفر مسیر گام به گام برنامه مطالعه روزانه ۳۰ روز journey reading plan',
  },
  {
    key: 'dilemma', searchable: true,
    fa: { path: '/dilemma', label: 'دوراهی تاریخ', sub: 'جای فرمانروا بنشین و ببین منبع‌ها چه می‌گویند' },
    keywords: 'دوراهی تصمیم انتخاب بازی کراسوس آنتونیوس تاریخ جای فرمانروا dilemma choice decision',
  },
  {
    key: 'atlas', searchable: true,
    fa: { path: '/atlas', label: 'اطلس زمان', sub: 'ایران در هر سال، و شهر تو' },
    keywords: 'نقشه اطلس زمان لغزنده سال دودمان مرز گستره شهر من atlas map timeline',
  },
  {
    key: 'nuqal', searchable: true,
    fa: { path: '/nuqal', label: 'نقال', sub: 'تاریخ ایران برای شنیدن' },
    keywords: 'نقال صدا شنیدن پادکست قصه روایت audio podcast listen',
  },
  {
    key: 'pocket', searchable: true,
    fa: { path: '/pocket', label: 'ایران در جیب', sub: 'نصب روی گوشی و خواندن بی‌اینترنت' },
    keywords: 'نصب برنامه گوشی بی اینترنت آفلاین صفحه اصلی pwa install offline app',
  },
  {
    key: 'start', searchable: true,
    fa: { path: '/start', label: 'از اینجا شروع کنید', sub: 'راهنمای پنج‌دقیقه‌ای سایت برای تازه‌واردها' },
    keywords: 'شروع راهنما تازه وارد معرفی start here guide welcome',
  },
  {
    key: 'whats-new', searchable: true,
    fa: { path: '/whats-new', label: 'تازه‌های تاریخ ایران', sub: 'تایملاین زمانی بخش‌ها و امکانات تازه‌افزوده‌شده به سایت' },
    keywords: 'تازه ها تازه‌های سایت تایملاین جدیدترین امکانات تغییرات whats new changelog timeline',
  },
  {
    key: 'loanwords', searchable: true,
    fa: { path: '/loanwords', label: 'اطلس جهانی واژه‌های فارسی', sub: 'نقشهٔ تعاملی بیش از ۴۰ واژهٔ فارسی در زبان‌های جهان با ریشه و منبع' },
    keywords: 'واژه های فارسی اطلس زبان انگلیسی عربی ترکی روسی هندی پردیس شاه مات بازار کاروان loanwords persian words paradise bazaar checkmate',
  },
  {
    key: 'purchasing-power', searchable: true,
    fa: { path: '/purchasing-power', label: 'ماشین‌حساب قدرت خرید و دستمزد', sub: 'سنجش قیمت کالاها و دستمزد مشاغل در پنج دورهٔ تاریخ ایران' },
    keywords: 'قدرت خرید دستمزد قیمت نان گوشت دریک درهم عباسی تومان هخامنشی ساسانی صفوی قاجار پهلوی purchasing power wages prices',
  },
  {
    key: 'trade-routes', searchable: true,
    fa: { path: '/trade-routes', label: 'شبیه‌ساز سفر در راه شاهی و جادهٔ ابریشم', sub: 'محاسبهٔ فرسنگ و زمان سفر با چاپار یا کاروان، کاروان‌سراها و کالاها' },
    keywords: 'راه شاهی جاده ابریشم چاپار کاروان کاروانسرا شوش سارد نیشابور اصفهان بندرعباس شبیه ساز سفر trade routes royal road silk road',
  },
  {
    key: 'music', searchable: true,
    fa: { path: '/music', label: 'موزهٔ شنیداری موسیقی و سازهای ایران', sub: 'آزمایشگاه صوتی هفت دستگاه با فواصل کُرن، سیر تاریخی و ۹ ساز اصیل' },
    keywords: 'موسیقی ایران هفت دستگاه شور ماهور همایون سه گاه چهارگاه نوا راست پنجگاه ردیف باربد فارابی ارموی مراغی میرزا عبدالله تار سه تار کمانچه سنتور نی تنبک دف چنگ بربط music dastgah',
  },
  {
    key: 'arts', searchable: true,
    fa: { path: '/arts', label: 'رمزگشای فرش، نگارگری و خطاطی ایرانی', sub: 'نقشهٔ تعاملی ترنج و لچک و هشت مکتب قالی، پنج مکتب نگارگری و سیر خط' },
    keywords: 'فرش قالی ایرانی ترنج لچک بته جقه درخت زندگی شکارگاه اسلیمی اصفهان تبریز کاشان یزد کرمان قشقایی نایین ترکمن نگارگری مینیاتور بهزاد رضا عباسی خطاطی نستعلیق میرعماد میخی کوفی arts carpet miniature calligraphy',
  },
  {
    key: 'engineering', searchable: true,
    fa: { path: '/engineering', label: 'کالبدشکافی تعاملی مهندسی بومی ایران', sub: 'برش‌های فنی قنات، بادگیر و یخچال کویری، آسباد نشتیفان، باغ ایرانی و شوشتر' },
    keywords: 'مهندسی بومی قنات کاریز بادگیر یخچال کویری آسیاب بادی نشتیفان آسباد باغ ایرانی چهارباغ سازه های آبی شوشتر بند میزان engineering qanat windcatcher yakhchal windmill shushtar',
  },
  {
    key: 'astronomy', searchable: true,
    fa: { path: '/astronomy', label: 'آزمایشگاه علم و نجوم ایرانی', sub: 'آزمایش شعاع زمین بیرونی، شبیه‌ساز اسطرلاب، تقویم جلالی خیام و رصدخانهٔ مراغه' },
    keywords: 'نجوم علم ایرانی ابوریحان بیرونی شعاع زمین نندنه اسطرلاب تقویم جلالی عمر خیام رصدخانه مراغه سمرقند خواجه نصیرالدین طوسی جفت طوسی عبدالرحمن صوفی آندرومدا قطب الدین شیرازی خوارزمی کاشانی astronomy biruni astrolabe jalali',
  },
  {
    key: 'battles', searchable: true,
    fa: { path: '/battles', label: 'اطلس تاکتیکی نبردهای بزرگ ایران', sub: 'نقشهٔ مرحله‌به‌مرحلهٔ ۹ نبرد از حران و ادسا تا چالدران، دامغان و کرنال' },
    keywords: 'نبردهای ایران اطلس تاکتیکی حران ماراتن گوگمل ادسا قادسیه چالدران مهماندوست دامغان کرنال محاصره تبریز ستارخان نادرشاه سورنا شاپور battles atlas',
  },
  {
    key: 'letters', searchable: true,
    fa: { path: '/letters', label: 'نامه‌ها و فرمان‌هایی که ایران را عوض کردند', sub: 'آرشیو مستند ۸ نامه، فرمان و تلگراف از داریوش بزرگ تا امیرکبیر و ستارخان' },
    keywords: 'نامه ها فرمان ها اسناد تاریخی داریوش گاداتاس کرتیر سیاست نامه نظام الملک شاه عباس عباس میرزا ژوبر امیرکبیر ستارخان مصدق لاهه historical letters decrees',
  },
  {
    key: 'lineage', searchable: true,
    fa: { path: '/lineage', label: 'شجره‌نامهٔ دودمان‌ها و شبکهٔ استاد و شاگرد', sub: 'شجره‌نامهٔ هخامنشی، ساسانی، صفوی و قاجار + گراف اندیشه و ۱۸ پرسش بیرونی و ابن‌سینا' },
    keywords: 'شجره نامه دودمان ها هخامنشی ساسانی صفوی قاجار شبکه استاد شاگرد فارابی ابن سینا بیرونی ۱۸ پرسش خیام طوسی قطب الدین شیرازی کاشانی رودکی فردوسی سنایی عطار مولانا سعدی حافظ lineage family tree',
  },
  {
    key: 'scripts', searchable: true,
    fa: { path: '/scripts', label: 'کتیبه‌نگار و آزمایشگاه خط ایرانی', sub: 'نگارش زندهٔ نام تو به خط میخی هخامنشی، پهلوی ساسانی، اوستایی، کوفی و نستعلیق با خروجی تصویر' },
    keywords: 'کتیبه نگار خط ایرانی میخی هخامنشی پهلوی ساسانی اوستایی دین دبیره کوفی نستعلیق لوح گلی کتیبه scripts cuneiform pahlavi avestan kufic',
  },
  {
    key: 'decisions', searchable: true,
    fa: { path: '/decisions', label: 'جای شاه و وزیر: شبیه‌ساز تصمیم‌گیری', sub: '۶ دوراهی واقعی تاریخ از داریوش و انوشیروان تا نظام‌الملک، شاه عباس، امیرکبیر و مشروطه' },
    keywords: 'جای شاه و وزیر شبیه ساز تصمیم گیری دوراهی تاریخی داریوش انوشیروان نظام الملک شاه عباس امیرکبیر مشروطه کشورداری decisions simulator',
  },
  {
    key: 'sync', searchable: true,
    fa: { path: '/sync', label: 'تاریخ ایران کنار تاریخ جهان', sub: 'هم‌زمانی ۲۶۰۰ سالهٔ ایران با اروپا، چین، هند، آمریکا و آفریقا در ۲۴ ایستگاه تاریخی' },
    keywords: 'تاریخ ایران کنار تاریخ جهان هم زمان ساز هم عصران کوروش ابن سینا حافظ شاه عباس اروپا چین هند sync world history timeline',
  },
  {
    key: 'cuisine', searchable: true,
    fa: { path: '/cuisine', label: 'سفره و آشپزخانهٔ تاریخ ایران', sub: '۱۲ خوراک تاریخی از خسرو و ریدگ ساسانی تا رساله‌های صفوی و قاجار با نقشهٔ ادویه‌ها و دستور پخت' },
    keywords: 'سفره آشپزخانه تاریخ ایران خوراک غذا آشپزی خسرو و ریدگ سکباج فسنجان قورمه سبزی مرصع پلو زعفران پسته انار گلاب cuisine food persian recipes',
  },
  {
    key: 'ancient-games', searchable: true,
    fa: { path: '/ancient-games', label: 'بازی‌های کهن ایران در مرورگر', sub: 'بازی ۵۸ خانهٔ شهر سوخته، ۴ معمای شترنج ساسانی و رمزنگاری نجومی نرد بزرگمهر در مرورگر' },
    keywords: 'بازی های کهن ایران شهر سوخته ۵۸ خانه جیرفت شترنج ساسانی شطرنج شاه مات نرد بزرگمهر تاس انوشیروان ancient games shatranj nard 58 holes',
  },
  {
    key: 'geometry', searchable: true,
    fa: { path: '/geometry', label: 'کارگاه گره‌چینی و کاشی‌کاری ایرانی', sub: 'طراحی تعاملی شمسهٔ ۶ تا ۱۲ پر و گرهٔ شبه‌بلوری اصفهان با دانلود SVG و PNG' },
    keywords: 'کارگاه گره چینی کاشی کاری ایرانی شمسه هندسه معماری ابوالوفا بوزجانی درب امام اصفهان فیروزه لاجورد geometry girih shamseh tile',
  },
  {
    key: 'chapar', searchable: true,
    fa: { path: '/chapar', label: 'چاپارخانه: شبیه‌ساز سفر در تاریخ', sub: 'مقایسهٔ زندهٔ پیک چاپار هخامنشی، کاروان ابریشم، کاروان صفوی، کالسکهٔ قاجاری و امروز در ۶ شاهراه' },
    keywords: 'چاپارخانه شبیه ساز سفر پست هخامنشی راه شاهی شوش سارد جاده ابریشم کاروانسرا کالسکه قاجاری chapar royal road silk road caravan',
  },
  {
    key: 'luminaries', searchable: true,
    fa: { path: '/luminaries', label: 'مشاهیر و دانشمندان ایران', sub: '۴۰ دانشمند، شاعر، فیلسوف، مورخ و هنرمند تاریخ‌ساز با صفحهٔ اختصاصی، فیلتر شهر و خط زمانی هم‌عصران' },
    keywords: 'مشاهیر دانشمندان ایران خوارزمی بیرونی ابن سینا زکریای رازی خیام طوسی کاشانی مریم میرزاخانی فارابی سهروردی ملاصدرا فردوسی حافظ سعدی مولوی نظامی عطار رودکی بیهقی طبری امیرکبیر بهزاد شیخ بهایی کمال الملک صبا luminaries scientists',
  },
]

export function sitePage(key: string): SitePage {
  const p = SITE_PAGES.find((x) => x.key === key)
  if (!p) throw new Error(`unknown site page: ${key}`)
  return p
}

/** hreflang alternates for a fixed page with an English mirror. English is omitted when that locale is off. */
export function pageAlternates(key: string) {
  const p = sitePage(key)
  if (!p.en) throw new Error(`site page has no English mirror: ${key}`)
  return localeAlternates(p.fa.path, p.en.path)
}

/** [fa, en] path pairs for every fixed page with a mirror. */
export const PAGE_PAIRS: readonly [string, string][] = SITE_PAGES.flatMap((p) => (p.en ? [[p.fa.path, p.en.path] as [string, string]] : []))

/** Every fixed, indexable path in both languages, for the sitemap. */
export const STATIC_PATHS: readonly string[] = SITE_PAGES.flatMap((p) => (p.en ? [p.fa.path, p.en.path] : [p.fa.path]))
