/** Borazjan (برازجان), Dashtestan County, Bushehr province. Every find was read in the source it cites
 * (December 2026); attributed views are named as views. Left out, because no source we could open backs it:
 * a Seleucid «تل خندق» (a tourism site only), the city's year of incorporation (an uncited infobox) and
 * anything for the Safavid, early Islamic and prehistoric layers (the page shows those as silent layers). */
import type { City, CitySource } from './types'

const IRANICA: CitySource = { label: 'دانشنامهٔ ایرانیکا، مدخل «برازجان» (سعیدی سیرجانی، ۱۹۸۹)', url: 'https://www.iranicaonline.org/articles/borazjan-town-sahrestan-fars/' }
const ZEHBARI: CitySource = { label: 'زهره زهبری، «بناهای برازجان: جمع‌بندی کارهای گذشته و تازه»، Arta ۲۰۲۰', url: 'https://www.researchgate.net/publication/343152093_The_Borazjan_Monuments_A_Synthesis_of_Past_and_Recent_Works' }
const MATIN: CitySource = { label: 'عماد متین، «سکونتگاه هخامنشی دشتستان (برازجان)»، ISMEO ۲۰۲۰', url: 'https://www.ismeo.eu/wp-content/uploads/2021/02/6-Matin.pdf' }
const YAGHMAIE: CitySource = { label: 'اسماعیل یغمایی، «سنگ سیاه؛ کاخی که دیگر نیست»، فصلنامهٔ باستان‌شناسی، ۱۳۹۸', url: 'https://athar.richt.ir/article-10-304-en.html' }
const PARSEH: CitySource = { label: 'بررسی ژئوفیزیک باستان‌شناختی محوطهٔ هخامنشی چرخاب، مطالعات باستان‌شناسی پارسه، شمارهٔ ۱۱', url: 'https://doi.org/10.30699/PJAS.4.11.75' }
const IRNA_2018: CitySource = { label: 'ایرنا، گزارش کاوش‌های ۱۳۹۶ (به نقل از پژوهشگاه میراث فرهنگی)، ۴ اردیبهشت ۱۳۹۷', url: 'https://en.irna.ir/news/82896556/Achaemenid-bricks-discovered-in-southern-Iran' }
const UNESCO: CitySource = { label: 'یونسکو، «کاروانسرای ایرانی» (پروندهٔ ۱۶۶۸، ثبت ۲۰۲۳)', url: 'https://whc.unesco.org/en/list/1668/' }
const WIKI_CARAVANSERAI_LIST: CitySource = { label: 'ویکی‌پدیا، فهرست اجزای «کاروانسرای ایرانی» (جزء ۱۶۶۸-۰۵۰)', url: 'https://en.wikipedia.org/w/index.php?title=The_Persian_Caravanserai&oldid=1366157069' }
const WIKIDATA_CARAVANSERAI: CitySource = { label: 'ویکی‌داده، کاروانسرای مشیرالملک (Q5894632): ثبت ملی شمارهٔ ۱۶۳۸', url: 'https://www.wikidata.org/wiki/Q5894632' }
const WIKI_BORAZJAN: CitySource = { label: 'ویکی‌پدیا، «برازجان» (سرشماری ۱۳۹۵ مرکز آمار ایران)', url: 'https://en.wikipedia.org/w/index.php?title=Borazjan&oldid=1382403886' }
const WIKIDATA_BORAZJAN: CitySource = { label: 'ویکی‌داده، برازجان (Q720683)', url: 'https://www.wikidata.org/wiki/Q720683' }
const IHCS_PRISON: CitySource = { label: '«تغییر کاربری کاروانسرای برازجان به زندان»، مطالعات تاریخ فرهنگی، پژوهشگاه علوم انسانی، ۱۴۰۳', url: 'https://historicalstudy.ihcs.ac.ir/article_9545_en.html' }
const WIKI_DELVARI: CitySource = { label: 'ویکی‌پدیا، «رئیس‌علی دلواری»', url: 'https://en.wikipedia.org/w/index.php?title=Rais-Ali_Delvari&oldid=1352587869' }
const MEI_1915: CitySource = { label: 'وبلاگ سردبیر مؤسسهٔ خاورمیانه، «حملهٔ تنگستانی‌ها به بوشهر، ۱۲ ژوئیهٔ ۱۹۱۵»', url: 'https://mideasti.blogspot.com/2015/07/wassmuss-rais-ali-delvari-and.html' }
const WIKI_BUSHEHR_1915: CitySource = { label: 'ویکی‌پدیا، «اشغال بوشهر به دست بریتانیا»', url: 'https://en.wikipedia.org/w/index.php?title=British_occupation_of_Bushehr&oldid=1370606413' }

export const borazjan: City = {
  slug: 'borazjan',
  name: 'برازجان',
  latin: 'Borazjan',
  province: 'bushehr',
  lede: 'مرکز شهرستان دشتستان در استان بوشهر، بر سر راه کهن شیراز به بوشهر؛ شهری که زیر نخلستان‌هایش سه بنای هخامنشی پیدا شده است.',
  facts: [
    { label: 'شهرستان', value: 'دشتستان (مرکز شهرستان)', source: WIKI_BORAZJAN },
    { label: 'جمعیت شهر', value: '۱۱۰٬۵۶۷ نفر در سرشماری ۱۳۹۵', source: WIKI_BORAZJAN },
    { label: 'تا بوشهر', value: '۶۷ کیلومتر از راه قدیم', source: IRANICA },
  ],
  coord: { lat: 29.2694, lon: 51.22, source: WIKI_BORAZJAN },
  skyline: 'palms-caravanserai',
  finds: [
    {
      id: 'county-seat', period: 'today', type: 'event', verified: true,
      title: 'مرکز شهرستان دشتستان',
      when: 'امروز',
      summary: 'برازجان مرکز شهرستان دشتستان و بخش مرکزی آن در استان بوشهر است. در سرشماری ۱۳۹۵ مرکز آمار ایران، جمعیت شهر ۱۱۰٬۵۶۷ نفر شمرده شد. ایرانیکا اهمیت شهر را بیشتر از جایگاهش بر راه شیراز به بوشهر می‌داند.',
      sources: [WIKI_BORAZJAN, IRANICA, WIKIDATA_BORAZJAN],
    },
    {
      id: 'world-heritage', period: 'today', type: 'building', verified: true,
      title: 'کاروانسرای مشیر در فهرست میراث جهانی',
      when: '۱۴۰۲ خورشیدی (۲۰۲۳ م)',
      summary: 'یونسکو در ۲۰۲۳ پنجاه‌وچهار کاروانسرای ایران را با نام «کاروانسرای ایرانی» در فهرست میراث جهانی ثبت کرد. کاروانسرای برازجان یکی از این اجزاست، با شمارهٔ ۱۶۶۸-۰۵۰.',
      sources: [UNESCO, WIKI_CARAVANSERAI_LIST],
    },
    {
      id: 'prison', period: 'pahlavi', type: 'building', verified: true,
      title: 'از کاروانسرا تا «دژ»',
      when: 'دورهٔ پهلوی',
      summary: 'به نوشتهٔ ایرانیکا، در دورهٔ پهلوی کاروانسرا را که مردم «دژ» می‌خوانند به شهربانی سپردند و اتاق‌های گرداگرد حیاط را زندان کردند. به‌ویژه در نیمهٔ دوم پادشاهی محمدرضا شاه، زندانیان سیاسی هم در آن نگه داشته شدند، از جمله مهدی بازرگان و سید محمود طالقانی. پژوهشی تازه نشان می‌دهد که برای این کار، حیاط بزرگ را به چند حیاط کوچک‌تر بخش کردند و درمانگاه و گرمابه و بندهای تازه افزودند.',
      sources: [IRANICA, IHCS_PRISON],
      links: [{ href: '/dynasty/pahlavis', label: 'دودمان پهلوی' }],
    },
    {
      id: 'highway', period: 'pahlavi', type: 'event', verified: true,
      title: 'بزرگراه تازهٔ شیراز–بوشهر',
      when: 'اوایل دههٔ ۱۳۵۰ خورشیدی',
      summary: 'ساختن بزرگراه تازهٔ شیراز به بوشهر، با برش‌ها و تونل‌ها و پل‌های فراوان، و نوسازی بندر بوشهر در اوایل دههٔ ۱۳۵۰ رفت‌وآمد را بسیار افزود و به گفتهٔ ایرانیکا اهمیت برازجان را بیشتر کرد.',
      sources: [IRANICA],
    },
    {
      id: 'caravanserai', period: 'qajar', type: 'building', verified: true,
      title: 'کاروانسرای سنگی مشیرالملک',
      when: '۱۲۸۸ ق (۱۸۷۱–۱۸۷۲ م)',
      summary: 'در میانهٔ شهر کاروانسرایی دژمانند ایستاده است که مشیرالملک شیرازی در ۱۲۸۸ قمری، در پادشاهی ناصرالدین شاه، با هزینه‌ای بیش از چهل هزار تومان ساخت. فرصت‌الدوله شیرازی نوشته است که تماشای آن به گشتن در یک شهر می‌مانست: دو اشکوبه بود و اتاق‌های گرد حیاط همه از سنگ و گچ. این بنا با شمارهٔ ۱۶۳۸ در فهرست آثار ملی ایران ثبت شده است.',
      sources: [IRANICA, WIKIDATA_CARAVANSERAI, IHCS_PRISON],
      links: [{ href: '/king/naser-al-din', label: 'ناصرالدین شاه' }],
    },
    {
      id: 'battle-1857', period: 'qajar', type: 'event', verified: true,
      title: 'نبرد برازجان در جنگ ایران و انگلیس',
      when: '۱۲۷۳ ق (۱۸۵۷ م)',
      summary: 'در جنگ ایران و انگلیس، برازجان میدان نبردی شد میان سپاه بریتانیا و هند که به خاک ایران آمده بود و نیروهای ایلی دشتی و تنگستان. ایرانیکا این رویداد را از چند منبع هم‌روزگار آورده است، از جمله فارسنامهٔ ناصری و روزنامهٔ وقایع اتفاقیه.',
      sources: [IRANICA],
    },
    {
      id: 'wassmuss', period: 'qajar', type: 'person', verified: true,
      title: 'واسموس در برازجان',
      when: 'جنگ جهانی یکم (۱۹۱۴–۱۹۱۸ م)',
      summary: 'در جنگ جهانی یکم، ویلهلم واسموس، کارگزار آلمانی، کارهایش را از برازجان پیش می‌برد. او با ایل‌های جنوب، از جمله با رئیس‌علی دلواری، پیوند نزدیک داشت. پس از آن، نیروهای بریتانیا و هند از بوشهر تا برازجان راه‌آهنی سبک کشیدند که هنگام رفتنشان در ۱۳۳۹ ق (۱۹۲۱ م) برچیده شد.',
      sources: [IRANICA, WIKI_BUSHEHR_1915],
    },
    {
      id: 'delvari', period: 'qajar', type: 'person', verified: true,
      title: 'رئیس‌علی دلواری و دلیران تنگستان',
      when: '۱۲۹۴ خورشیدی (۱۹۱۵ م)',
      summary: 'تنگستان همسایهٔ جنوبی برازجان است. رئیس‌علی دلواری، از دلوار تنگستان، ایستادگی تنگستانی‌ها را در برابر نیروهای بریتانیا رهبری کرد: ۲۱ تیر ۱۲۹۴ (۱۲ ژوئیهٔ ۱۹۱۵) به اقامتگاه بریتانیا در بوشهر حمله بردند و او در شهریور همان سال کشته شد. در فهرست نیروهای این ایستادگی، از جنگجویان دشتستانی نیز نام برده شده است.',
      sources: [WIKI_DELVARI, MEI_1915, WIKI_BUSHEHR_1915],
    },
    {
      id: 'town-founded', period: 'zand', type: 'event', verified: true,
      title: 'پیدایش شهر کنونی',
      when: 'اواخر سدهٔ دوازدهم هجری (سدهٔ هجدهم م)',
      summary: 'به نوشتهٔ ایرانیکا، شهر کنونی برازجان در اواخر سدهٔ دوازدهم هجری پدید آمد. در پایان پادشاهی ناصرالدین شاه ۷۵۰ خانه داشت و مرکز ۱۹ روستای آباد بود.',
      sources: [IRANICA],
    },
    {
      id: 'name-boraza', period: 'sasanian', type: 'person', verified: true,
      title: 'برازه، پدر مهرنرسی؟',
      when: 'سدهٔ پنجم م',
      summary: 'ایرانیکا می‌نویسد نام برازجان شاید از «برازه» آمده باشد، پدر مهرنرسی، وزیر بزرگ بهرام پنجم (بهرام گور)، و به طبری و نولدکه ارجاع می‌دهد. این تنها یک احتمال است، نه یک واقعیت ثابت‌شده.',
      sources: [IRANICA],
      links: [{ href: '/king/bahram-v', label: 'بهرام پنجم' }],
    },
    {
      id: 'sasanian-sherds', period: 'sasanian', type: 'artefact', verified: true,
      title: 'سفال‌های ساسانی در چرخاب',
      when: 'کاوش ۱۳۸۰ خورشیدی به بعد',
      summary: 'به گفتهٔ نصرالله ابراهیمی، سرپرست هیئت کاوش، در کاوش‌های چرخاب جز آجرهایی که بی‌گمان هخامنشی‌اند، تکه‌سفال‌هایی هم پیدا شد که می‌توان آن‌ها را به دوره‌های ساسانی و هخامنشی نسبت داد.',
      sources: [IRNA_2018],
    },
    {
      id: 'charkhab', period: 'achaemenid', type: 'building', verified: true,
      title: 'کاخ چرخاب',
      when: 'کشف ۱۳۵۰ خورشیدی (۱۹۷۱ م)',
      summary: 'یک کیلومتری غرب برازجان، در نخلستان‌ها، کارگرانی که لولهٔ آب برازجان به بوشهر را می‌کشیدند به پایه‌ستون‌های سنگی رسیدند. علی‌اکبر سرفراز همان سال کاوش کرد و تالار اصلی و ایوان شرقی بنایی هخامنشی را از خاک درآورد. بنا را سیلاب دوباره پوشاند. سرفراز در ۱۳۸۰ و چهار فصل دیگر (۲۰۰۴ تا ۲۰۰۷ م) کار را از سر گرفت و نصرالله ابراهیمی در ۲۰۱۸ م کاوید. به گزارش کاوش، بنا مستطیلی است به اندازهٔ ۴۵ در ۳۵ متر.',
      sources: [ZEHBARI, PARSEH, IRNA_2018],
      links: [{ href: '/dynasty/achaemenids', label: 'هخامنشیان' }],
    },
    {
      id: 'sang-e-siah', period: 'achaemenid', type: 'building', verified: true,
      title: 'کاخ سنگ سیاه',
      when: 'کاوش ۱۳۵۶ خورشیدی (۱۹۷۷ م)',
      summary: 'نزدیک ۹ کیلومتری شمال چرخاب، در کنارهٔ رود دالکی. اسماعیل یغمایی آن را در ۱۳۵۶ کاوید: تالاری میانی، چهار ایوان در چهار سو و چهار در که تالار را به ایوان‌ها می‌پیوندد. به گفتهٔ یغمایی، نقشهٔ آن همانند کاخ بار عام کوروش در پاسارگاد است.',
      sources: [YAGHMAIE, IRNA_2018, PARSEH],
      links: [{ href: '/king/cyrus-ii', label: 'کوروش بزرگ' }],
    },
    {
      id: 'bardak-e-siah', period: 'achaemenid', type: 'building', verified: true,
      title: 'کاخ بردک سیاه',
      when: 'کاوش ۱۹۷۸ و ۲۰۰۴–۲۰۰۵ م',
      summary: '«بردک سیاه» یعنی «سنگ سیاه». بنا در میان نخلستان‌های روستای درودگاه است، جایی که رود شاپور به دالکی می‌پیوندد، و حدود ۵ کیلومتر با سنگ سیاه فاصله دارد. مردم محل ستون‌ها را به یغمایی نشان دادند. او در ۱۹۷۸ م (۱۳۵۶–۱۳۵۷ خورشیدی) و باز در ۲۰۰۴–۲۰۰۵ م آن را کاوید.',
      sources: [ZEHBARI, PARSEH, IRNA_2018, MATIN],
    },
    {
      id: 'satellites', period: 'achaemenid', type: 'artefact', verified: true,
      title: 'سنگ سیاه ۲ و ۳: دیوار خشتی و سنگ‌های نیمه‌تراش',
      when: 'بررسی ۱۳۹۶ خورشیدی (۲۰۱۷ م)',
      summary: 'در بررسی ۱۳۹۶، در شعاع کمتر از یک کیلومتری کاخ سنگ سیاه چند محوطهٔ پیرامونی شناسایی شد که سنگ سیاه ۲ و ۳ نام گرفتند. در سنگ سیاه ۲ بخشی از دیوار بنایی خشتی از دورهٔ هخامنشی پیدا شد، همراه با سفال و سنگ‌هایی که برخی کامل تراشیده و برخی نیمه‌کاره‌اند.',
      sources: [IRNA_2018],
    },
    {
      id: 'settlement', period: 'achaemenid', type: 'event', verified: true,
      title: 'یک سکونتگاه هخامنشی، نه فقط سه بنا',
      when: 'پژوهش ۲۰۲۰ م',
      summary: 'عماد متین همهٔ داده‌های باستان‌شناختی و تاریخی دشتستان را کنار هم گذاشت و نوشت که برای نخستین بار می‌توان وجود یک سکونتگاه هخامنشی را در این شهرستان نشان داد، با همان ویژگی‌های نقشه و معماری که سکونتگاه‌های هم‌روزگارش در تخت‌جمشید و پاسارگاد داشتند.',
      sources: [MATIN],
    },
  ],
  posterLines: {
    today: { line: 'مرکز دشتستان؛ کاروانسرایش میراث جهانی است', find: 'world-heritage' },
    pahlavi: { line: 'بزرگراه تازهٔ شیراز–بوشهر، دههٔ ۱۳۵۰', find: 'highway' },
    qajar: { line: 'کاروانسرای سنگی مشیرالملک، ۱۲۸۸ ق', find: 'caravanserai' },
    zand: { line: 'شهر کنونی در سدهٔ دوازدهم هجری پدید آمد', find: 'town-founded' },
    sasanian: { line: 'تکه‌سفال‌های ساسانی در چرخاب', find: 'sasanian-sherds' },
    achaemenid: { line: 'سه کاخ: چرخاب، سنگ سیاه، بردک سیاه', find: 'charkhab' },
  },
  openQuestions: [
    {
      id: 'tamukkan',
      title: 'آیا اینجا «تموکن» بود؟',
      body: 'در گل‌نوشته‌های باروی تخت‌جمشید از جایی به نام تموکن یاد شده است. یغمایی و زهبری بناهای برازجان را بخشی از تموکن می‌دانند و متین می‌نویسد مورخان تموکن را در همین ناحیه می‌گذارند. این دیدگاه پژوهشگران است و ما آن را پرسشی باز نگه می‌داریم.',
      sources: [ZEHBARI, MATIN],
    },
    {
      id: 'charkhab-purpose',
      title: 'چرخاب کاخی ناتمام بود یا خانه‌ای کوچک‌تر؟',
      body: 'سرفراز چرخاب را کاخی ناتمام از روزگار کوروش می‌دانست و به یاری دیوید استروناک تاریخ آن را ۵۲۹ پ.م گذاشت. یغمایی، که در همان کاوش بود، می‌نویسد چرخاب نه کاخی بزرگ است و نه سکونتگاهی گسترده. گاه‌شماری این سه بنا را زهبری در ۲۰۲۰ دوباره بررسی کرده است.',
      sources: [YAGHMAIE, ZEHBARI],
    },
    {
      id: 'sang-e-siah-unexcavated',
      title: 'نه‌دهم سنگ سیاه هنوز زیر خاک است',
      body: 'به نوشتهٔ یغمایی، بیشتر کاخ سنگ سیاه، نزدیک نه‌دهم آن، هنوز کاوش نشده است. بازسازی نقشهٔ کامل آن بر پایهٔ قرینگی بناهای هخامنشی است، نه بر پایهٔ خاک‌برداری.',
      sources: [YAGHMAIE],
    },
    {
      id: 'shahzadeh-ebrahim',
      title: 'شهر کهن کنار امامزاده شاهزاده ابراهیم',
      body: 'ایرانیکا به نقل از فراشبندی (۱۳۳۶) می‌نویسد که نزدیک زیارتگاه شاهزاده ابراهیم، حدود ۱۴ کیلومتری برازجان، بقایای شهری کهن دیده می‌شود. منبع ما دورهٔ آن را نمی‌گوید.',
      sources: [IRANICA],
    },
  ],
}
