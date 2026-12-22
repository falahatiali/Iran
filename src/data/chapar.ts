/* Data and journey simulator for «چاپارخانه: شبیه‌ساز سفر و پست در تاریخ ایران» (/chapar). */

export interface RouteWaypoint {
  name: string
  kmFromStart: number
  x: number
  y: number
  note: string
}

export interface ChaparRoute {
  id: string
  title: string
  subtitle: string
  eraContext: string
  distanceKm: number
  stationsHistorical: number
  terrainDifficulty: number
  waypoints: readonly RouteWaypoint[]
  historicalAccount: string
  source: string
}

export interface TravelMode {
  id: string
  name: string
  era: string
  kmPerDay: number
  stationSpacingKm: number
  mountLabel: string
  mountsPerStation: number
  waterLitersPerDay: number
  foodKgPerDay: number
  description: string
  accentColor: string
}

export interface JourneySimulation {
  route: ChaparRoute
  mode: TravelMode
  daysExact: number
  wholeDays: number
  remainingHours: number
  formattedDuration: string
  stationsCount: number
  mountsNeeded: number
  waterLiters: number
  foodKg: number
  speedRatioVsModern: number
}

export const CHAPAR_ROUTES: readonly ChaparRoute[] = [
  {
    id: 'royal-road',
    title: 'شوش ← سارد',
    subtitle: 'راه شاهی هخامنشی',
    eraContext: 'هخامنشیان (سدهٔ پنجم پ.م.)',
    distanceKm: 2700,
    stationsHistorical: 111,
    terrainDifficulty: 1.05,
    waypoints: [
      { name: 'شوش', kmFromStart: 0, x: 585, y: 278, note: 'آغازگاه رسمی راه شاهی و کاخ داریوش بزرگ' },
      { name: 'اربلا (اربیل)', kmFromStart: 690, x: 465, y: 215, note: 'گذر از رودهای دجله و زاب با پل‌ها و پادگان‌های مرزی' },
      { name: 'نصیبین', kmFromStart: 1080, x: 375, y: 175, note: 'ایستگاه بزرگ پیوند میان‌رودان شمالی و آناتولی' },
      { name: 'ملطیه (مالاتیا)', kmFromStart: 1580, x: 278, y: 145, note: 'گذرگاه کوهستانی فرات و دروازهٔ فلات آناتولی' },
      { name: 'آنگورا (آنکارا)', kmFromStart: 2150, x: 178, y: 132, note: 'ایستگاه‌های پی‌درپی فلات مرکزی آناتولی' },
      { name: 'سارد (ساردیس)', kmFromStart: 2700, x: 78, y: 155, note: 'پایتخت ساتراپی لیدیه نزدیک دریای اژه' },
    ],
    historicalAccount:
      'هرودوت در کتاب پنجم می‌نویسد کاروان پیاده این راه ۲۷۰۰ کیلومتری را در ۹۰ روز می‌پیمود، اما پیک‌های چاپارخانهٔ داریوش با تعویض پیاپی اسب‌های تازه‌نفس در ۱۱۱ ایستگاه، پیام شاه را در حدود ۷ تا ۹ روز می‌رساندند؛ «نه برف، نه باران، نه گرما و نه تاریکی شب آنان را از انجام وظیفه باز نمی‌داشت.»',
    source: 'هرودوت، تاریخ، کتاب پنجم، بندهای ۵۲ تا ۵۴ و کتاب هشتم، بند ۹۸',
  },
  {
    id: 'khorasan-silk',
    title: 'ری ← نیشابور ← مرو ← سمرقند',
    subtitle: 'شاخهٔ خراسان جادهٔ ابریشم',
    eraContext: 'اشکانی، ساسانی و سامانی',
    distanceKm: 1800,
    stationsHistorical: 64,
    terrainDifficulty: 1.08,
    waypoints: [
      { name: 'ری', kmFromStart: 0, x: 112, y: 238, note: 'چهارراه بزرگ فلات مرکزی و دروازهٔ خراسان' },
      { name: 'دامغان (صددروازه)', kmFromStart: 340, x: 215, y: 218, note: 'حاشیهٔ جنوبی البرز و گذرگاه باستانی قومس' },
      { name: 'نیشابور', kmFromStart: 780, x: 340, y: 196, note: 'شهر فیروزه، کتابخانه‌ها و رباط‌های بزرگ کاروانی' },
      { name: 'مرو', kmFromStart: 1220, x: 452, y: 158, note: 'واحهٔ سرسبز مرغاب و دروازهٔ بیابان قره‌قوم' },
      { name: 'بخارا', kmFromStart: 1540, x: 545, y: 126, note: 'پایتخت سامانیان و بازار نقره و ابریشم' },
      { name: 'سمرقند', kmFromStart: 1800, x: 615, y: 112, note: 'شهر کاغذسازی و پیوندگاه کاروان‌های چین و هند' },
    ],
    historicalAccount:
      'ابن‌خردادبه در «المسالک و الممالک» منزل‌به‌منزلِ شاهراه خراسان را با فاصلهٔ دقیق به فرسنگ و ایستگاه‌های برید (پست دولتی) ثبت کرده است. رباط شرف و ده‌ها کاروانسرای بین‌راهی، آب و امنیت بازرگانان را در دل کویر تضمین می‌کردند.',
    source: 'ابن‌خردادبه، المسالک و الممالک؛ والری هانسن، جادهٔ ابریشم',
  },
  {
    id: 'safavid-gulf',
    title: 'اصفهان ← شیراز ← بندرعباس',
    subtitle: 'مسیر بازرگانی صفوی تا خلیج فارس',
    eraContext: 'صفویان (سدهٔ هفدهم میلادی)',
    distanceKm: 1050,
    stationsHistorical: 38,
    terrainDifficulty: 1.1,
    waypoints: [
      { name: 'اصفهان', kmFromStart: 0, x: 185, y: 105, note: 'میدان نقش جهان و کاروانسرای شاهی' },
      { name: 'ایزدخواست', kmFromStart: 140, x: 235, y: 152, note: 'کاروانسرای شاه‌عباسی و دژ کهن بر صخره' },
      { name: 'شیراز', kmFromStart: 485, x: 325, y: 218, note: 'توقف‌گاه بزرگ کاروان‌های ابریشم و ادویه' },
      { name: 'لار', kmFromStart: 790, x: 445, y: 266, note: 'قیصریهٔ لار و آب‌انبارهای سرپوشیدهٔ جنوب' },
      { name: 'بندرعباس (گمبرون)', kmFromStart: 1050, x: 575, y: 295, note: 'دروازهٔ دریایی ایران به اقیانوس هند و اروپا' },
    ],
    historicalAccount:
      'در عصر شاه عباس یکم، زنجیرهٔ کاروانسراهای شاه‌عباسی به فاصلهٔ هر یک روز راه (حدود ۳۰ کیلومتر) با آب‌انبار، اصطبل و حجره‌های رایگان ساخته شد تا کاروان‌های ابریشم از اصفهان تا بندرعباس با ایمنی کامل سفر کنند.',
    source: 'ژان شاردن، سفرنامه؛ ماکسیم سیرو، کاروانسراهای ایران',
  },
  {
    id: 'tabriz-isfahan',
    title: 'تبریز ← قزوین ← ری ← اصفهان',
    subtitle: 'مسیر شاهی و کاروانی شمال‌غرب به مرکز',
    eraContext: 'ایلخانی، صفوی و قاجار',
    distanceKm: 980,
    stationsHistorical: 34,
    terrainDifficulty: 1.04,
    waypoints: [
      { name: 'تبریز', kmFromStart: 0, x: 112, y: 112, note: 'بازار بزرگ تبریز و دروازهٔ تجارت با اروپا' },
      { name: 'سلطانیه (زنجان)', kmFromStart: 310, x: 245, y: 148, note: 'گنبد سلطانیه و ییلاق کاروان‌های شاهی' },
      { name: 'قزوین', kmFromStart: 460, x: 345, y: 168, note: 'کاروانسرای سعدالسلطنه و پایتخت میانی صفوی' },
      { name: 'ری و قم', kmFromStart: 690, x: 455, y: 215, note: 'رباط کریم و کاروانسرای دیر گچین (مادر کاروانسراها)' },
      { name: 'اصفهان', kmFromStart: 980, x: 578, y: 278, note: 'مقصد نهایی در قلب فلات مرکزی ایران' },
    ],
    historicalAccount:
      'این محور مهم‌ترین جادهٔ ارتباطی میان بازارهای اروپا، قفقاز و پایتخت‌های مرکزی ایران بود و کاروانسراهای ماندگاری چون دیر گچین و سعدالسلطنه در طول آن بنا شدند.',
    source: 'ویلم فلور، اقتصاد صفوی؛ یونسکو، پروندهٔ جهانی کاروانسراهای ایران (۲۰۲۳)',
  },
  {
    id: 'sasanian-plateau',
    title: 'تیسفون ← هگمتانه ← ری',
    subtitle: 'مسیر ساسانی از پایتخت زمستانی تا فلات',
    eraContext: 'ساسانیان (سدهٔ سوم تا هفتم میلادی)',
    distanceKm: 760,
    stationsHistorical: 28,
    terrainDifficulty: 1.12,
    waypoints: [
      { name: 'تیسفون', kmFromStart: 0, x: 118, y: 258, note: 'ایوان مدائن و دربار زمستانی شاهنشاهان ساسانی' },
      { name: 'قصر شیرین', kmFromStart: 205, x: 245, y: 222, note: 'عمارت خسرو و دروازهٔ صعود به زاگرس' },
      { name: 'کرمانشاه و بیستون', kmFromStart: 370, x: 358, y: 196, note: 'طاق بستان، پل‌های ساسانی و گذرگاه تاریخی بیستون' },
      { name: 'هگمتانه (همدان)', kmFromStart: 545, x: 465, y: 174, note: 'پایتخت تابستانی در دامنهٔ الوند' },
      { name: 'ری', kmFromStart: 760, x: 585, y: 158, note: 'مرکز نظامی و اداری فلات مرکزی' },
    ],
    historicalAccount:
      'در بهار، دربار و دیوان ساسانی از گرمای میان‌رودان از گردنهٔ پاتاق و بیستون بالا می‌آمد و به هوای خنک هگمتانه و فلات می‌رسید. پل‌های سنگی و سنگفرش‌های ساسانی در امتداد این راه هنوز پابرجایند.',
    source: 'آرتور کریستن‌سن، ایران در زمان ساسانیان',
  },
  {
    id: 'desert-caravanserai',
    title: 'یزد ← کرمان ← بم ← جیرفت',
    subtitle: 'مسیر کویری و کاروانسراهای جنوب‌شرق',
    eraContext: 'از ساسانی تا صفوی و قاجار',
    distanceKm: 620,
    stationsHistorical: 22,
    terrainDifficulty: 1.15,
    waypoints: [
      { name: 'یزد', kmFromStart: 0, x: 125, y: 132, note: 'شهر بادگیرها، قنات‌ها و کاروانسرای زین‌الدین' },
      { name: 'رفسنجان', kmFromStart: 240, x: 275, y: 185, note: 'ایستگاه حاشیهٔ کویر و آب‌انبارهای کاروانی' },
      { name: 'کرمان', kmFromStart: 365, x: 378, y: 215, note: 'مجموعهٔ گنجعلی‌خان و بازار بزرگ ادویه و شال' },
      { name: 'بم', kmFromStart: 515, x: 495, y: 252, note: 'ارگ تاریخی بم، دژ و کاروانسرای دروازهٔ سیستان' },
      { name: 'جیرفت', kmFromStart: 620, x: 585, y: 292, note: 'دشت حاصلخیز هلیل‌رود و پیوندگاه دریای مکران' },
    ],
    historicalAccount:
      'سفر در حاشیهٔ کویر لوت بدون مهندسی قنات، آب‌انبار و کاروانسراهای دژمانند (همچون رباط زین‌الدین و گنجعلی‌خان) ناممکن بود. این مسیر شریان بازرگانی ایران مرکزی با هند و دریای عمان بود.',
    source: 'مارکوپولو، سفرنامه؛ پروندهٔ جهانی کاروانسراهای ایران (یونسکو)',
  },
] as const

export const TRAVEL_MODES: readonly TravelMode[] = [
  {
    id: 'achaemenid-chapar',
    name: 'پیک چاپاری هخامنشی',
    era: '۵۰۰ پ.م.',
    kmPerDay: 300,
    stationSpacingKm: 25,
    mountLabel: 'اسب تازه‌نفس چاپاری',
    mountsPerStation: 1,
    waterLitersPerDay: 4,
    foodKgPerDay: 1.5,
    description: 'تازش شبانه‌روزی با تعویض اسب و پیک در هر چاپارخانه؛ سریع‌ترین نظام پستی جهان باستان.',
    accentColor: '#d9b45a',
  },
  {
    id: 'silk-caravan',
    name: 'کاروان شتر جادهٔ ابریشم',
    era: 'باستان تا میانه',
    kmPerDay: 32,
    stationSpacingKm: 32,
    mountLabel: 'شتر بارکش دوکوهانه',
    mountsPerStation: 0,
    waterLitersPerDay: 22,
    foodKgPerDay: 8,
    description: 'حرکت آرام و مطمئن کاروان بازرگانی با بار ابریشم و ادویه، همراه با شب‌مانی در کاروانسراها.',
    accentColor: '#2ec4b6',
  },
  {
    id: 'safavid-caravan',
    name: 'کاروان اسب و قاطر صفوی',
    era: 'سدهٔ ۱۷ م.',
    kmPerDay: 45,
    stationSpacingKm: 30,
    mountLabel: 'اسب و قاطر بارکش',
    mountsPerStation: 0,
    waterLitersPerDay: 18,
    foodKgPerDay: 6.5,
    description: 'سفر تجاری در شبکهٔ امن کاروانسراهای شاه‌عباسی با تدارکات منظم در طول شاهراه‌ها.',
    accentColor: '#f2d68b',
  },
  {
    id: 'qajar-coach',
    name: 'کالسکه و چاپار قاجاری',
    era: 'سدهٔ ۱۹ م.',
    kmPerDay: 75,
    stationSpacingKm: 35,
    mountLabel: 'اسب کالسکه و چاپار',
    mountsPerStation: 2,
    waterLitersPerDay: 12,
    foodKgPerDay: 4,
    description: 'سامانهٔ چاپارخانه‌های اصلاح‌شدهٔ دوران امیرکبیر و دلیجان‌های پستی جاده‌های شوسه.',
    accentColor: '#a78bfa',
  },
  {
    id: 'modern',
    name: 'قطار و پرواز امروزی',
    era: 'امروز',
    kmPerDay: 900,
    stationSpacingKm: 450,
    mountLabel: 'وسیلهٔ نقلیهٔ مدرن',
    mountsPerStation: 0,
    waterLitersPerDay: 2,
    foodKgPerDay: 1,
    description: 'مقایسهٔ زنده با سفر ریلی و هوایی امروزی برای درک شگفتی سرعت چاپار هخامنشی.',
    accentColor: '#38bdf8',
  },
] as const

export function simulateJourney(route: ChaparRoute, mode: TravelMode): JourneySimulation {
  const effectiveSpeed = mode.id === 'modern' ? mode.kmPerDay : mode.kmPerDay / route.terrainDifficulty
  const daysExact = route.distanceKm / effectiveSpeed
  const totalHours = Math.max(1, Math.round(daysExact * 24))
  const wholeDays = Math.floor(totalHours / 24)
  const remainingHours = totalHours % 24

  const stationsCount =
    mode.id === 'achaemenid-chapar'
      ? route.stationsHistorical
      : Math.max(1, Math.round(route.distanceKm / mode.stationSpacingKm))

  const mountsNeeded =
    mode.mountsPerStation > 0
      ? stationsCount * mode.mountsPerStation
      : mode.id === 'modern'
        ? 1
        : Math.max(2, Math.round(route.distanceKm / 300) + 2)

  const waterLiters = Math.max(2, Math.round(daysExact * mode.waterLitersPerDay))
  const foodKg = Math.max(1, Math.round(daysExact * mode.foodKgPerDay))

  const modernDays = route.distanceKm / 900
  const speedRatioVsModern = Number((daysExact / modernDays).toFixed(1))

  const formattedDuration =
    wholeDays === 0
      ? `${remainingHours} ساعت`
      : remainingHours === 0
        ? `${wholeDays} روز`
        : `${wholeDays} روز و ${remainingHours} ساعت`

  return {
    route,
    mode,
    daysExact,
    wholeDays,
    remainingHours,
    formattedDuration,
    stationsCount,
    mountsNeeded,
    waterLiters,
    foodKg,
    speedRatioVsModern,
  }
}
