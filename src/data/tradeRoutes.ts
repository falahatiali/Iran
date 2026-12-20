/* Sourced historical trade and royal routes simulator («شبیه‌ساز سفر در راه شاهی و جادهٔ ابریشم»).
 * Three documented corridors with real stops, caravanserais, distances in farsang & km, royal courier vs. caravan speeds,
 * traded goods, customs/tolls, and primary traveler quotes. */

export type TradeRouteId = 'royal-road' | 'khorasan-silk' | 'safavid-spice'
export type TravelMode = 'chapar' | 'caravan'

export interface RouteStop {
  id: string
  name: string
  modernRegion: string
  kmFromStart: number
  farsangFromStart: number
  /** Stylized coordinates on an 820×320 SVG map. */
  x: number
  y: number
  caravanserai: string
  goods: readonly string[]
  note: string
}

export interface TradeRoute {
  id: TradeRouteId
  title: string
  era: string
  subtitle: string
  totalKm: number
  totalFarsang: number
  /** Average km/day for royal courier (چاپار) and commercial caravan (کاروان). */
  chaparKmPerDay: number
  caravanKmPerDay: number
  stationsSummary: string
  tollNote: string
  accentColor: string
  quote: {
    text: string
    author: string
    work: string
  }
  sources: readonly string[]
  stops: readonly RouteStop[]
}

export interface JourneyCalculation {
  route: TradeRoute
  from: RouteStop
  to: RouteStop
  reversed: boolean
  distanceKm: number
  distanceFarsang: number
  estimatedDays: number
  stopsPassed: readonly RouteStop[]
  goodsEncountered: readonly string[]
  mode: TravelMode
}

export const TRADE_ROUTES: readonly TradeRoute[] = [
  {
    id: 'royal-road',
    title: 'راه شاهی هخامنشی',
    era: 'سدهٔ ۵ پ.م. (داریوش بزرگ)',
    subtitle: 'از شوش و تخت‌جمشید تا سارد در کرانهٔ دریای اژه؛ ستون فقرات پست چاپاری جهان باستان',
    totalKm: 2699,
    totalFarsang: 450,
    chaparKmPerDay: 300,
    caravanKmPerDay: 30,
    stationsSummary: '۱۱۱ ایستگاه چاپار سلطنتی (انگارئیون) با اسب‌های تازه‌نفس و نگهبانان مسلح',
    tollNote: 'چاپارهای دارای مهر شاهی (هالمی) از عوارض معاف بودند و جیرهٔ رایگان از انبارهای شاهی می‌گرفتند؛ کاروان‌های بازرگانی در گذرگاه‌ها و پل‌های رودخانه‌ای باج (راهداری) می‌پرداختند.',
    accentColor: '#d9b45a',
    quote: {
      text: 'نه برف، نه باران، نه گرما و نه تاریکی شب، هیچ‌یک این پیک‌ها را از به انجام رساندن شتابان مأموریتشان باز نمی‌دارد.',
      author: 'هرودوت',
      work: 'تاریخ هرودوت، کتاب هشتم، بند ۹۸ (و شرح ۱۱۱ ایستگاه در کتاب پنجم، بند ۵۲–۵۴)',
    },
    sources: [
      'هرودوت، تاریخ (کتاب پنجم، ۵۲–۵۴ و کتاب هشتم، ۹۸)',
      'Pierre Briant, From Cyrus to Alexander: A History of the Persian Empire (2002)',
      'Encyclopaedia Iranica, «Roads i. Pre-Islamic Iran»',
    ],
    stops: [
      {
        id: 'persepolis',
        name: 'تخت‌جمشید (پارسه)',
        modernRegion: 'فارس',
        kmFromStart: 0,
        farsangFromStart: 0,
        x: 730,
        y: 255,
        caravanserai: 'دیوان راه و ایستگاه‌های شاهی پارسه',
        goods: ['شراب پارس', 'سنگ مرمر و کنده کاری', 'پارچه‌های شاهی'],
        note: 'الواح باروی تخت‌جمشید ده‌ها سند جیرهٔ سفر برای پیک‌ها و کاروان‌های رهسپار شوش و سارد را ثبت کرده‌اند.',
      },
      {
        id: 'susa',
        name: 'شوش',
        modernRegion: 'خوزستان',
        kmFromStart: 520,
        farsangFromStart: 87,
        x: 615,
        y: 235,
        caravanserai: 'پایتخت زمستانی و مبدأ رسمی راه شاهی در گزارش هرودوت',
        goods: ['پارچهٔ کتانی خوزستان', 'ادویهٔ خلیج فارس', 'مُهرهای دیوانی'],
        note: 'از شوش راه شاهی به سوی شمال غرب و میان‌رودان می‌پیچید و از چهار رودخانهٔ بزرگ با قایق و پل می‌گذشت.',
      },
      {
        id: 'ecbatana',
        name: 'هگمتانه (همدان)',
        modernRegion: 'همدان',
        kmFromStart: 920,
        farsangFromStart: 153,
        x: 520,
        y: 165,
        caravanserai: 'چهارراه کوهستانی زاگرس و خزانهٔ تابستانی',
        goods: ['اسب‌های نیسایی', 'زعفران الوند', 'فلزات زاگرس'],
        note: 'تلاقی‌گاه راه شاهی با جادهٔ بزرگ خراسان و سرزمین ماد؛ پروراندن اسب‌های تیزتک نیسایی برای چاپارخانه.',
      },
      {
        id: 'nineveh',
        name: 'نینوا / اربیل',
        modernRegion: 'شمال میان‌رودان',
        kmFromStart: 1450,
        farsangFromStart: 242,
        x: 395,
        y: 148,
        caravanserai: 'گذرگاه دجله و ایستگاه‌های مرزی آشور',
        goods: ['غلات میان‌رودان', 'قیر و نفت خام', 'خرما و پشم'],
        note: 'کاروان‌ها در این بخش از کنار رود دجله می‌گذشتند و پس از گذر از فرات وارد فلات آناتولی می‌شدند.',
      },
      {
        id: 'pteria',
        name: 'پتِریا / هالیس (کاپادوکیه)',
        modernRegion: 'مرکز آناتولی',
        kmFromStart: 2150,
        farsangFromStart: 358,
        x: 235,
        y: 122,
        caravanserai: 'دروازهٔ رود هالیس (قزل‌ایرماق) با پادگان شاهی',
        goods: ['آهن آناتولی', 'پشم و پارچهٔ رنگی', 'مفرغ'],
        note: 'هرودوت به دروازهٔ مستحکم و نگهبانی شدید بر پل رود هالیس اشاره می‌کند که همهٔ مسافران از آن می‌گذشتند.',
      },
      {
        id: 'sardis',
        name: 'سارد (پایتخت لیدیه)',
        modernRegion: 'غرب آناتولی',
        kmFromStart: 2699,
        farsangFromStart: 450,
        x: 92,
        y: 145,
        caravanserai: 'ارگ ساتراپ‌نشین سارد و ضرابخانهٔ طلا',
        goods: ['طلای رود پاکتولوس', 'روغن زیتون و سفال یونانی', 'عطرهای مدیترانه'],
        note: 'چاپار سلطنتی این مسافت را در حدود ۷ تا ۹ روز می‌پیمود، حال آنکه کاروان پیاده حدود ۹۰ روز در راه بود.',
      },
    ],
  },
  {
    id: 'khorasan-silk',
    title: 'شاخهٔ خراسانی جادهٔ ابریشم',
    era: 'اشکانی و ساسانی تا سامانی و سلجوقی',
    subtitle: 'از ری و دامغان تا نیشابور، مرو، بخارا و سمرقند؛ پل زرین ایران و چین',
    totalKm: 1620,
    totalFarsang: 270,
    chaparKmPerDay: 140,
    caravanKmPerDay: 32,
    stationsSummary: 'رباط‌های بزرگ آجری و سنگی در هر ۵ تا ۶ فرسنگ (حدود ۳۰ تا ۳۵ کیلومتر) مانند رباط شرف و رباط ملک',
    tollNote: 'راهداران و محتسبان در دروازهٔ شهرها عوارض گمرکی (تمغا و عشور) دریافت می‌کردند و در برابر آن امنیت کاروان‌ها را در دشت‌های خراسان تضمین می‌کردند.',
    accentColor: '#2ec4b6',
    quote: {
      text: 'این رباط‌ها چنان استوار و آراسته‌اند که گویی کاخ‌هایی برای پادشاهان در دل بیابان ساخته‌اند تا کاروانیان در سرمای زمستان و گرمای تابستان در امان باشند.',
      author: 'ابن‌بطوطه (و توصیف جغرافی‌دانان سدهٔ ۴ تا ۸ ه.ق.)',
      work: 'سفرنامهٔ ابن‌بطوطه؛ المسالک و الممالک اصطخری',
    },
    sources: [
      'اصطخری، المسالک و الممالک',
      'ابن‌بطوطه، سفرنامه',
      'Richard Frye, The Heritage of Central Asia; Encyclopaedia Iranica, «Khorasan Road»',
    ],
    stops: [
      {
        id: 'ray',
        name: 'ری (راگا)',
        modernRegion: 'جنوب تهران امروز',
        kmFromStart: 0,
        farsangFromStart: 0,
        x: 105,
        y: 215,
        caravanserai: 'کاروان‌سراهای دروازهٔ خراسان در ری',
        goods: ['سفال لعاب‌دار ری', 'پارچهٔ پنبه‌ای', 'کتاب و نسخه‌های خطی'],
        note: 'مهم‌ترین کانون پیوند غرب ایران با جادهٔ بزرگ خراسان و سرآغاز مسیر کاروان‌های شرق.',
      },
      {
        id: 'damghan',
        name: 'دامغان (صددروازه / هکاتوم‌پیلوس)',
        modernRegion: 'سمنان',
        kmFromStart: 340,
        farsangFromStart: 57,
        x: 230,
        y: 192,
        caravanserai: 'رباط‌های حاشیهٔ کویر (آهوان و قصر بهرام در شاخهٔ جنوبی)',
        goods: ['پسته و بادام قومس', 'سیب و خشکبار', 'پارچه‌های پشمی'],
        note: 'پایتخت کهن اشکانیان در گذرگاه باریک میان البرز و کویر؛ ایستگاه کلیدی تأمین آب کاروان‌ها.',
      },
      {
        id: 'nishapur',
        name: 'نیشابور',
        modernRegion: 'خراسان رضوی',
        kmFromStart: 760,
        farsangFromStart: 127,
        x: 390,
        y: 175,
        caravanserai: 'رباط شرف (در مسیر نیشابور به سرخس و مرو)',
        goods: ['فیروزهٔ نیشابور', 'سفال کتیبه‌دار سامانی', 'زعفران و ریواس'],
        note: 'از پرجمعیت‌ترین و ثروتمندترین شهرهای جهان در سدهٔ چهارم هجری و مرکز تجارت فیروزه و سفال.',
      },
      {
        id: 'merv',
        name: 'مرو شاهجان',
        modernRegion: 'خراسان بزرگ (ترکمنستان امروز)',
        kmFromStart: 1120,
        farsangFromStart: 187,
        x: 525,
        y: 155,
        caravanserai: 'کاروان‌سراهای واحهٔ مرغاب و کتابخانه‌های بزرگ مرو',
        goods: ['ابریشم خام', 'پارچهٔ مرغوب مروی', 'خربزهٔ خشک‌شده و شکر'],
        note: 'واحهٔ سرسبز مرو پایتخت شرقی سلجوقیان و یکی از بزرگ‌ترین مراکز علمی و بازرگانی جادهٔ ابریشم بود.',
      },
      {
        id: 'bukhara',
        name: 'بخارا',
        modernRegion: 'ماوراءالنهر (ازبکستان امروز)',
        kmFromStart: 1380,
        farsangFromStart: 230,
        x: 635,
        y: 135,
        caravanserai: 'رباط ملک (سدهٔ پنجم هجری)',
        goods: ['قالی و زربفت بخارا', 'پوست قراقرول', 'عطر و ادویه'],
        note: 'پایتخت سامانیان و کانون شکوفایی زبان فارسی دری؛ پس از گذر از رود آمودریا (جیحون).',
      },
      {
        id: 'samarkand',
        name: 'سمرقند',
        modernRegion: 'ماوراءالنهر (ازبکستان امروز)',
        kmFromStart: 1620,
        farsangFromStart: 270,
        x: 745,
        y: 120,
        caravanserai: 'بازارها و تیمچه‌های سغدی و تیموری سمرقند',
        goods: ['کاغذ سمرقندی', 'ابریشم چین', 'لاجورد بدخشان', 'مس و جواهر'],
        note: 'کاغذ سمرقند که از سدهٔ هشتم میلادی در اینجا تولید می‌شد، صنعت کتاب‌سازی سراسر جهان اسلام و اروپا را دگرگون کرد.',
      },
    ],
  },
  {
    id: 'safavid-spice',
    title: 'راه ابریشم و ادویهٔ صفوی',
    era: 'سدهٔ ۱۷ میلادی (شاه عباس بزرگ)',
    subtitle: 'از تبریز و قزوین تا کاشان، اصفهان، یزد، لار و بندرعباس؛ اتصال دریای خزر و عثمانی به خلیج فارس',
    totalKm: 1890,
    totalFarsang: 315,
    chaparKmPerDay: 130,
    caravanKmPerDay: 30,
    stationsSummary: 'شبکهٔ کاروان‌سراهای شاه‌عباسی (با حیاط چهارایوانی، آب‌انبار و اصطبل سرپوشیده در هر منزل یک‌روزه)',
    tollNote: 'راهداران صفوی عوارض اندکی برای امنیت راه می‌گرفتند و در صورت سرقت از کاروان در حوزهٔ استحفاظی‌شان، به دستور شاه عباس موظف به جبران خسارت بازرگانان بودند.',
    accentColor: '#e59866',
    quote: {
      text: 'در هیچ سرزمینی مانند ایران به آسایش مسافران نیندیشیده‌اند؛ در پایان هر منزل کاروان‌سرایی پاکیزه و امن با حجره‌های رایگان برای همهٔ مسافران آماده است.',
      author: 'ژان شاردن',
      work: 'سفرنامهٔ شاردن (مشاهدات سال‌های ۱۶۶۵ تا ۱۶۷۷ میلادی)',
    },
    sources: [
      'سفرنامهٔ ژان شاردن؛ سفرنامهٔ ژان باتیست تاورنیه',
      'Maxim Siroux, Caravansérails d’Iran (1949)',
      'Rudi Matthee, The Politics of Trade in Safavid Iran (1999)',
    ],
    stops: [
      {
        id: 'tabriz',
        name: 'تبریز',
        modernRegion: 'آذربایجان شرقی',
        kmFromStart: 0,
        farsangFromStart: 0,
        x: 105,
        y: 95,
        caravanserai: 'بازار بزرگ تبریز و کاروان‌سراهای مرزی',
        goods: ['ابریشم خام گیلان و شروان', 'چرم و قالی آذربایجان', 'ماهوت اروپایی'],
        note: 'دروازهٔ بزرگ تجارت ایران با عثمانی، ترابزون و بازارهای مدیترانه.',
      },
      {
        id: 'qazvin',
        name: 'قزوین',
        modernRegion: 'قزوین',
        kmFromStart: 470,
        farsangFromStart: 78,
        x: 225,
        y: 128,
        caravanserai: 'سرای سعدالسلطنه (دورهٔ متأخر) و کاروان‌سراهای صفوی قزوین',
        goods: ['پسته و کشمش قزوین', 'ابریشم گیلان', 'صابون و خشکبار'],
        note: 'پایتخت پیشین صفویان و نقطهٔ پیوند راه گیلان (ابریشم) با شاهراه مرکزی ایران.',
      },
      {
        id: 'kashan',
        name: 'کاشان',
        modernRegion: 'اصفهان',
        kmFromStart: 780,
        farsangFromStart: 130,
        x: 345,
        y: 165,
        caravanserai: 'کاروان‌سرای شاه‌عباسی مرنجاب و امین‌آباد',
        goods: ['مخمل و زربفت کاشان', 'گلاب قمصر', 'ظروف مسی و کاشی'],
        note: 'قلب نساجی ابریشم و مخمل‌بافی ایران صفوی که پارچه‌هایش تا دربارهای اروپا صادر می‌شد.',
      },
      {
        id: 'isfahan',
        name: 'اصفهان',
        modernRegion: 'اصفهان',
        kmFromStart: 990,
        farsangFromStart: 165,
        x: 435,
        y: 192,
        caravanserai: 'کاروان‌سرای مادرشاه و سرای جلفای نو',
        goods: ['ابریشم سلطنتی', 'قلمکار و مینیاتور', 'فولاد و صنایع دستی'],
        note: 'پایتخت باشکوه شاه عباس با بیش از نیم میلیون جمعیت و بازرگانان ارمنی، هندی، هلندی و انگلیسی.',
      },
      {
        id: 'yazd',
        name: 'یزد',
        modernRegion: 'یزد',
        kmFromStart: 1300,
        farsangFromStart: 217,
        x: 560,
        y: 210,
        caravanserai: 'کاروان‌سرای زین‌الدین (مدور و منحصربه‌فرد) و میبد',
        goods: ['ترمه و شعربافی یزد', 'مسگری و شیرینی', 'حنا و روناس'],
        note: 'شهر کاروان‌سراها و آب‌انبارها در قلب کویر؛ پیونددهندهٔ اصفهان به کرمان و بندرهای جنوب.',
      },
      {
        id: 'lar',
        name: 'لار',
        modernRegion: 'جنوب فارس',
        kmFromStart: 1690,
        farsangFromStart: 282,
        x: 665,
        y: 258,
        caravanserai: 'بازار قیصریهٔ لار و آب‌انبارهای برکه',
        goods: ['سکهٔ لارین (نقرهٔ سیمی)', 'توتون و خرما', 'پارچهٔ هندی'],
        note: 'سکهٔ نقرهٔ مشهور «لارین» در سراسر خلیج فارس و اقیانوس هند برای تجارت دریایی رواج داشت.',
      },
      {
        id: 'bandar-abbas',
        name: 'بندرعباس (گمبرون)',
        modernRegion: 'هرمزگان',
        kmFromStart: 1890,
        farsangFromStart: 315,
        x: 748,
        y: 288,
        caravanserai: 'گمرک‌خانهٔ بندرعباس و تجارت‌خانه‌های خلیج فارس',
        goods: ['فلفل و دارچین و هل', 'نیل و پارچهٔ چیت هندی', 'مروارید خلیج فارس'],
        note: 'پس از آزادسازی هرمز در ۱۶۲۲ م.، بندرعباس بزرگ‌ترین دروازهٔ دریایی ایران به هند و اروپا شد.',
      },
    ],
  },
] as const

export function calculateJourney(
  route: TradeRoute,
  fromId: string,
  toId: string,
  mode: TravelMode,
): JourneyCalculation {
  const fromIdxRaw = route.stops.findIndex((s) => s.id === fromId)
  const toIdxRaw = route.stops.findIndex((s) => s.id === toId)
  const fromIdx = fromIdxRaw >= 0 ? fromIdxRaw : 0
  const toIdx = toIdxRaw >= 0 ? toIdxRaw : route.stops.length - 1
  const reversed = fromIdx > toIdx
  const startIdx = Math.min(fromIdx, toIdx)
  const endIdx = Math.max(fromIdx, toIdx)

  const from = route.stops[fromIdx]
  const to = route.stops[toIdx]
  const stopsPassed = reversed
    ? [...route.stops.slice(startIdx, endIdx + 1)].reverse()
    : route.stops.slice(startIdx, endIdx + 1)

  const distanceKm = Math.abs(to.kmFromStart - from.kmFromStart)
  const distanceFarsang = Math.abs(to.farsangFromStart - from.farsangFromStart)
  const speed = mode === 'chapar' ? route.chaparKmPerDay : route.caravanKmPerDay
  const estimatedDays = distanceKm === 0 ? 0 : Math.max(1, Math.round((distanceKm / speed) * 10) / 10)

  const goodsSet = new Set<string>()
  for (const s of stopsPassed) {
    for (const g of s.goods) goodsSet.add(g)
  }

  return {
    route,
    from,
    to,
    reversed,
    distanceKm,
    distanceFarsang,
    estimatedDays,
    stopsPassed,
    goodsEncountered: [...goodsSet],
    mode,
  }
}
