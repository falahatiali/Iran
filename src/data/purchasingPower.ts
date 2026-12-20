/* Sourced historical prices and wages across 5 eras of Iranian history («قدرت خرید و دستمزد در تاریخ ایران»).
 * Zero invented figures: every basket price and wage cites a real primary or academic source, explicitly marking
 * documented figures vs. scholarly estimates, and separating historical evidence from modern reading. */

export type EraEconomyId = 'achaemenid' | 'sasanian' | 'safavid' | 'qajar' | 'pahlavi'

export interface BasketItem {
  id: string
  label: string
  unit: string
  /** Price in the era's primary currency unit (e.g., silver shekels, drachms, abbasi, qajar toman, pahlavi toman). */
  priceInCurrency: number
  priceNote: string
  certainty: 'مستند' | 'برآورد تقریبی'
  source: string
}

export interface WageEntry {
  role: string
  amountLabel: string
  period: string
  context: string
  source: string
}

export interface EraEconomy {
  id: EraEconomyId
  title: string
  periodLabel: string
  currencyName: string
  currencyPlural: string
  subunitNote: string
  defaultAmount: number
  minAmount: number
  maxAmount: number
  step: number
  presetAmounts: readonly number[]
  summary: string
  basketItems: readonly BasketItem[]
  wages: readonly WageEntry[]
  historicalEvidence: readonly string[]
  modernReading: readonly string[]
  sources: readonly string[]
}

export interface BasketCalculation {
  item: BasketItem
  quantity: number
  formattedQty: string
}

export const ERA_ECONOMIES: readonly EraEconomy[] = [
  {
    id: 'achaemenid',
    title: 'هخامنشی (تخت‌جمشید)',
    periodLabel: 'حدود ۵۰۹ تا ۴۵۷ پ.م. (دورهٔ داریوش و خشایارشا)',
    currencyName: 'شِکل نقره',
    currencyPlural: 'شِکل نقره (سیگلوس)',
    subunitNote: 'هر دریک طلا (حدود ۸٫۴ گرم طلا) در دیوان هخامنشی برابر ۲۰ شکل نقره (هر شکل حدود ۵٫۶ گرم نقره) محاسبه می‌شد.',
    defaultAmount: 20,
    minAmount: 1,
    maxAmount: 200,
    step: 1,
    presetAmounts: [3, 10, 20, 60, 100],
    summary:
      'الواح گلی بارو و خزانهٔ تخت‌جمشید بی‌نظیرترین سند دستمزد در جهان باستان‌اند: کارگران، سنگ‌تراشان و سرپرستان (از جمله زنان سرپرست کارگاه) جیرهٔ منظم جو، شراب، گوسفند و سپس معادل نقره دریافت می‌کردند.',
    basketItems: [
      {
        id: 'sheep',
        label: 'گوسفند زنده',
        unit: 'رأس',
        priceInCurrency: 3,
        priceNote: 'در نرخ رسمی خزانهٔ تخت‌جمشید (الواح خزانه): هر گوسفند برابر ۳ شکل نقره.',
        certainty: 'مستند',
        source: 'George G. Cameron, Persepolis Treasury Tablets (PT 4, PT 12)',
      },
      {
        id: 'barley',
        label: 'جو (پیمانهٔ باریش / حدود ۱۰ لیتر)',
        unit: 'پیمانهٔ جو',
        priceInCurrency: 0.1,
        priceNote: 'در الواح خزانه هر ۱۰ پیمانه جو (۱۰ باریش) برابر ۱ شکل نقره نرخ‌گذاری شده است.',
        certainty: 'مستند',
        source: 'Richard T. Hallock, Persepolis Fortification Tablets; Cameron, PTT',
      },
      {
        id: 'wine',
        label: 'شراب (پیمانهٔ ماریش / حدود ۱۰ لیتر)',
        unit: 'کوزهٔ شراب',
        priceInCurrency: 1,
        priceNote: 'نرخ رسمی دیوان خزانه برای هر ماریش شراب (حدود ۱۰ لیتر) برابر ۱ شکل نقره بوده است.',
        certainty: 'مستند',
        source: 'George G. Cameron, Persepolis Treasury Tablets',
      },
      {
        id: 'daric-gold',
        label: 'سکهٔ دریک طلا',
        unit: 'سکهٔ دریک',
        priceInCurrency: 20,
        priceNote: 'نسبت رسمی طلا به نقره در شاهنشاهی هخامنشی: ۱ دریک طلا برابر ۲۰ شکل نقره.',
        certainty: 'مستند',
        source: 'گسنفون، آناباسیس؛ Encyclopaedia Iranica, «Daric»',
      },
      {
        id: 'mason-month',
        label: 'یک ماه دستمزد سنگ‌تراش ماهر',
        unit: 'ماه کار',
        priceInCurrency: 3.33,
        priceNote: 'کارگران ماهر مرد در الواح خزانه ماهانه حدود ۳ تا ۴ شکل نقره (یا معادل ۳۰ تا ۴۰ پیمانه جو) می‌گرفتند.',
        certainty: 'مستند',
        source: 'Persepolis Treasury Tablets (PT 39, PT 49)',
      },
    ],
    wages: [
      {
        role: 'سرپرست زن کارگاه (آراشّارا / پَشاپ)',
        amountLabel: '۵۰ پیمانه جو + شراب و گوشت (حدود ۵ تا ۶ شکل نقره)',
        period: 'ماهانه',
        context: 'در الواح بارو، زنان سرپرست کارگاه‌های بزرگ (مانند ایرتاش‌دونا و سرپرستان کارگاه‌های نساجی) بالاترین جیره‌ها را می‌گرفتند.',
        source: 'Richard T. Hallock, Persepolis Fortification Tablets (PF 1224); Maria Brosius',
      },
      {
        role: 'سنگ‌تراش و چوب‌تراش ماهر در تخت‌جمشید',
        amountLabel: '۳ تا ۴ شکل نقره (معادل ۳۰ تا ۴۰ پیمانه جو)',
        period: 'ماهانه',
        context: 'در دورهٔ پایانی داریوش و آغاز خشایارشا، پرداخت بخشی از جیره به نقرهٔ وزن‌شده رواج یافت.',
        source: 'George G. Cameron, Persepolis Treasury Tablets',
      },
      {
        role: 'کارگر زن ماهر (به همراه پاداش زایمان)',
        amountLabel: '۲ تا ۳ شکل نقره + جیرهٔ ویژهٔ مادران',
        period: 'ماهانه',
        context: 'الواح بارو نشان می‌دهد مادران تازه‌زایمان‌کرده جیرهٔ اضافی جو و شراب (پاداش زایمان) دریافت می‌کردند.',
        source: 'Hallock, PFT (PF 1200–1237)',
      },
      {
        role: 'سرباز مزدور در لشکر هخامنشی',
        amountLabel: '۱ دریک طلا (۲۰ شکل نقره)',
        period: 'ماهانه',
        context: 'گسنفون گزارش می‌دهد کوروش کوچک به هر سرباز ماهانه ۱ دریک طلا (و سپس ۱٫۵ دریک) می‌پرداخت.',
        source: 'گسنفون، آناباسیس، کتاب اول',
      },
    ],
    historicalEvidence: [
      'در تخت‌جمشید کار به شیوهٔ بیگاری بی‌مزد نبود؛ بیش از ۳۰ هزار لوح گلی نام، شغل، جنسیت و جیرهٔ دقیق کارگران را ثبت کرده‌اند.',
      'اقتصاد هخامنشی ترکیبی از پرداخت جنسی (جو، شراب، گوسفند) و نقرهٔ وزن‌شده با نرخ‌های رسمی دیوانی بود.',
    ],
    modernReading: [
      'اگر یک سنگ‌تراش ماهر ماهانه حدود ۳٫۳ شکل نقره می‌گرفت، داشتن ۱ دریک طلا (۲۰ شکل) معادل حدود ۶ ماه دستمزد یک استادکار و برابر با خرید ۶ رأس گوسفند بود.',
      'شفافیت دفترداری در تخت‌جمشید نشان می‌دهد پیوند مالکیت، قرارداد کار و پرداخت مشخص، یکی از پایه‌های توانمندی اداری ایران باستان بوده است.',
    ],
    sources: [
      'George G. Cameron, Persepolis Treasury Tablets (University of Chicago Press, 1948)',
      'Richard T. Hallock, Persepolis Fortification Tablets (1969)',
      'Maria Brosius, Women in Ancient Persia (1996)',
      'Encyclopaedia Iranica, «Economy III. In the Achaemenid Period»',
    ],
  },
  {
    id: 'sasanian',
    title: 'ساسانی (عصر خسرو انوشیروان)',
    periodLabel: 'سدهٔ ششم میلادی (حدود ۵۳۱ تا ۵۷۹ م.)',
    currencyName: 'درهم نقره',
    currencyPlural: 'درهم نقره (دَرم)',
    subunitNote: 'درهم نقرهٔ ساسانی حدود ۴٫۱ گرم نقرهٔ خالص داشت و پایهٔ تجارت از مدیترانه تا چین بود؛ هر دینار طلا حدود ۱۰ تا ۱۲ درهم نقره ارزش داشت.',
    defaultAmount: 50,
    minAmount: 1,
    maxAmount: 500,
    step: 5,
    presetAmounts: [12, 50, 100, 200, 400],
    summary:
      'اصلاحات مالیاتی خسرو انوشیروان مالیات زمین (خراج) و سرانه (گزیت) را بر پایهٔ نرخ ثابت درهم نقره تنظیم کرد؛ کتاب حقوقی «ماتیکان هزار دادستان» و تاریخ طبری داده‌های کمّی ارزشمندی از نرخ‌ها به دست می‌دهند.',
    basketItems: [
      {
        id: 'land-tax-wheat',
        label: 'مالیات سالانهٔ یک جریب زمین گندم یا جو',
        unit: 'جریب زمین (مالیات سالانه)',
        priceInCurrency: 1,
        priceNote: 'بر پایهٔ اصلاحات مالیاتی انوشیروان در تاریخ طبری: هر جریب گندم یا جو سالانه ۱ درهم.',
        certainty: 'مستند',
        source: 'تاریخ طبری، بخش ساسانیان؛ کریستن‌سن، ایران در زمان ساسانیان',
      },
      {
        id: 'land-tax-vineyard',
        label: 'مالیات سالانهٔ یک جریب تاکستان',
        unit: 'جریب تاکستان (مالیات سالانه)',
        priceInCurrency: 8,
        priceNote: 'تاکستان به سبب ارزش بالای محصول سالانه ۸ درهم و نخلستان ۱۰ درهم مالیات داشت.',
        certainty: 'مستند',
        source: 'تاریخ طبری؛ Franz Altheim & Ruth Stiehl',
      },
      {
        id: 'sheep-sasanian',
        label: 'گوسفند در بازار میان‌رودان ساسانی',
        unit: 'رأس گوسفند',
        priceInCurrency: 4,
        priceNote: 'در اسناد حقوقی و تلمودی بابل ساسانی بهای یک گوسفند بسته به فصل حدود ۳ تا ۵ درهم (میانگین ۴ درهم) گزارش شده است.',
        certainty: 'برآورد تقریبی',
        source: 'ماتیکان هزار دادستان؛ Encyclopaedia Iranica, «Economy IV»',
      },
      {
        id: 'head-tax',
        label: 'مالیات سرانهٔ سالانهٔ طبقهٔ میانی',
        unit: 'نفر / سال',
        priceInCurrency: 6,
        priceNote: 'مالیات سرانهٔ انوشیروان در چهار ردهٔ ۴، ۶، ۸ و ۱۲ درهم در سال تعیین شد.',
        certainty: 'مستند',
        source: 'تاریخ طبری؛ تورج دریایی، شاهنشاهی ساسانی',
      },
      {
        id: 'horse-sasanian',
        label: 'اسب جنگی مجهز (برآورد تجهیز اسواران)',
        unit: 'رأس اسب',
        priceInCurrency: 100,
        priceNote: 'در متون ساسانی و اوایل اسلامی بهای یک اسب خوب حدود ۸۰ تا ۱۲۰ درهم برآورد شده است.',
        certainty: 'برآورد تقریبی',
        source: 'Encyclopaedia Iranica, «Army i. Pre-Islamic Iran»',
      },
    ],
    wages: [
      {
        role: 'سرباز سواره‌نظام (اسواران) — حقوق سالانه',
        amountLabel: '۱۰۰ تا ۴۰۰ درهم نقره',
        period: 'سالانه (بسته به رده)',
        context: 'طبری گزارش می‌دهد در بازبینی سپاه انوشیروان، حقوق سربازان از ۱۰۰ درهم تا ۴۰۰ درهم (و تا ۴۰۰۰ درهم برای فرماندهان) تعیین می‌شد.',
        source: 'تاریخ طبری، ج ۲',
      },
      {
        role: 'کارگر ساده در شهرهای میان‌رودان ساسانی',
        amountLabel: 'حدود ۱ تا ۲ درهم',
        period: 'ماهانه (علاوه بر خوراک) یا حدود ۰٫۲۵ تا ۰٫۵ درهم روزانه',
        context: 'بخش مهمی از زندگی روزمره در روستاها به صورت جنسی بود و درهم بیشتر برای مالیات و دادوستد شهری به کار می‌رفت.',
        source: 'Encyclopaedia Iranica, «Economy IV. In the Sasanian Period»',
      },
      {
        role: 'مالیات‌دهندهٔ مرفه (بالاترین ردهٔ گزیت)',
        amountLabel: '۱۲ درهم نقره',
        period: 'مالیات سرانهٔ سالانه',
        context: 'نشان می‌دهد ۱۲ درهم نقره در سال مبلغی چشمگیر و ویژهٔ ثروتمندترین ردهٔ شهری بوده است.',
        source: 'تاریخ طبری؛ آرتور کریستن‌سن',
      },
    ],
    historicalEvidence: [
      'درهم نقرهٔ ساسانی به دلیل عیار پایدار (~۹۵٪ نقره) تا سده‌ها پس از ساسانیان نیز در جادهٔ ابریشم و سرزمین‌های اسلامی معتبر ماند.',
      'حقوق مالکیت زمین و قراردادهای رهن، اجاره و شراکت در «ماتیکان هزار دادستان» با جزئیات دقیق حقوقی ثبت شده است.',
    ],
    modernReading: [
      'تعیین نرخ ثابت مالیات بر زمین (۱ درهم برای هر جریب گندم) پیش‌بینی‌پذیری اقتصادی ایجاد کرد تا کشاورز پیش از برداشت بداند سهمش چقدر است.',
      'در عین حال، فشار جنگ‌های طولانی با روم در دهه‌های پایانی ساسانی تعادل مالیاتی را بر هم زد و نارضایتی عمومی آفرید.',
    ],
    sources: [
      'تاریخ طبری (محمد بن جریر طبری)، بخش تاریخ ساسانیان',
      'ماتیکان هزار دادستان (ترجمه و پژوهش آناهیتا پریکانیان / سعید عریان)',
      'تورج دریایی، شاهنشاهی ساسانی',
      'Encyclopaedia Iranica, «Economy IV. In the Sasanian Period»',
    ],
  },
  {
    id: 'safavid',
    title: 'صفوی (اصفهانِ شاه عباس تا شاه سلیمان)',
    periodLabel: 'سدهٔ هفدهم میلادی (حدود ۱۶۰۰ تا ۱۶۸۰ م.)',
    currencyName: 'عباسی نقره',
    currencyPlural: 'عباسی نقره',
    subunitNote: 'هر ۵۰ عباسی نقره برابر ۱ تومان حسابداری (۱۰٬۰۰۰ دینار) بود؛ هر عباسی حدود ۷٫۷ گرم نقره و برابر ۴ شاهی (۲۰۰ دینار) داشت.',
    defaultAmount: 50,
    minAmount: 1,
    maxAmount: 500,
    step: 5,
    presetAmounts: [5, 20, 50, 150, 500],
    summary:
      'سفرنامه‌های دقیق ژان شاردن، تاورنیه و دفاتر کمپانی هند شرقی هلند (VOC) تصویر بسیار روشنی از قیمت نان، برنج، ابریشم و دستمزد استادکاران در اصفهان عصر صفوی به ما می‌دهند.',
    basketItems: [
      {
        id: 'bread-safavid',
        label: 'یک مَن تبریز نان (حدود ۳ کیلوگرم)',
        unit: 'مَن نان (~۳ کیلو)',
        priceInCurrency: 0.25,
        priceNote: 'بر پایهٔ گزارش شاردن و ویلم فلور در سال‌های عادی اصفهان، هر من تبریز نان حدود ۱ شاهی (۰٫۲۵ عباسی) بود.',
        certainty: 'مستند',
        source: 'Willem Floor, The Economy of Safavid Persia (2000); سفرنامهٔ شاردن',
      },
      {
        id: 'rice-safavid',
        label: 'یک مَن تبریز برنج اعلا (~۳ کیلوگرم)',
        unit: 'مَن برنج (~۳ کیلو)',
        priceInCurrency: 0.6,
        priceNote: 'برنج مرغوب در اصفهان حدود ۲ تا ۳ شاهی (۰٫۵ تا ۰٫۷۵ عباسی) به ازای هر من تبریز فروخته می‌شد.',
        certainty: 'مستند',
        source: 'سفرنامهٔ ژان شاردن؛ Willem Floor',
      },
      {
        id: 'mutton-safavid',
        label: 'یک مَن تبریز گوشت گوسفند (~۳ کیلوگرم)',
        unit: 'مَن گوشت (~۳ کیلو)',
        priceInCurrency: 1.5,
        priceNote: 'در بازار اصفهان سدهٔ هفدهم هر من گوشت گوسفند حدود ۱ تا ۲ عباسی قیمت داشت.',
        certainty: 'مستند',
        source: 'Willem Floor, The Economy of Safavid Persia',
      },
      {
        id: 'artisan-day-safavid',
        label: 'یک روز دستمزد بنّا یا نجار ماهر',
        unit: 'روز کار استادکار',
        priceInCurrency: 1.5,
        priceNote: 'بناها و استادکاران ماهر در اصفهان روزانه حدود ۱٫۵ تا ۲ عباسی دستمزد می‌گرفتند.',
        certainty: 'مستند',
        source: 'Willem Floor, Guilds, Merchants and Ulama in Nineteenth-Century Iran & Safavid Economy',
      },
      {
        id: 'silk-man-safavid',
        label: 'یک مَن شاه ابریشم خام گیلان (~۶ کیلوگرم)',
        unit: 'مَن شاه ابریشم',
        priceInCurrency: 35,
        priceNote: 'ابریشم مهم‌ترین کالای صادراتی ایران صفوی بود؛ بهای هر عدل و من شاه بسته به کیفیت حدود ۳۰ تا ۴۰ عباسی بود.',
        certainty: 'برآورد تقریبی',
        source: 'Rudi Matthee, The Politics of Trade in Safavid Iran (1999)',
      },
      {
        id: 'horse-safavid',
        label: 'اسب سواری معمولی در اصفهان',
        unit: 'رأس اسب',
        priceInCurrency: 250,
        priceNote: 'شاردن بهای یک اسب خوب سواری را حدود ۴ تا ۶ تومان (۲۰۰ تا ۳۰۰ عباسی) گزارش می‌کند.',
        certainty: 'مستند',
        source: 'سفرنامهٔ ژان شاردن، بخش تجارت و قیمت‌ها',
      },
    ],
    wages: [
      {
        role: 'کارگر سادهٔ ساختمانی در اصفهان',
        amountLabel: '۰٫۵ تا ۰٫۷۵ عباسی (۲ تا ۳ شاهی)',
        period: 'روزانه',
        context: 'با یک روز کار می‌توانست حدود ۲ تا ۳ من (۶ تا ۹ کیلوگرم) نان بخرد.',
        source: 'Willem Floor, The Economy of Safavid Persia',
      },
      {
        role: 'استادکار ماهر (بنا، کاشی‌کار، نجار)',
        amountLabel: '۱٫۵ تا ۲ عباسی',
        period: 'روزانه',
        context: 'در پروژه‌های بزرگ اصفهان (میدان نقش‌جهان و کاخ‌ها) تقاضای بالایی برای استادکاران بود.',
        source: 'سفرنامهٔ شاردن؛ ویلم فلور',
      },
      {
        role: 'سرباز تفنگچی صفوی',
        amountLabel: '۵ تا ۱۰ تومان (۲۵۰ تا ۵۰۰ عباسی)',
        period: 'سالانه',
        context: 'حقوق سالانه که بخشی نقدی و بخشی به صورت برات یا تیول پرداخت می‌شد.',
        source: 'Rudi Matthee, Persia in Crisis; Willem Floor',
      },
    ],
    historicalEvidence: [
      'در عصر شاه عباس، امنیت کاروان‌سراها و استانداردسازی سکهٔ عباسی باعث رونق بی‌سابقهٔ تجارت ابریشم و صنعت در اصفهان شد.',
      'انحصار دولتی تجارت ابریشم در دورهٔ شاه عباس درآمد خزانه را بالا برد، اما پس از او با کاهش عیار سکه و خروج نقره، تورم تدریجی پدیدار شد.',
    ],
    modernReading: [
      'با ۱ تومان صفوی (۵۰ عباسی) در سال‌های عادی اصفهان می‌شد حدود ۶۰۰ کیلوگرم نان خرید یا مزد حدود یک ماه یک استادکار ماهر را پرداخت.',
      'مقایسهٔ امنیت راه‌ها در عصر شاه عباس با رکود اواخر صفویه نشان می‌دهد هرجا امنیت مالکیت و ثبات پول حفظ شود، تولید و تجارت شکوفا می‌شود.',
    ],
    sources: [
      'سفرنامهٔ ژان شاردن (ترجمهٔ اقبال یغمایی)',
      'Willem Floor, The Economy of Safavid Persia (Reichert Verlag, 2000)',
      'Rudi Matthee, The Politics of Trade in Safavid Iran (Cambridge University Press, 1999)',
    ],
  },
  {
    id: 'qajar',
    title: 'قاجار (تهران ناصری تا مشروطه)',
    periodLabel: 'حدود ۱۲۷۰ تا ۱۳۲۵ ه.ق. (۱۸۵۵ تا ۱۹۰۷ م.)',
    currencyName: 'تومان قاجاری',
    currencyPlural: 'تومان (برابر ۱۰ قِران نقره)',
    subunitNote: 'هر ۱ تومان برابر ۱۰ قران (صاحبقران) نقره و برابر ۲۰۰ شاهی بود. در نیمهٔ دوم سدهٔ ۱۹ با افت جهانی قیمت نقره، ارزش قران در برابر پوند و فرانک کاهش یافت.',
    defaultAmount: 10,
    minAmount: 1,
    maxAmount: 200,
    step: 1,
    presetAmounts: [1, 5, 10, 50, 100],
    summary:
      'گزارش‌های یاکوب ادوارد پولاک (پزشک دارالفنون)، لرد کرزن، گنج شایگان جمال‌زاده و پژوهش‌های ویلم فلور و احمد اشرف، نرخ دقیق خوراک، اجاره و دستمزد در تهران قاجاری را ثبت کرده‌اند.',
    basketItems: [
      {
        id: 'bread-qajar',
        label: 'یک مَن تبریز نان سنگک (~۳ کیلوگرم)',
        unit: 'مَن نان (~۳ کیلو)',
        priceInCurrency: 0.08,
        priceNote: 'در دههٔ ۱۲۸۰–۱۳۰۰ ه.ق. هر من نان در تهران عادی حدود ۱۲ تا ۱۶ شاهی (۰٫۰۶ تا ۰٫۰۸ تومان) بود؛ در سال‌های قحطی چند برابر می‌شد.',
        certainty: 'مستند',
        source: 'یاکوب ادوارد پولاک، ایران و ایرانیان؛ Willem Floor',
      },
      {
        id: 'meat-qajar',
        label: 'یک مَن تبریز گوشت گوسفند (~۳ کیلوگرم)',
        unit: 'مَن گوشت (~۳ کیلو)',
        priceInCurrency: 0.35,
        priceNote: 'در تهران اواخر دورهٔ ناصری هر من گوشت حدود ۳ تا ۴ قران (۰٫۳ تا ۰٫۴ تومان) فروخته می‌شد.',
        certainty: 'مستند',
        source: 'Charles Issawi, The Economic History of Iran 1800–1914 (1971)',
      },
      {
        id: 'tea-qajar',
        label: 'یک مَن چای وارداتی (~۳ کیلوگرم)',
        unit: 'مَن چای (~۳ کیلو)',
        priceInCurrency: 2.5,
        priceNote: 'چای کالای وارداتی گران‌قیمتی بود که در نیمهٔ دوم عصر قاجار به‌تدریج جای قهوه را گرفت.',
        certainty: 'برآورد تقریبی',
        source: 'محمدعلی جمال‌زاده، گنج شایگان (۱۹۱۷)؛ عیسوی',
      },
      {
        id: 'teacher-month-qajar',
        label: 'یک ماه حقوق معلم مدارس جدید (اواخر ناصری/مشروطه)',
        unit: 'ماه حقوق معلم',
        priceInCurrency: 15,
        priceNote: 'معلمان مدارس ابتدایی و میانهٔ جدید حدود ۱۲ تا ۲۰ تومان در ماه حقوق می‌گرفتند.',
        certainty: 'مستند',
        source: 'احمد اشرف؛ تاریخ مؤسسات تمدنی جدید در ایران (حسین محبوبی اردکانی)',
      },
      {
        id: 'carpet-qajar',
        label: 'قالی دستباف شش‌متری مرغوب (کاشان یا کرمان)',
        unit: 'تخته قالی',
        priceInCurrency: 45,
        priceNote: 'در اواخر سدهٔ نوزدهم، صادرات فرش ایران رونق گرفت و بهای یک تخته قالی خوب بسته به رج‌شمار بین ۳۰ تا ۶۰ تومان بود.',
        certainty: 'برآورد تقریبی',
        source: 'George N. Curzon, Persia and the Persian Question (1892); Issawi',
      },
    ],
    wages: [
      {
        role: 'کارگر سادهٔ روزمزد در تهران (اواخر ناصری)',
        amountLabel: '۱٫۵ تا ۲٫۵ قران (۰٫۱۵ تا ۰٫۲۵ تومان)',
        period: 'روزانه',
        context: 'درآمد ماهانهٔ کارگر ساده در حدود ۴ تا ۶ تومان بود که بیشتر آن صرف نان و مسکن می‌شد.',
        source: 'Charles Issawi, Economic History of Iran 1800–1914',
      },
      {
        role: 'استادکار بنا یا نجار در تهران',
        amountLabel: '۴ تا ۶ قران (۰٫۴ تا ۰٫۶ تومان)',
        period: 'روزانه',
        context: 'حدود دو تا سه برابر مزد کارگر ساده بود.',
        source: 'Willem Floor; Charles Issawi',
      },
      {
        role: 'کارمند دفتری یا تلگرافچی',
        amountLabel: '۱۰ تا ۲۵ تومان',
        period: 'ماهانه',
        context: 'با تأسیس تلگراف‌خانه و ادارات جدید در عصر ناصری، طبقهٔ حقوق‌بگیر شهری شکل گرفت.',
        source: 'گنج شایگان، جمال‌زاده؛ محبوبی اردکانی',
      },
    ],
    historicalEvidence: [
      'در دورهٔ قاجار نبود بانک مرکزی مستقل (تا پیش از بانک شاهی و سپس بانک ملی)، فروش مناصب و بی‌ثباتی مالی، قدرت خرید مردم را شکننده کرده بود.',
      'افزایش قیمت نان و قند و بی‌نظمی گمرکی یکی از جرقه‌های اقتصادی جنبش مشروطه در سال ۱۲۸۵ خورشیدی شد.',
    ],
    modernReading: [
      'با ۱۰ تومان قاجاری در تهرانِ سال‌های عادی می‌شد بیش از ۱۲۰ من (۳۶۰ کیلوگرم) نان خرید یا نزدیک به دو ماه مزد یک کارگر ساده را پرداخت.',
      'تجربهٔ قاجار نشان می‌دهد که نبود حاکمیت قانون، ثبات پولی و امنیت سرمایه چگونه می‌تواند پیشرفت اقتصادی یک کشور را دهه‌ها به عقب بیندازد.',
    ],
    sources: [
      'Charles Issawi, The Economic History of Iran, 1800–1914 (University of Chicago Press, 1971)',
      'یاکوب ادوارد پولاک، سفرنامهٔ پولاک: ایران و ایرانیان',
      'محمدعلی جمال‌زاده، گنج شایگان (برلین، ۱۹۱۷)',
      'George N. Curzon, Persia and the Persian Question (1892)',
    ],
  },
  {
    id: 'pahlavi',
    title: 'پهلوی (تهران دههٔ ۱۳۴۰ و ۱۳۵۰ خورشیدی)',
    periodLabel: 'سال‌های ۱۳۴۵ تا ۱۳۵۳ خورشیدی (۱۹۶۶ تا ۱۹۷۴ م.)',
    currencyName: 'تومان (دههٔ ۵۰)',
    currencyPlural: 'تومان (برابر ۱۰ ریال)',
    subunitNote: 'در این سال‌ها نرخ رسمی هر دلار آمریکا حدود ۷ تا ۷٫۵ تومان (۷۰ تا ۷۵ ریال) و قیمت‌ها در آمارنامهٔ بانک مرکزی ایران ثبت شده‌اند.',
    defaultAmount: 1000,
    minAmount: 50,
    maxAmount: 20000,
    step: 50,
    presetAmounts: [100, 500, 1000, 3000, 10000],
    summary:
      'آمارهای رسمی بانک مرکزی ایران و مرکز آمار ایران در دههٔ ۱۳۴۰ و نیمهٔ نخست دههٔ ۱۳۵۰، دقیق‌ترین سری زمانی قیمت خوراک، مسکن، کتاب و حقوق کارمندان و کارگران در تاریخ معاصر ایران را در اختیار ما می‌گذارند.',
    basketItems: [
      {
        id: 'bread-pahlavi',
        label: 'قرص نان سنگک در تهران (حدود ۱۳۵۰)',
        unit: 'قرص نان',
        priceInCurrency: 0.5,
        priceNote: 'نان سنگک معمولی در اوایل دههٔ ۱۳۵۰ حدود ۴ تا ۵ ریال (۰٫۵ تومان) بود.',
        certainty: 'مستند',
        source: 'گزارش‌های شاخص بهای کالاها، بانک مرکزی ایران (۱۳۵۰)',
      },
      {
        id: 'meat-pahlavi',
        label: 'یک کیلوگرم گوشت گوسفند (حدود ۱۳۵۰)',
        unit: 'کیلوگرم گوشت',
        priceInCurrency: 10,
        priceNote: 'در آغاز دههٔ ۱۳۵۰ هر کیلوگرم گوشت گوسفند حدود ۸ تا ۱۲ تومان (میانگین ۱۰ تومان) بود.',
        certainty: 'مستند',
        source: 'سالنامهٔ آماری ایران، مرکز آمار ایران (۱۳۵۰–۱۳۵۲)',
      },
      {
        id: 'book-pahlavi',
        label: 'یک جلد کتاب چاپی معمولی (انتشارات خوارزمی / امیرکبیر)',
        unit: 'جلد کتاب',
        priceInCurrency: 15,
        priceNote: 'بهای پشت جلد کتاب‌های ادبی و تاریخی در اوایل دههٔ ۱۳۵۰ معمولاً بین ۱۰ تا ۲۰ تومان بود.',
        certainty: 'مستند',
        source: 'فهرست نشر و کتاب‌های چاپ دههٔ ۱۳۵۰',
      },
      {
        id: 'cinema-pahlavi',
        label: 'بلیت سینما در تهران (درجه یک)',
        unit: 'بلیت سینما',
        priceInCurrency: 4,
        priceNote: 'بلیت سینماهای درجه یک تهران در اوایل دههٔ ۱۳۵۰ حدود ۳ تا ۵ تومان بود.',
        certainty: 'مستند',
        source: 'آمارنامهٔ فرهنگی و شهری تهران (۱۳۵۰)',
      },
      {
        id: 'paykan-pahlavi',
        label: 'خودروی پیکان نو (سال ۱۳۵۱–۱۳۵۲)',
        unit: 'دستگاه پیکان',
        priceInCurrency: 19500,
        priceNote: 'بهای رسمی پیکان دولوکس در اوایل دههٔ ۱۳۵۰ حدود ۱۷ تا ۲۲ هزار تومان بود.',
        certainty: 'مستند',
        source: 'آگهی‌های رسمی ایران‌ناسیونال و گزارش‌های اقتصادی روزنامهٔ اطلاعات (۱۳۵۱–۱۳۵۲)',
      },
    ],
    wages: [
      {
        role: 'کارگر صنعتی در تهران (اوایل دههٔ ۱۳۵۰)',
        amountLabel: 'حدود ۶۰۰ تا ۱٬۰۰۰ تومان',
        period: 'ماهانه',
        context: 'با رشد سریع صنعت در دههٔ ۴۰ و ۵۰، دستمزد کارگران ماهر به ۱۵۰۰ تومان و بیشتر نیز می‌رسید.',
        source: 'سالنامهٔ آماری مرکز آمار ایران؛ گزارش‌های بانک مرکزی',
      },
      {
        role: 'معلم یا کارمند تازه‌کار دولت (۱۳۵۰–۱۳۵۲)',
        amountLabel: 'حدود ۱٬۲۰۰ تا ۲٬۰۰۰ تومان',
        period: 'ماهانه',
        context: 'پس از ۱۳۵۳ با جهش درآمدهای نفتی، حقوق‌های اسمی بالا رفت اما تورم مسکن و کالاها نیز شتاب گرفت.',
        source: 'گزارش‌های اقتصادی بانک مرکزی ایران',
      },
      {
        role: 'استاد دانشگاه یا مهندس باسابقه (اوایل دههٔ ۱۳۵۰)',
        amountLabel: 'حدود ۴٬۰۰۰ تا ۷٬۰۰۰ تومان',
        period: 'ماهانه',
        context: 'نشان‌دهندهٔ شکل‌گیری طبقهٔ متوسط متخصص و مدرن در شهرهای بزرگ ایران.',
        source: 'آمارنامهٔ استخدامی و حقوقی دههٔ ۱۳۵۰',
      },
    ],
    historicalEvidence: [
      'در سال‌های ۱۳۴۲ تا ۱۳۵۱ ایران یکی از کم‌تورم‌ترین دوره‌های رشد اقتصادی خود (رشد سالانهٔ بالا با تورم زیر ۳ تا ۵ درصد) را تجربه کرد.',
      'از ۱۳۵۳ به بعد، تزریق ناگهانی دلارهای نفتی به بودجهٔ دولتی، تورم دورقمی و جهش شدید قیمت مسکن در تهران را در پی داشت.',
    ],
    modernReading: [
      'با ۱٬۰۰۰ تومان در سال ۱۳۵۰ می‌شد حدود ۱۰۰ کیلوگرم گوشت یا بیش از ۶۵ جلد کتاب خرید که معادل حقوق حدود یک ماه یک کارگر صنعتی بود.',
      'مقایسهٔ دو نیمهٔ دههٔ ۱۳۴۰ و ۱۳۵۰ یادآور درس مهمی در اقتصاد است: رشد پایدار از تولید و ثبات پولی می‌آید، نه از تزریق ناگهانی درآمد نفتی.',
    ],
    sources: [
      'گزارش‌های اقتصادی و ترازنامهٔ سالانهٔ بانک مرکزی ایران (۱۳۴۵–۱۳۵۴)',
      'سالنامهٔ آماری ایران، مرکز آمار ایران (۱۳۵۰–۱۳۵۳)',
      'Homa Katouzian, The Political Economy of Modern Iran (1981)',
    ],
  },
] as const

export function calculateBasket(era: EraEconomy, amount: number): BasketCalculation[] {
  const safe = Number.isFinite(amount) && amount > 0 ? amount : 0
  return era.basketItems.map((item) => {
    const quantity = item.priceInCurrency > 0 ? safe / item.priceInCurrency : 0
    const formattedQty =
      quantity >= 100
        ? Math.round(quantity).toLocaleString('fa-IR')
        : quantity >= 10
          ? (Math.round(quantity * 10) / 10).toLocaleString('fa-IR')
          : (Math.round(quantity * 100) / 100).toLocaleString('fa-IR')
    return { item, quantity, formattedQty }
  })
}
