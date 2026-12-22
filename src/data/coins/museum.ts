export type CoinMetal = 'gold' | 'silver'
export type CoinEraGroup = 'ancient' | 'medieval' | 'early-modern'
export type DateCertainty = 'exact' | 'approximate' | 'disputed'

export interface CoinHotspot {
  id: string
  side: 'obverse' | 'reverse'
  x: number
  y: number
  label: string
  detail: string
}

export interface MuseumCoin {
  id: string
  name: string
  subtitle: string
  dynastyName: string
  dynastySlug: string
  rulerName: string
  eraGroup: CoinEraGroup
  periodLabel: string
  yearNumeric: number
  dateCertainty: DateCertainty
  metal: CoinMetal
  metalLabel: string
  weightGrams: number
  purityPercent: number
  diameterMm: number
  mintCity: string
  scriptName: string
  obverseMotif:
    | 'archer'
    | 'parthian-bust'
    | 'ardashir-crown'
    | 'winged-crown'
    | 'kufic-ring'
    | 'nastaliq-cartouche'
    | 'lion-sun'
  reverseMotif:
    | 'incuse-punch'
    | 'seated-archer'
    | 'fire-altar'
    | 'kufic-mint'
    | 'floral-mint'
    | 'imperial-tughra'
  obverseSummary: string
  reverseSummary: string
  inscriptionText: string
  inscriptionTranslation: string
  historicalPurchasingPower: string
  /** Illustrative purchasing equivalents per single coin */
  basketExamples: readonly { item: string; unitAmount: number; unit: string }[]
  hotspots: readonly CoinHotspot[]
  historicalEvidence: string
  philosophicalReading: string
  modernMeaning: string
  sources: readonly string[]
}

export const COIN_ERA_LABELS: Record<'all' | CoinEraGroup, string> = {
  all: 'همهٔ دوره‌ها',
  ancient: 'باستان و کلاسیک',
  medieval: 'سده‌های میانه',
  'early-modern': 'صفویه تا قاجار',
}

export const COIN_METAL_LABELS: Record<'all' | CoinMetal, string> = {
  all: 'همهٔ فلزات',
  gold: 'طلا (زر)',
  silver: 'نقره (سیم)',
}

/** Reference bullion benchmark in USD/gram (illustrative only, clearly labeled in UI). */
export const ILLUSTRATIVE_BULLION_USD_PER_GRAM: Record<CoinMetal, number> = {
  gold: 85,
  silver: 1.05,
}

export function calculateCoinBullion(coin: MuseumCoin, count: number): {
  safeCount: number
  grossGrams: number
  pureGrams: number
  illustrativeUsd: number
} {
  const safeCount = Math.max(1, Math.min(10000, Math.floor(Number.isFinite(count) ? count : 1)))
  const grossGrams = Number((coin.weightGrams * safeCount).toFixed(2))
  const pureGrams = Number((grossGrams * (coin.purityPercent / 100)).toFixed(2))
  const illustrativeUsd = Number((pureGrams * ILLUSTRATIVE_BULLION_USD_PER_GRAM[coin.metal]).toFixed(2))
  return { safeCount, grossGrams, pureGrams, illustrativeUsd }
}

export const MUSEUM_COINS: readonly MuseumCoin[] = [
  {
    id: 'achaemenid-daric',
    name: 'دریک طلای هخامنشی',
    subtitle: 'نخستین سکهٔ طلای استاندارد و بین‌المللی جهان باستان',
    dynastyName: 'هخامنشیان',
    dynastySlug: 'achaemenids',
    rulerName: 'داریوش بزرگ',
    eraGroup: 'ancient',
    periodLabel: 'حدود ۵۱۵ پ.م.',
    yearNumeric: -515,
    dateCertainty: 'approximate',
    metal: 'gold',
    metalLabel: 'طلای ناب (زر)',
    weightGrams: 8.4,
    purityPercent: 98,
    diameterMm: 16,
    mintCity: 'سارد و شوش',
    scriptName: 'بی‌کتیبه (نشان شاهنشاهی)',
    obverseMotif: 'archer',
    reverseMotif: 'incuse-punch',
    obverseSummary: 'پیکرهٔ شاهنشاه با تاج کنگره‌دار در حال دویدنِ زانوزده با کمان و نیزه',
    reverseSummary: 'فرورفتگی مستطیلیِ ضرب سندان (مُهر اصالت در نبود نقش پشت سکه)',
    inscriptionText: 'نشان تصویری کماندار شاهنشاهی',
    inscriptionTranslation: 'تضمین مستقیم عیار و وزن توسط خزانهٔ شاهنشاهی هخامنشی',
    historicalPurchasingPower: 'دستمزد ماهانهٔ یک سرباز حرفه‌ای یا مزد حدود یک ماه کارگر ماهر در کارگاه‌های تخت‌جمشید',
    basketExamples: [
      { item: 'مزد ماهانهٔ سرباز حرفه‌ای', unitAmount: 1, unit: 'ماه' },
      { item: 'گوسفند بالغ در بازار بابل', unitAmount: 6, unit: 'رأس' },
      { item: 'سکهٔ سیگل نقرهٔ معادل', unitAmount: 20, unit: 'عدد سیگل' },
    ],
    hotspots: [
      {
        id: 'daric-crown',
        side: 'obverse',
        x: 50,
        y: 26,
        label: 'تاج کنگره‌دار هخامنشی',
        detail: 'تاج دندانه‌دارِ شناخته‌شده در نقش‌برجسته‌های بیستون و تخت‌جمشید که هویت شاهنشاه را بی‌نیاز از نام نوشتاری مشخص می‌کرد.',
      },
      {
        id: 'daric-bow',
        side: 'obverse',
        x: 31,
        y: 48,
        label: 'کمان و نیزهٔ شاهی',
        detail: 'کمان در دست چپ و نیزه در دست راست، نماد توان دفاعی و حفاظت از راه‌های بازرگانی شاهنشاهی.',
      },
      {
        id: 'daric-punch',
        side: 'reverse',
        x: 50,
        y: 50,
        label: 'مُهر فرورفتهٔ سندان (Incuse)',
        detail: 'ضرب عمیق سندان در پشت سکه به صرافان اجازه می‌داد از یکپارچگی طلای داخل سکه و نبود مغزی مس یا سرب مطمئن شوند.',
      },
    ],
    historicalEvidence: 'هرودوت گزارش می‌دهد داریوش بزرگ طلای پالوده‌شده با بالاترین عیار را ضرب کرد؛ آزمایش‌های فلزشناسی روی دریک‌های به‌جامانده عیاری نزدیک به ۹۸ درصد و وزنی پایدار حدود ۸٫۴ گرم را تأیید می‌کند.',
    philosophicalReading: 'ثبات عیار دریک نشان می‌دهد پول سالم نه فرمان حکومتی، بلکه پیمانی قابل راستی‌آزمایی میان دولت و مالک ثروت است؛ هر زمان عیار دست‌کاری نشود، بازرگانی از هند تا مدیترانه شکوفا می‌شود.',
    modernMeaning: 'اعتماد به پول ملی از انضباط و حفظ ارزش ذاتی می‌آید؛ دریک دو سده بی‌تورم ماند چون ضرب آن بر پایهٔ عیار ثابت و پرهیز از تقلب پولی بود.',
    sources: ['هرودوت، تواریخ، کتاب چهارم، بند ۱۶۶', 'Alram, M. (2012), The Coinage of the Persian Empire, Oxford Handbook of Greek and Roman Coinage'],
  },
  {
    id: 'achaemenid-siglos',
    name: 'سیگل نقرهٔ هخامنشی',
    subtitle: 'واحد نقرهٔ روزمره در بازرگانی آسیای صغیر و میان‌رودان',
    dynastyName: 'هخامنشیان',
    dynastySlug: 'achaemenids',
    rulerName: 'داریوش بزرگ تا داریوش سوم',
    eraGroup: 'ancient',
    periodLabel: 'حدود ۵۰۰ تا ۳۳۰ پ.م.',
    yearNumeric: -500,
    dateCertainty: 'approximate',
    metal: 'silver',
    metalLabel: 'نقرهٔ پالوده (سیم)',
    weightGrams: 5.56,
    purityPercent: 95,
    diameterMm: 15,
    mintCity: 'سارد (لیدیه)',
    scriptName: 'بی‌کتیبه همراه با مُهرکوب‌های صرافان',
    obverseMotif: 'archer',
    reverseMotif: 'incuse-punch',
    obverseSummary: 'کماندار هخامنشی با خنجر یا نیزه و تیردان بر شانه',
    reverseSummary: 'فرورفتگی مستطیلیِ سندان همراه با مُهرهای کوچک کنترل صرافان بازار',
    inscriptionText: 'نسبت رسمی: ۲۰ سیگل = ۱ دریک طلا',
    inscriptionTranslation: 'نرخ ثابت مبادلهٔ سیم و زر در نظام دوفلزی هخامنشی',
    historicalPurchasingPower: 'کافی برای تأمین خوراک چند روز یک خانوار کارگری یا خرید چند لیتر شراب و روغن در بازارهای غرب شاهنشاهی',
    basketExamples: [
      { item: 'جیرهٔ روزانهٔ جو و نان کارگر', unitAmount: 4, unit: 'روز' },
      { item: 'کوزهٔ روغن زیتون یا شراب محلی', unitAmount: 2, unit: 'پیمانه' },
    ],
    hotspots: [
      {
        id: 'siglos-figure',
        side: 'obverse',
        x: 52,
        y: 46,
        label: 'پیکرهٔ کماندار با خنجر',
        detail: 'در گونه‌های متأخرترِ سیگل، شاهنشاه به‌جای نیزه خنجری کوتاه (آکیناکه) در دست دارد که زمان‌بندی ضرب را برای باستان‌شناسان روشن می‌کند.',
      },
      {
        id: 'siglos-countermark',
        side: 'reverse',
        x: 62,
        y: 44,
        label: 'مُهرکوب‌های صرافان (Countermarks)',
        detail: 'بسیاری از سیگل‌ها نشان‌های ریز هندسی یا حروف آرامی دارند که صرافان خصوصی پس از آزمودن عیار نقره روی آن می‌کوبیدند.',
      },
    ],
    historicalEvidence: 'گنجینه‌های یافت‌شده در آناتولی و میان‌رودان نشان می‌دهند سیگل‌ها وزن پایداری حدود ۵٫۵۵ تا ۵٫۶۰ گرم داشتند و از راه مُهرکوب‌های بازاری بارها راستی‌آزمایی می‌شدند.',
    philosophicalReading: 'مُهرکوب‌های صرافان روی سیگل نمونهٔ زندهٔ نظارت بازار آزاد بر کیفیت پول است؛ اعتماد بازرگانان به آزمایش مستقل و شفافیت متکی بود.',
    modernMeaning: 'در کنار واحدهای کلان، اقتصاد روزمره به ابزار مبادلهٔ خردِ مطمئن نیاز دارد تا معامله‌های کوچک بی‌اصطکاک انجام شود.',
    sources: ['Carradice, I. (1987), The Regal Coinage of the Persian Empire', 'Encyclopaedia Iranica, Daric and Siglos'],
  },
  {
    id: 'parthian-drachm-mithridates',
    name: 'دراخم نقرهٔ مهرداد یکم اشکانی',
    subtitle: 'سکهٔ تثبیت شاهنشاهی اشکانی از پارت تا میان‌رودان',
    dynastyName: 'اشکانیان',
    dynastySlug: 'parthians',
    rulerName: 'مهرداد یکم اشکانی',
    eraGroup: 'ancient',
    periodLabel: 'حدود ۱۷۱ تا ۱۳۲ پ.م.',
    yearNumeric: -150,
    dateCertainty: 'approximate',
    metal: 'silver',
    metalLabel: 'نقرهٔ استاندارد آتیک',
    weightGrams: 4.1,
    purityPercent: 94,
    diameterMm: 19,
    mintCity: 'صددروازه (هکاتومپیلوس) و اکباتان',
    scriptName: 'یونانی (به‌عنوان زبان بازرگانی بین‌المللی)',
    obverseMotif: 'parthian-bust',
    reverseMotif: 'seated-archer',
    obverseSummary: 'نیم‌رخ ریش‌دار مهرداد یکم با نوار دیهیم شاهی رو به چپ',
    reverseSummary: 'کماندار نشسته بر اومفالوس (سنگ مقدس) در حال آزمودن کمان با کتیبهٔ یونانی پیرامون',
    inscriptionText: 'ΒΑΣΙΛΕΩΣ ΜΕΓΑΛΟΥ ΑΡΣΑΚΟΥ',
    inscriptionTranslation: 'از آنِ شاه بزرگ ارشک (لقب دودمانی شاهان اشکانی)',
    historicalPurchasingPower: 'دستمزد چند روز کارگر شهری یا بهای یک جفت کفش چرمی و پارچهٔ روزمره در اکباتان و سلوکیه',
    basketExamples: [
      { item: 'مزد کارگر روزمزد در میان‌رودان', unitAmount: 4, unit: 'روز' },
      { item: 'گندم در بازار سلوکیه', unitAmount: 25, unit: 'کیلوگرم' },
    ],
    hotspots: [
      {
        id: 'parthian-diadem',
        side: 'obverse',
        x: 56,
        y: 34,
        label: 'دیهیم و چهرهٔ ریش‌دار ایرانی',
        detail: 'مهرداد یکم پس از چیرگی بر سلوکیان، چهرهٔ ریش‌دار ایرانی را جایگزین چهرهٔ بی‌ریش هلنیستی کرد تا پیوستگی با سنت ایران را نشان دهد.',
      },
      {
        id: 'parthian-archer',
        side: 'reverse',
        x: 50,
        y: 50,
        label: 'کماندار نشسته و کتیبهٔ چهارگوش',
        detail: 'پیکرهٔ ارشک بنیان‌گذار دودمان با کلاه نمدی پارتی که در حال بررسی کمان است؛ در چهار سوی او لقب «شاه بزرگ ارشک» به خط یونانی آمده است.',
      },
    ],
    historicalEvidence: 'سکه‌های نقرهٔ مهرداد یکم در ضرابخانه‌های اکباتان، ری و صددروازه با وزن استاندارد حدود ۴٫۱ گرم ضرب می‌شدند و شاهرگ تجارت جادهٔ ابریشم در غرب آسیا بودند.',
    philosophicalReading: 'اشکانیان با پذیرفتن خط و استاندارد وزنیِ آشنای بازرگانان بین‌المللی، نشان دادند گسترش تجارت بر کارایی و تعامل باز استوار است نه انزواطلبی.',
    modernMeaning: 'هم‌ساز شدن با استانداردهای جهانی بدون از دست دادن هویت فرهنگی، کلید پیوند اقتصاد بومی با بازارهای بین‌المللی است.',
    sources: ['Sellwood, D. (1980), An Introduction to the Coinage of Parthia', 'Assar, G. R. F. (2006), Parthian Chronology and Numismatics'],
  },
  {
    id: 'sasanian-drachm-ardashir',
    name: 'دراخم نقرهٔ اردشیر بابکان ساسانی',
    subtitle: 'بازگشت خط پهلوی و آتشدان بر سکه‌های شاهنشاهی ایران',
    dynastyName: 'ساسانیان',
    dynastySlug: 'sasanians',
    rulerName: 'اردشیر یکم (بابکان)',
    eraGroup: 'ancient',
    periodLabel: '۲۲۴ تا ۲۴۲ میلادی',
    yearNumeric: 230,
    dateCertainty: 'exact',
    metal: 'silver',
    metalLabel: 'نقرهٔ نازک و پهن',
    weightGrams: 4.2,
    purityPercent: 96,
    diameterMm: 25,
    mintCity: 'استخر و تیسفون',
    scriptName: 'پهلوی کتیبه‌ای (فارسی میانه)',
    obverseMotif: 'ardashir-crown',
    reverseMotif: 'fire-altar',
    obverseSummary: 'نیم‌رخ اردشیر یکم با تاج کروی (کُوریمبوس) و موهای آراسته رو به راست',
    reverseSummary: 'آتشدان پایه-شیرِ شاهنشاهی با شعلهٔ افروخته و کتیبهٔ «آتش اردشیر»',
    inscriptionText: 'mzdysn bgy ʾrthštr MLKʾn MLKʾ ʾyrʾn',
    inscriptionTranslation: 'مزداپرست، بغ اردشیر، شاهنشاه ایران',
    historicalPurchasingPower: 'واحد اصلی مالیات و مبادلات بازرگانی در شهرهای پارس و میان‌رودان ساسانی',
    basketExamples: [
      { item: 'مزد کارگر ساختمانی', unitAmount: 5, unit: 'روز' },
      { item: 'بهای گندم در بازار تیسفون', unitAmount: 30, unit: 'کیلوگرم' },
    ],
    hotspots: [
      {
        id: 'ardashir-korymbos',
        side: 'obverse',
        x: 48,
        y: 26,
        label: 'تاج کروی (کُوریمبوس)',
        detail: 'هر شاه ساسانی تاج اختصاصی خود را داشت؛ همین ویژگی به سکه‌شناسان امکان می‌دهد حتی سکه‌های ساییده را به‌دقت شناسایی کنند.',
      },
      {
        id: 'ardashir-altar',
        side: 'reverse',
        x: 50,
        y: 52,
        label: 'آتشدان شاهی (آتش اردشیر)',
        detail: 'در پشت سکه، آتشدانی با پایه‌های شبیه پنجهٔ شیر و کتیبهٔ پهلوی «آتورِ اردشیر» نقش بسته که سنتی ۴۰۰ساله را در سکه‌زنی ساسانی آغاز کرد.',
      },
    ],
    historicalEvidence: 'اردشیر بابکان نخستین فرمانروایی بود که نام رسمی «ایران» (ʾyrʾn) را به خط پهلوی روی سکهٔ سراسری ضرب کرد و استاندارد نقرهٔ پهن و نازک ساسانی را بنیاد گذاشت.',
    philosophicalReading: 'استانداردسازی پولِ نازک و پهن با نقش‌های ظریف، جعل سکه را بسیار دشوار کرد و به تثبیت حقوق قراردادی در دادوستدهای میان‌شهری کمک کرد.',
    modernMeaning: 'طراحی دقیق امنیتی در اسناد و ابزارهای مالی ریشه‌ای کهن دارد و هدف آن صیانت از دارایی شهروندان در برابر تقلب است.',
    sources: ['Göbl, R. (1971), Sasanian Numismatics', 'Schindel, N. (2004), Sylloge Nummorum Sasanidarum'],
  },
  {
    id: 'sasanian-drachm-khosrow',
    name: 'دراخم نقرهٔ خسرو انوشیروان و خسرو پرویز',
    subtitle: 'اوج گستردگی، تاریخ‌گذاری دقیق و نام ضرابخانه بر سکهٔ ساسانی',
    dynastyName: 'ساسانیان',
    dynastySlug: 'sasanians',
    rulerName: 'خسرو یکم انوشیروان و خسرو دوم پرویز',
    eraGroup: 'ancient',
    periodLabel: '۵۳۱ تا ۶۲۸ میلادی',
    yearNumeric: 590,
    dateCertainty: 'exact',
    metal: 'silver',
    metalLabel: 'نقرهٔ استاندارد ساسانی',
    weightGrams: 4.12,
    purityPercent: 95,
    diameterMm: 31,
    mintCity: 'بیش از ۳۰ ضرابخانه (ری، اصفهان، شوش، مرو، یزد)',
    scriptName: 'پهلوی کتابی',
    obverseMotif: 'winged-crown',
    reverseMotif: 'fire-altar',
    obverseSummary: 'نیم‌رخ شاهنشاه با تاج بالدار، هلال و ستاره و شعار «افزون» (xwarrah abzūd) در کنار چهره',
    reverseSummary: 'آتشدان با دو نگهبان مسلح، سال سلطنت در سمت چپ و رمز اختصاری ضرابخانه در سمت راست',
    inscriptionText: 'GDH ʾpzwt — hwslwd',
    inscriptionTranslation: 'فَرّه افزون باد — خسرو (همراه با سال پادشاهی و نشان شهر ضرابخانه)',
    historicalPurchasingPower: 'واحد مرجع مالیات ارضی اصلاح‌شدهٔ انوشیروان و دادوستد در سراسر فلات ایران تا آسیای میانه و چین',
    basketExamples: [
      { item: 'مالیات سالانهٔ یک جریب باغ خرما در اصلاحات انوشیروان', unitAmount: 1, unit: 'جریب' },
      { item: 'مزد روزانهٔ صنعتگر ماهر', unitAmount: 3, unit: 'روز' },
    ],
    hotspots: [
      {
        id: 'khosrow-wings',
        side: 'obverse',
        x: 50,
        y: 23,
        label: 'تاج بالدار و هلال و ستاره',
        detail: 'دو بال گشوده نماد بهرام (ایزد پیروزی) و حاشیهٔ چندردیفه با هلال و ستاره، از شناخته‌شده‌ترین طرح‌های سکه‌شناسی ایران است.',
      },
      {
        id: 'khosrow-mint',
        side: 'reverse',
        x: 74,
        y: 52,
        label: 'کد اختصاری ضرابخانه',
        detail: 'حروف اختصاری پهلوی مانند WYH (وه-اردشیر)، GD (جی/اصفهان)، LD (ری) و YZ (یزد) در سمت راست آتشدان ثبت می‌شد تا پاسخ‌گویی هر ضرابخانه روشن باشد.',
      },
      {
        id: 'khosrow-year',
        side: 'reverse',
        x: 26,
        y: 52,
        label: 'سال دقیق پادشاهی',
        detail: 'در سمت چپ آتشدان، سال جلوس شاه به خط پهلوی حک می‌شد؛ این دقت زمانی از مهم‌ترین منابع گاه‌شماری تاریخ ایران است.',
      },
    ],
    historicalEvidence: 'هزاران دراخم خسرو انوشیروان و خسرو پرویز در گنجینه‌هایی از سیستان و مرو تا شی‌آن چین و شمال اروپا کشف شده و الگوی مستقیم سکه‌های عرب-ساسانی و درهم‌های نخستین دورهٔ اسلامی شد.',
    philosophicalReading: 'حک کردن نام ضرابخانه و سال ضرب روی هر سکه نوعی سازوکار پاسخ‌گویی نهادی بود؛ اگر ضرابخانه‌ای از عیار می‌کاست، بی‌درنگ شناسایی می‌شد.',
    modernMeaning: 'شفافیت و ردیابی‌پذیری در نظام مالی، اعتماد عمومی را از مرزهای جغرافیایی فراتر می‌برد و پول را در بازارهای دور نیز پذیرفتنی می‌کند.',
    sources: ['Malek, H. M. (2004), The Dābūyid Ispahbads and Early Abbasid Governors of Tabaristan', 'Encyclopaedia Iranica, Sasanian Coinage'],
  },
  {
    id: 'samanid-dinar-ismail',
    name: 'دینار طلای سامانی',
    subtitle: 'زرِ بخارا و سمرقند در دوران شکوفایی زبان فارسی و تجارت شمال',
    dynastyName: 'سامانیان',
    dynastySlug: 'samanids',
    rulerName: 'امیر اسماعیل سامانی',
    eraGroup: 'medieval',
    periodLabel: '۸۹۲ تا ۹۰۷ میلادی (۲۷۹ تا ۲۹۵ ه.ق.)',
    yearNumeric: 900,
    dateCertainty: 'exact',
    metal: 'gold',
    metalLabel: 'طلای پالوده (دینار)',
    weightGrams: 4.25,
    purityPercent: 96,
    diameterMm: 22,
    mintCity: 'بخارا، سمرقند و نیشابور',
    scriptName: 'کوفی خوش‌تراش بدون تصویر',
    obverseMotif: 'kufic-ring',
    reverseMotif: 'kufic-mint',
    obverseSummary: 'متن مرکزی به خط کوفی در میان دو حلقهٔ پیرامونی شامل محل ضرب و سال دقیق',
    reverseSummary: 'نام امیر «اسماعیل بن احمد» به خط کوفی برجسته با حاشیهٔ دایره‌ای منظم',
    inscriptionText: 'ضرب هذا الدینار بسمرقند / اسماعیل بن احمد',
    inscriptionTranslation: 'این دینار در سمرقند ضرب شد — امیر اسماعیل بن احمد سامانی',
    historicalPurchasingPower: 'سرمایهٔ قابل توجه بازرگانی؛ هزاران درهم و دینار سامانی در گنجینه‌های وایکینگی اسکاندیناوی و روسیه یافت شده است',
    basketExamples: [
      { item: 'گوسفند در بازار نیشابور و بخارا', unitAmount: 2, unit: 'رأس' },
      { item: 'نسخهٔ کتاب دست‌نویس معمولی', unitAmount: 1, unit: 'جلد' },
    ],
    hotspots: [
      {
        id: 'samanid-ring',
        side: 'obverse',
        x: 50,
        y: 18,
        label: 'حلقهٔ نام شهر و سال ضرب',
        detail: 'حاشیهٔ پیرامونی سکه نام دقیق شهر (سمرقند، بخارا یا نیشابور) و سال قمری را با نظم هندسی ثبت می‌کرد.',
      },
      {
        id: 'samanid-name',
        side: 'reverse',
        x: 50,
        y: 56,
        label: 'نام امیر اسماعیل سامانی',
        detail: 'ثبت نام اسماعیل بن احمد در مرکز پشت سکه نشان‌دهندهٔ اقتدار مالی و امنیت بازرگانی ماوراءالنهر و خراسان در سدهٔ چهارم هجری است.',
      },
    ],
    historicalEvidence: 'دینارها و به‌ویژه درهم‌های نقرهٔ سامانی ستون فقرات تجارت رود ولگا با شمال اروپا بودند؛ بیش از صدهزار سکهٔ سامانی در گنجینه‌های سوئد و لهستان کشف شده است.',
    philosophicalReading: 'امنیت مالکیت در بخارا و نیشابور به گفتهٔ تاریخ‌نگاران هم‌عصر سبب شد سرمایه و دانشمندان و شاعران در پناه ثبات اقتصادی و پولی گرد هم آیند.',
    modernMeaning: 'شکوفایی فرهنگی (از رودکی تا ابن‌سینا) در خلأ رخ نمی‌دهد؛ پشت هر رنسانس فرهنگی، تجارت باز، حقوق مالکیت و پول معتبر قرار دارد.',
    sources: ['Treadwell, L. (2003), Samanid Coinage', 'نرشخی، تاریخ بخارا'],
  },
  {
    id: 'seljuk-dinar-toghrol',
    name: 'دینار طلای سلجوقی',
    subtitle: 'سکهٔ زرین با نشان کمان و تیر در دوران طغرل و ملکشاه',
    dynastyName: 'سلجوقیان',
    dynastySlug: 'seljuks',
    rulerName: 'طغرل‌بیگ و ملکشاه سلجوقی',
    eraGroup: 'medieval',
    periodLabel: '۱۰۴۰ تا ۱۰۹۲ میلادی',
    yearNumeric: 1075,
    dateCertainty: 'exact',
    metal: 'gold',
    metalLabel: 'طلای زرین (دینار)',
    weightGrams: 4.15,
    purityPercent: 94,
    diameterMm: 23,
    mintCity: 'نیشابور، ری و اصفهان',
    scriptName: 'کوفی گل‌دار (مُزَهَّر)',
    obverseMotif: 'kufic-ring',
    reverseMotif: 'kufic-mint',
    obverseSummary: 'کتیبهٔ کوفی متقارن همراه با نشان کوچک «کمان و تیر» (طغرا) در بالای سکه',
    reverseSummary: 'القاب «السلطان المعظم» و نام شاه همراه با حاشیهٔ نام اصفهان یا نیشابور',
    inscriptionText: 'السلطان المعظم شاهنشاه ملکشاه',
    inscriptionTranslation: 'سلطان بزرگ، شاهنشاه ملکشاه (همراه با نشان کمان و تیر سلجوقی)',
    historicalPurchasingPower: 'کافی برای تأمین هزینهٔ یک کاروان کوچک در چند منزل یا دستمزد یک ماه مدرّس مدرسهٔ نظامیه',
    basketExamples: [
      { item: 'مزد ماهانهٔ کارگر شهری در اصفهان', unitAmount: 1.5, unit: 'ماه' },
      { item: 'پارچهٔ پنبه‌ای مرغوب نیشابور', unitAmount: 3, unit: 'طاقه' },
    ],
    hotspots: [
      {
        id: 'seljuk-tamgha',
        side: 'obverse',
        x: 50,
        y: 25,
        label: 'نشان کمان و تیر (طغرا)',
        detail: 'در بالای متن کوفی بسیاری از دینارهای سلجوقی، نقش مینیاتوری کمان و تیر به‌عنوان نشان دودمانی حک می‌شد.',
      },
      {
        id: 'seljuk-title',
        side: 'reverse',
        x: 50,
        y: 52,
        label: 'لقب «شاهنشاه» روی سکه',
        detail: 'به‌کارگیری دوبارهٔ لقب ایرانی «شاهنشاه» در کنار القاب عربی، بازتاب پیوستگی دیوان‌سالاری ایرانی در دورهٔ خواجه نظام‌الملک است.',
      },
    ],
    historicalEvidence: 'دینارهای نیشابور و اصفهان در عصر ملکشاه و وزارت خواجه نظام‌الملک از خوش‌خط‌ترین سکه‌های سدهٔ پنجم هجری هستند و گسترهٔ مالیات‌ستانی منظم آن دوره را نشان می‌دهند.',
    philosophicalReading: 'ثبات کاروانسراها و امنیت راه‌های اصفهان تا نیشابور به گردش روان دینار کمک کرد، اما هرگاه اقطاع‌های نظامی از کنترل خارج شد، ارزش پول نیز آسیب دید.',
    modernMeaning: 'زیرساخت امن تجارت و نهادهای حقوقی پایدار، تکیه‌گاه واقعی گردش سرمایه در سرزمین‌های پهناور هستند.',
    sources: ['Album, S. (2011), Checklist of Islamic Coins', 'Bosworth, C. E., The Political and Dynastic History of the Iranian World'],
  },
  {
    id: 'ilkhanid-dirham-ghazan',
    name: 'درهم نقرهٔ ایلخانی (اصلاح پولی غازان‌خان)',
    subtitle: 'پایان آشفتگی پولی پس از چاوِ کاغذی و یکسان‌سازی عیار در سراسر ایران',
    dynastyName: 'ایلخانان',
    dynastySlug: 'ilkhanids',
    rulerName: 'غازان‌خان (با وزارت رشیدالدین فضل‌الله)',
    eraGroup: 'medieval',
    periodLabel: '۱۲۹۷ تا ۱۳۰۴ میلادی (۶۹۶ تا ۷۰۳ ه.ق.)',
    yearNumeric: 1297,
    dateCertainty: 'exact',
    metal: 'silver',
    metalLabel: 'نقرهٔ یکدست اصلاح‌شده',
    weightGrams: 2.16,
    purityPercent: 95,
    diameterMm: 21,
    mintCity: 'تبریز، شیراز، اصفهان و بغداد',
    scriptName: 'ترکیب خط اویغوری و نسخ/کوفی',
    obverseMotif: 'kufic-ring',
    reverseMotif: 'kufic-mint',
    obverseSummary: 'متن دینی در قاب پنج‌ضلعی یا دایره‌ای با نام ضرابخانهٔ تبریز در حاشیه',
    reverseSummary: 'نام غازان‌خان به خط اویغوری مغولی در کنار عنوان «پادشاه اسلام» به خط عربی-فارسی',
    inscriptionText: 'تنگری‌یین کوچوندور — غازان محمود (ضرب تبریز)',
    inscriptionTranslation: 'به نیروی آسمان — غازان محمود؛ سکهٔ یکسانِ اصلاح‌شدهٔ ۶۹۶ ه.ق.',
    historicalPurchasingPower: '۶ درهم نقرهٔ غازانی برابر یک دینارِ رایج نقره بود و اعتماد بازار را پس از شکست فاجعه‌بار «چاو» (اسکناس اجباری گیخاتو) بازگرداند',
    basketExamples: [
      { item: 'نان و خوراک روزانه در تبریز', unitAmount: 3, unit: 'روز' },
      { item: 'دینار نقرهٔ حسابی (۶ درهم)', unitAmount: 0.17, unit: 'دینار نقره' },
    ],
    hotspots: [
      {
        id: 'ghazan-uighur',
        side: 'reverse',
        x: 50,
        y: 44,
        label: 'خط اویغوری در کنار خط عربی',
        detail: 'وجود دو خط بر یک سکه، تصویر دقیقی از ساختار دوزبانهٔ دیوان ایلخانی در پایتخت تبریز است.',
      },
      {
        id: 'ghazan-standard',
        side: 'obverse',
        x: 50,
        y: 76,
        label: 'استاندارد وزنیِ اصلاح ۶۹۶ ه.ق.',
        detail: 'غازان‌خان و رشیدالدین تمام سکه‌های کم‌عیار محلی را جمع کردند و وزن دقیق نصف مثقال (حدود ۲٫۱۶ گرم نقرهٔ خالص) را در کل قلمرو یکسان ساختند.',
      },
    ],
    historicalEvidence: 'در «جامع‌التواریخ» رشیدالدین فضل‌الله شرح کامل بحران اسکناس اجباری «چاو» (۶۹۳ ه.ق.) که بازار تبریز را فلج کرد، و سپس اصلاح پولی غازان‌خان با نقرهٔ استاندارد آمده است.',
    philosophicalReading: 'شکست چاوِ اجباری و پیروزی درهمِ باعیار غازان‌خان یکی از روشن‌ترین درس‌های تاریخ اقتصاد ایران است: دولت نمی‌تواند با زور به کاغذ بی‌اعتبار ارزش ببخشد؛ بازار فقط به پشتوانهٔ واقعی و آزادی مبادله اعتماد می‌کند.',
    modernMeaning: 'هر اصلاح پولی موفق با پایان دادن به اجبارهای غیرواقعی، شفاف‌سازی معیارها و احیای امنیت مالکیت آغاز می‌شود.',
    sources: ['رشیدالدین فضل‌الله همدانی، جامع‌التواریخ (داستان غازان‌خان)', 'Kolbas, J. (2006), The Mongols in Iran: Chingiz Khan to Uljaytu'],
  },
  {
    id: 'safavid-shahi-ismail',
    name: 'شاهی نقرهٔ صفوی (شاه اسماعیل یکم)',
    subtitle: 'آغاز نظام پولی یکپارچهٔ ایرانِ صفوی از تبریز',
    dynastyName: 'صفویان',
    dynastySlug: 'safavids',
    rulerName: 'شاه اسماعیل یکم صفوی',
    eraGroup: 'early-modern',
    periodLabel: '۱۵۰۱ تا ۱۵۲۴ میلادی (۹۰۷ تا ۹۳۰ ه.ق.)',
    yearNumeric: 1510,
    dateCertainty: 'exact',
    metal: 'silver',
    metalLabel: 'نقرهٔ سنگین و مرغوب',
    weightGrams: 9.3,
    purityPercent: 95,
    diameterMm: 26,
    mintCity: 'تبریز، هرات و قزوین',
    scriptName: 'نستعلیق و ثلثِ قاب‌بندی‌شده',
    obverseMotif: 'nastaliq-cartouche',
    reverseMotif: 'floral-mint',
    obverseSummary: 'کتیبهٔ دینی در قاب هندسیِ چهارگوش همراه با تزئینات اسلیمی',
    reverseSummary: 'القاب «السلطان العادل ابوالظفر شاه اسماعیل بهادرخان» و نام ضرابخانهٔ تبریز در ترنج میانی',
    inscriptionText: 'ضرب تبریز — السلطان العادل شاه اسماعیل الصفوی',
    inscriptionTranslation: 'ضرب شهر تبریز — سلطان دادگر شاه اسماعیل صفوی',
    historicalPurchasingPower: 'هر ۲۰۰ شاهی برابر یک تومان حسابی بود؛ سکهٔ «شاهی» بیش از چهار سده در حافظه و زبان روزمرهٔ مردم ایران ماند',
    basketExamples: [
      { item: 'مزد کارگر ساختمانی در تبریز', unitAmount: 4, unit: 'روز' },
      { item: 'کشمش و خشکبار مرغوب', unitAmount: 8, unit: 'کیلوگرم' },
    ],
    hotspots: [
      {
        id: 'shahi-cartouche',
        side: 'reverse',
        x: 50,
        y: 50,
        label: 'ترنج مرکزی ضرابخانهٔ تبریز',
        detail: 'نام ضرابخانه درون قاب اسلیمی (ترنج) جای می‌گرفت که پیوند مستقیم هنر کتاب‌آرایی و خوشنویسی تبریز با سکه‌زنی را نشان می‌دهد.',
      },
      {
        id: 'shahi-weight',
        side: 'obverse',
        x: 50,
        y: 22,
        label: 'وزن دو مثقالی (۹٫۳ گرم)',
        detail: 'شاهی‌های نخستین شاه اسماعیل وزن بالایی داشتند و در سراسر قلمرو یکپارچه‌شدهٔ ایران اعتبار یافتند.',
      },
    ],
    historicalEvidence: 'سکه‌های شاهی شاه اسماعیل در بیش از پنجاه ضرابخانه از تبریز و شیراز تا هرات و استرآباد ضرب شدند و نام «شاهی» تا سدهٔ چهاردهم خورشیدی در گفتار فارسی باقی ماند.',
    philosophicalReading: 'یکپارچگی واحد پولی در سرزمینی که دهه‌ها میان حکومت‌های پراکنده تقسیم شده بود، هزینهٔ مبادله میان شهرها را به‌شدت کاهش داد.',
    modernMeaning: 'زبان و حافظهٔ اقتصادی یک ملت، پیوستگی تاریخی آن را ثبت می‌کند؛ واژهٔ «شاهی» یادگار همان سکهٔ نقرهٔ صفوی است.',
    sources: ['Matthee, R., Floor, W., & Clawson, P. (2013), The Monetary History of Iran', 'Rabino di Borgomale, H. L., Coins, Medals, and Seals of the Shahs of Iran'],
  },
  {
    id: 'safavid-abbasi-abbas',
    name: 'عباسی نقرهٔ صفوی (شاه عباس یکم)',
    subtitle: 'سکهٔ نامدار تجارت ابریشم در اصفهان و خلیج فارس',
    dynastyName: 'صفویان',
    dynastySlug: 'safavids',
    rulerName: 'شاه عباس یکم',
    eraGroup: 'early-modern',
    periodLabel: '۱۵۸۸ تا ۱۶۲۹ میلادی',
    yearNumeric: 1615,
    dateCertainty: 'exact',
    metal: 'silver',
    metalLabel: 'نقرهٔ عیار بالا (معادل ۴ شاهی)',
    weightGrams: 7.7,
    purityPercent: 96,
    diameterMm: 24,
    mintCity: 'اصفهان، هویزه، تبریز و مشهد',
    scriptName: 'نستعلیقِ خوش‌تراش',
    obverseMotif: 'nastaliq-cartouche',
    reverseMotif: 'floral-mint',
    obverseSummary: 'متن نستعلیق در قاب لوزی یا چهاربرگ با زمینهٔ گل‌دار ظریف',
    reverseSummary: 'عبارت «بندهٔ شاه ولایت عباس» به نستعلیق روان همراه با «ضرب اصفهان» و سال قمری',
    inscriptionText: 'بندهٔ شاه ولایت عباس — ضرب اصفهان',
    inscriptionTranslation: 'سکهٔ عباسی ضرب پایتخت اصفهان به خط نستعلیق',
    historicalPurchasingPower: '۵۰ عباسی برابر یک تومان بود؛ واحد محبوب بازرگانان ابریشم در جلفا، بندرعباس و هندوستان',
    basketExamples: [
      { item: 'مزد کارگر روزمزد در اصفهانِ صفوی', unitAmount: 3, unit: 'روز' },
      { item: 'برنج گیلان در بازار قیصریه', unitAmount: 6, unit: 'کیلوگرم' },
    ],
    hotspots: [
      {
        id: 'abbasi-nastaliq',
        side: 'reverse',
        x: 50,
        y: 48,
        label: 'نستعلیقِ مکتب اصفهان',
        detail: 'در زمان شاه عباس، خط نستعلیق با ظرافتی کم‌نظیر بر سکه نشست و نام «عباسی» از خلیج فارس تا قفقاز به واحد معتبر دادوستد تبدیل شد.',
      },
      {
        id: 'abbasi-mint',
        side: 'reverse',
        x: 50,
        y: 74,
        label: 'ضرب اصفهان و سال قمری',
        detail: 'پس از انتقال پایتخت به اصفهان، ضرابخانهٔ اصفهان در بازار قیصریه به قلب مالی تجارت ابریشم و کاروانسراهای شاهی تبدیل شد.',
      },
    ],
    historicalEvidence: 'سفرنامه‌های شاردن و تاورنیه گزارش می‌دهند که عباسی اصفهان به‌دلیل خلوص بالای نقره در هند و عثمانی نیز خریدار داشت و حتی با ارزش بالاتر معامله می‌شد.',
    philosophicalReading: 'تا زمانی که شاه عباس امنیت کاروانسراها و آزادی بازرگانان جلفا و اصفهان را پاس داشت، عباسی ارزی پرآوازه بود؛ اما انحصار دولتی ابریشم و کسری بودجهٔ پسین به خروج نقره از کشور انجامید.',
    modernMeaning: 'اقتصاد صادراتی به رقابت باز و امنیت سرمایه نیاز دارد؛ انحصار دولتی حتی در عصر شکوه معماری نیز به فرار سرمایه منجر می‌شود.',
    sources: ['شاردن، سفرنامهٔ شاردن (بخش پول و ضرابخانه)', 'Matthee, R. (1999), The Politics of Trade in Safavid Iran'],
  },
  {
    id: 'afsharid-naderi-nader',
    name: 'نادری نقرهٔ افشاری (نادرشاه)',
    subtitle: 'سکهٔ سنگین ده‌شاهیِ هم‌وزن روپیهٔ هند با بیت شعر فارسی',
    dynastyName: 'افشاریان',
    dynastySlug: 'afsharids',
    rulerName: 'نادرشاه افشار',
    eraGroup: 'early-modern',
    periodLabel: '۱۷۳۶ تا ۱۷۴۷ میلادی (۱۱۴۸ تا ۱۱۶۰ ه.ق.)',
    yearNumeric: 1740,
    dateCertainty: 'exact',
    metal: 'silver',
    metalLabel: 'نقرهٔ سنگین (هم‌وزن روپیه)',
    weightGrams: 11.5,
    purityPercent: 95,
    diameterMm: 25,
    mintCity: 'مشهد مقدس، اصفهان و تبریز',
    scriptName: 'نستعلیقِ منظوم (شعر فارسی)',
    obverseMotif: 'nastaliq-cartouche',
    reverseMotif: 'imperial-tughra',
    obverseSummary: 'بیت فارسی در ستایش نادرشاه به خط نستعلیق متراکم و خوش‌تراش',
    reverseSummary: 'عبارت «ضرب ارض اقدس مشهد» (یا اصفهان) با سال قمری و نقش گل‌وبوته',
    inscriptionText: 'هست سلطان بر سلاطین جهان / شاه شاهان نادر صاحب‌قران',
    inscriptionTranslation: 'نخستین موج گستردهٔ ضرب ابیات کامل فارسی بر سکه‌های شاهی ایران',
    historicalPurchasingPower: 'برابر ۱۰ شاهی (معادل یک روپیهٔ نقرهٔ هند) برای تسهیل بازرگانی میان ایران، خراسان و شبه‌قارهٔ هند',
    basketExamples: [
      { item: 'گندم در بازار مشهد', unitAmount: 20, unit: 'کیلوگرم' },
      { item: 'مزد سرباز یا صنعتگر', unitAmount: 5, unit: 'روز' },
    ],
    hotspots: [
      {
        id: 'naderi-poem',
        side: 'obverse',
        x: 50,
        y: 50,
        label: 'بیت فارسی روی سکه',
        detail: 'روی سکهٔ نادری بیت کامل فارسی «هست سلطان بر سلاطین جهان / شاه شاهان نادر صاحب‌قران» به خط نستعلیق نقش بسته است.',
      },
      {
        id: 'naderi-rupee',
        side: 'reverse',
        x: 50,
        y: 66,
        label: 'هم‌وزنی با روپیهٔ هند (۱۱٫۵ گرم)',
        detail: 'نادرشاه برای رونق بازرگانی میان خراسان و هند، سکهٔ نقرهٔ «نادری» را دقیقاً هم‌وزن روپیهٔ رایج شبه‌قاره ضرب کرد.',
      },
    ],
    historicalEvidence: 'ضرابخانه‌های مشهد، اصفهان، شیراز و قندهار هزاران سکهٔ نادری با وزن استاندارد ۱۱٫۵ گرم ضرب کردند که از نظر خط نستعلیق و وزنِ دقیق در میان سکه‌های سدهٔ هجدهم شاخص‌اند.',
    philosophicalReading: 'هم‌وزن کردن سکه با روپیه تجارت مرزی را آسان کرد، اما مالیات‌های سنگینِ پایان دورهٔ نادر نشان داد بی‌ثباتی مالکیت خصوصی حتی با خزانهٔ پر از غنیمت هم به فرسایش اقتصاد می‌انجامد.',
    modernMeaning: 'رفاه پایدار نه از غنیمت و مالیاتِ فرساینده، بلکه از تولید، امنیت مالکیت و تجارت آرام به دست می‌آید.',
    sources: ['Album, S. (2011), Checklist of Islamic Coins (Afsharids)', 'استرآبادی، جهانگشای نادری'],
  },
  {
    id: 'qajar-toman-naser',
    name: 'تومان طلای قاجاری (ضرابخانهٔ مدرن تهران)',
    subtitle: 'نخستین سکهٔ ماشینیِ دندانه‌دار ایران با چهرهٔ شاه و نشان شیر و خورشید',
    dynastyName: 'قاجاریان',
    dynastySlug: 'qajars',
    rulerName: 'ناصرالدین‌شاه قاجار',
    eraGroup: 'early-modern',
    periodLabel: '۱۸۷۷ تا ۱۸۹۶ میلادی (۱۲۹۴ تا ۱۳۱۳ ه.ق.)',
    yearNumeric: 1880,
    dateCertainty: 'exact',
    metal: 'gold',
    metalLabel: 'طلای عیار ۹۰۰ (ماشینی)',
    weightGrams: 2.87,
    purityPercent: 90,
    diameterMm: 18,
    mintCity: 'دارالضرب مدرن تهران',
    scriptName: 'نستعلیقِ قالبیِ ماشینی',
    obverseMotif: 'lion-sun',
    reverseMotif: 'imperial-tughra',
    obverseSummary: 'نشان شیر و خورشید با شمشیر در میان تاج کیانی و دو شاخهٔ برگ بلوط و زیتون',
    reverseSummary: 'نام و لقب ناصرالدین‌شاه قاجار و عبارت «یک تومان» با حاشیهٔ دندانه‌دار ضدتقلب',
    inscriptionText: 'السلطان ناصرالدین‌شاه قاجار — یک تومان — طهران',
    inscriptionTranslation: 'سکهٔ طلای ماشینی ضرب ضرابخانهٔ مرکزی تهران با لبهٔ دندانه‌دار',
    historicalPurchasingPower: 'برابر ۱۰ قران نقره (۱۰٬۰۰۰ دینار)؛ دستمزد حدود یک تا دو هفته کارگر شهری در تهرانِ اواخر سدهٔ نوزدهم',
    basketExamples: [
      { item: 'قران نقرهٔ رایج بازار تهران', unitAmount: 10, unit: 'قران' },
      { item: 'مزد کارگر ساختمانی در تهران', unitAmount: 10, unit: 'روز' },
    ],
    hotspots: [
      {
        id: 'qajar-lion',
        side: 'obverse',
        x: 50,
        y: 52,
        label: 'نشان شیر و خورشید و تاج کیانی',
        detail: 'پس از تأسیس ضرابخانهٔ مدرن تهران در ۱۲۹۴ ه.ق.، ضرب چکش‌کاری سنتی پایان یافت و طرح دقیق شیر و خورشید با دستگاه پرس بخار ضرب شد.',
      },
      {
        id: 'qajar-edge',
        side: 'reverse',
        x: 84,
        y: 50,
        label: 'لبهٔ دندانه‌دار ضدبرش',
        detail: 'دندانه‌دار کردن لبهٔ سکه مانع تراشیدن لبه‌های طلا توسط جاعلان می‌شد و وزن یکنواخت تومان را حفظ می‌کرد.',
      },
    ],
    historicalEvidence: 'در سال ۱۲۹۴ ه.ق. (۱۸۷۷ م.) همهٔ ضرابخانه‌های محلی تعطیل و ضرب سکه در ضرابخانهٔ ماشینی تهران متمرکز شد؛ تومان طلا با وزن ۲٫۸۷ گرم و عیار ۹۰۰ ضرب گردید.',
    philosophicalReading: 'فناوری جدید ضرب سکه تقلب فیزیکی را کم کرد، اما کاهش جهانی بهای نقره و کسری بودجهٔ دربار نشان داد بدون انضباط مالی و قانونِ محدودکنندهٔ قدرت، فناوری به‌تنهایی جلوی افت ارزش پول را نمی‌گیرد.',
    modernMeaning: 'نوین‌سازی ابزارهای مالی فقط زمانی به ثبات اقتصادی می‌رسد که با پاسخ‌گویی قانونی و محدودیت در خلق پول همراه باشد.',
    sources: ['Matthee, R., Floor, W., & Clawson, P. (2013), The Monetary History of Iran (Qajar Reform)', 'آدمیت، فریدون، اندیشهٔ ترقی و حکومت قانون'],
  },
]
