/* Sourced data for /astronomy — آزمایشگاه علم و نجوم ایرانی.
 * Mathematical & historical references: E. S. Kennedy, George Saliba, Encyclopaedia Iranica. */

export const MODERN_EARTH_RADIUS_KM = 6371

/** Biruni's geometric formula at Nandana: R = h * cos(theta) / (1 - cos(theta)).
 * Input: heightMeters (m), dipAngleDeg (degrees, > 0). Output: radius in km. */
export function calculateBiruniEarthRadius(heightMeters: number, dipAngleDeg: number): {
  radiusKm: number
  accuracyPercent: number
  diffKm: number
} {
  const safeH = Math.max(10, heightMeters)
  const safeDeg = Math.max(0.05, Math.min(5, dipAngleDeg))
  const rad = (safeDeg * Math.PI) / 180
  const cosTheta = Math.cos(rad)
  const radiusMeters = (safeH * cosTheta) / (1 - cosTheta)
  const radiusKm = Math.round((radiusMeters / 1000) * 10) / 10
  const diffKm = Math.round((radiusKm - MODERN_EARTH_RADIUS_KM) * 10) / 10
  const errRatio = Math.abs(radiusKm - MODERN_EARTH_RADIUS_KM) / MODERN_EARTH_RADIUS_KM
  const accuracyPercent = Math.max(0, Math.round((1 - errRatio) * 1000) / 10)
  return { radiusKm, accuracyPercent, diffKm }
}

/** Preset matching Al-Biruni's ~1017 CE Nandana measurement (dip angle = 34 arcminutes ≈ 0.5667°). */
export const BIRUNI_NANDANA_PRESET = {
  heightMeters: 310,
  dipAngleDeg: 0.5667,
  dipArcMinutes: 34,
  cubitNote: '۶۵۲٫۰۵۵ ذراع (حدود ۳۱۰ تا ۳۲۱ متر بسته به استاندارد ذراع) و زاویهٔ انحطاط افق ۳۴ دقیقهٔ قوسی',
} as const

export interface AstrolabeSeason {
  id: 'spring' | 'summer' | 'autumn' | 'winter'
  label: string
  festival: string
  declinationDeg: number
}

export const ASTROLABE_SEASONS: readonly AstrolabeSeason[] = [
  { id: 'spring', label: 'اعتدال بهاری (فروردین)', festival: 'نوروز', declinationDeg: 0 },
  { id: 'summer', label: 'انقلاب تابستانی (تیر)', festival: 'تیرگان', declinationDeg: 23.44 },
  { id: 'autumn', label: 'اعتدال پاییزی (مهر)', festival: 'مهرگان', declinationDeg: 0 },
  { id: 'winter', label: 'انقلاب زمستانی (دی)', festival: 'شب یلدا', declinationDeg: -23.44 },
]

export interface AstrolabeCity {
  id: string
  name: string
  latitudeDeg: number
}

export const ASTROLABE_CITIES: readonly AstrolabeCity[] = [
  { id: 'maragheh', name: 'مراغه (رصدخانهٔ طوسی)', latitudeDeg: 37.39 },
  { id: 'nishapur', name: 'نیشابور (زادگاه خیام)', latitudeDeg: 36.21 },
  { id: 'isfahan', name: 'اصفهان (رصدخانهٔ جلالی)', latitudeDeg: 32.65 },
  { id: 'shiraz', name: 'شیراز', latitudeDeg: 29.59 },
]

/** Computes solar altitude (degrees above horizon) for an astrolabe simulation. */
export function computeSolarAltitude(
  latitudeDeg: number,
  declinationDeg: number,
  solarHour: number,
): { altitudeDeg: number; isDaytime: boolean; reteRotationDeg: number } {
  const lat = (latitudeDeg * Math.PI) / 180
  const dec = (declinationDeg * Math.PI) / 180
  // Hour angle H = 15° * (solarHour - 12)
  const hourAngleDeg = 15 * (solarHour - 12)
  const hRad = (hourAngleDeg * Math.PI) / 180
  const sinAlt = Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(hRad)
  const clamped = Math.max(-1, Math.min(1, sinAlt))
  const altitudeDeg = Math.round(((Math.asin(clamped) * 180) / Math.PI) * 10) / 10
  return {
    altitudeDeg,
    isDaytime: altitudeDeg > 0,
    reteRotationDeg: Math.round(hourAngleDeg),
  }
}

export interface AstrolabePart {
  id: string
  name: string
  latin: string
  role: string
  historicalNote: string
}

export const ASTROLABE_PARTS: readonly AstrolabePart[] = [
  {
    id: 'tympan',
    name: 'صفحهٔ عرض جغرافیایی (صَفیحه)',
    latin: 'Tympan / Plate',
    role: 'دایره‌های ارتفاع (مقنطرات) و خط افق ویژهٔ عرض جغرافیایی هر شهر (مثلاً اصفهان یا مراغه) روی آن حکاکی شده است.',
    historicalNote: 'یک اسطرلاب ایرانی معمولاً ۵ تا ۷ صفحهٔ تعویض‌پذیر برای شهرهای مهم ایران داشت.',
  },
  {
    id: 'rete',
    name: 'عنکبوت (شبکهٔ ستارگان)',
    latin: 'Rete',
    role: 'صفحهٔ مشبک چرخان با دایرةالبروج و پیکان‌های اشاره‌گر به ستارگان درخشان (مانند نسر واقع و عیوق) که حرکت شبانه‌روزی آسمان را شبیه‌سازی می‌کند.',
    historicalNote: 'اسطرلاب‌سازان صفوی اصفهان (چون محمدمهدی خادم یزدی) عنکبوت را به شکل نقوش اسلیمی حیرت‌انگیز می‌تراشیدند.',
  },
  {
    id: 'alidade',
    name: 'عضاده (خط‌کش رصد)',
    latin: 'Alidade',
    role: 'در پشت اسطرلاب قرار دارد و با دو هدفهٔ سوراخ‌دار، ارتفاع خورشید یا ستاره را بر حسب درجه اندازه می‌گیرد.',
    historicalNote: 'ابوریحان بیرونی با نمونهٔ بزرگ‌تر همین ابزار زاویهٔ انحطاط افق را در نندنه سنجید.',
  },
  {
    id: 'kursi',
    name: 'کرسی و حلقهٔ آویز',
    latin: 'Kursi (Throne)',
    role: 'تاج بالایی بدنه که اسطرلاب از آن با انگشت آویزان می‌شود تا به کمک گرانش کاملاً عمودی بماند.',
    historicalNote: 'در اسطرلاب‌های ایرانی، کرسی جایگاه کتیبهٔ نام سازنده، تاریخ ساخت و گاه بیت فارسی بود.',
  },
]

/** Compares cumulative calendar drift (in days) against the mean tropical year (365.24219 days). */
export function compareCalendarDrift(years: number): {
  years: number
  jalali33DriftDays: number
  jalaliAstroDriftDays: number
  gregorianDriftDays: number
  jalaliOneDayYears: number
  gregorianOneDayYears: number
} {
  const safeYears = Math.max(100, Math.min(20000, Math.round(years)))
  const tropical = 365.24219
  // 33-year arithmetical Jalali cycle: 8 leap years in 33 -> 365 + 8/33 = 365.242424...
  const jalali33Year = 365 + 8 / 33
  // Astronomical Solar Hijri / Khayyam equinox rule (effective drift ~1 day in 5000 years -> 0.0002 days/yr)
  const jalaliAstroErrPerYear = 1 / 5000
  const gregorianYear = 365.2425

  const jalali33ErrPerYear = Math.abs(jalali33Year - tropical)
  const gregorianErrPerYear = Math.abs(gregorianYear - tropical)

  return {
    years: safeYears,
    jalali33DriftDays: Math.round(safeYears * jalali33ErrPerYear * 100) / 100,
    jalaliAstroDriftDays: Math.round(safeYears * jalaliAstroErrPerYear * 100) / 100,
    gregorianDriftDays: Math.round(safeYears * gregorianErrPerYear * 100) / 100,
    jalaliOneDayYears: Math.round(1 / jalali33ErrPerYear),
    gregorianOneDayYears: Math.round(1 / gregorianErrPerYear),
  }
}

export interface AstronomyScholarCard {
  id: string
  name: string
  lifespan: string
  observatoryOrCenter: string
  breakthrough: string
  summary: string
  legacyTerm: string
  source: string
}

export const ASTRONOMY_SCHOLARS: readonly AstronomyScholarCard[] = [
  {
    id: 'al-sufi',
    name: 'عبدالرحمن صوفی رازی',
    lifespan: '۹۰۳–۹۸۶ میلادی (ری و شیراز)',
    observatoryOrCenter: 'رصدخانهٔ شیراز (دربار عضدالدوله دیلمی)',
    breakthrough: 'نخستین ثبت مکتوب کهکشان آندرومدا («سحابی کوچک») در تاریخ بشر',
    summary:
      'در کتاب «صورالکواکب الثابته» (۹۶۴ م.) بیش از هزار ستاره را با قدر، رنگ و موقعیت دقیق بازرصد کرد و شش سده پیش از اختراع تلسکوپ، کهکشان آندرومدا و ابر ماژلانی بزرگ را ثبت نمود.',
    legacyTerm: 'دهانهٔ «ازوفی» (Azophi) روی ماه و نام‌های ستارگان در نجوم جهانی',
    source: 'عبدالرحمن صوفی، صورالکواکب؛ دانشنامهٔ ایرانیکا، مدخل ʿAbd-al-Raḥmān Ṣūfī',
  },
  {
    id: 'tusi',
    name: 'خواجه نصیرالدین طوسی',
    lifespan: '۱۲۰۱–۱۲۷۴ میلادی (طوس و مراغه)',
    observatoryOrCenter: 'رصدخانهٔ مراغه (بزرگ‌ترین مرکز پژوهشی سدهٔ ۷ ق.)',
    breakthrough: 'جفت طوسی (Tusi Couple) و زیج ایلخانی',
    summary:
      'طوسی با ابداع قضیهٔ هندسی «جفت طوسی» (تولید حرکت خطی از ترکیب دو حرکت دایره‌ای) اشکال مدل بطلمیوسی را حل کرد؛ همان مکانیسم ریاضی بعدها در کتاب «در گردش افلاک آسمانی» کوپرنیک نیز ظاهر شد.',
    legacyTerm: 'Tusi Couple در تاریخ علم و دهانهٔ Nasireddin روی ماه',
    source: 'جرج صلیبا، Islamic Science and the Making of the European Renaissance؛ ادوارد کندی',
  },
  {
    id: 'qutb-shirazi',
    name: 'قطب‌الدین شیرازی',
    lifespan: '۱۲۳۶–۱۳۱۱ میلادی (شیراز، مراغه و تبریز)',
    observatoryOrCenter: 'مکتب مراغه (شاگرد برجستهٔ طوسی)',
    breakthrough: 'تبیین درست فیزیکی رنگین‌کمان و مدل‌های نوین سیاره‌ای',
    summary:
      'نخستین توضیح کیفی درست دربارهٔ شکل‌گیری رنگین‌کمان از دو شکست و یک بازتاب نور در قطرات باران را پیش نهاد (که شاگردش کمال‌الدین فارسی اثبات آزمایشگاهی کرد) و کتاب «نهایةالادراک» را نوشت.',
    legacyTerm: 'اپتیک مکتب مراغه و نجوم غیربطلمیوسی',
    source: 'دانشنامهٔ ایرانیکا، مدخل Qoṭb-al-Dīn Šīrāzī؛ رشدی راشد',
  },
  {
    id: 'khwarizmi',
    name: 'محمد بن موسی خوارزمی',
    lifespan: 'حدود ۷۸۰–۸۵۰ میلادی (خوارزم و بغداد)',
    observatoryOrCenter: 'بیت‌الحکمه و زیج السندهند',
    breakthrough: 'بنیان‌گذاری جبر، الگوریتم و جداول مثلثاتی نجومی',
    summary:
      'کتاب «الجبر و المقابله» نام دانش Algebra را به جهان داد و ترجمهٔ لاتین نام خودش (Algoritmi) ریشهٔ واژهٔ Algorithm شد؛ زیج نجومی او نخستین جدول جامع سینوس و ظل برای محاسبات سیاره‌ای بود.',
    legacyTerm: 'Algebra (الجبر) و Algorithm (الخوارزمی)',
    source: 'ادوارد کندی؛ دانشنامهٔ ایرانیکا، مدخل Ḵᵛārazmī',
  },
  {
    id: 'samarkand-kashani',
    name: 'غیاث‌الدین جمشید کاشانی و رصدخانهٔ سمرقند',
    lifespan: '۱۳۸۰–۱۴۲۹ میلادی (کاشان و سمرقند)',
    observatoryOrCenter: 'رصدخانهٔ الغ‌بیگ سمرقند (قوس فخری ۴۰ متری)',
    breakthrough: 'محاسبهٔ عدد پی (π) تا ۱۶ رقم اعشار و زیج سلطانی',
    summary:
      'کاشانی ابزارهای آنالوگ سیاره‌ای («طبق المناطق») ساخت، مقدار sin(1°) را با دقت خیره‌کننده حساب کرد و با رصدخانهٔ سمرقند طول سال نجومی را با خطایی کمتر از یک دقیقه اندازه گرفت.',
    legacyTerm: 'قضیهٔ کسینوس‌ها (در فرانسه: Théorème d’Al-Kashi) و زیج الغ‌بیگ',
    source: 'ادوارد کندی، The Planetary Equatorium of Jamshid Ghiyath al-Din al-Kashi؛ ایرانیکا',
  },
]

export const ASTRONOMY_EVIDENCE_NOTES = {
  historicalEvidence: [
    'روش اندازه‌گیری شعاع زمین توسط ابوریحان بیرونی در کتاب «تحدید نهایات الاماکن» و «قانون مسعودی» (سدهٔ پنجم قمری / یازدهم میلادی) با جزئیات کامل هندسی ثبت شده است.',
    'اصلاح تقویم جلالی به سرپرستی حکیم عمر خیام، ابوالفتح خازنی و میمون بن نجیب واسطی در رصدخانهٔ اصفهان (۴۵۸ خورشیدی / ۱۰۷۹ م.) انجام شد—بیش از ۵۰۰ سال پیش از اصلاح تقویم میلادی (۱۵۸۲ م.).',
  ],
  pedagogicalReading: [
    'از آنجا که طول دقیق «ذراع» مورد استفادهٔ بیرونی در نندنه میان پژوهشگران اندکی اختلاف دارد (حدود ۴۷٫۵ تا ۴۹٫۳ سانتی‌متر)، برآورد او معادل حدود ۶۳۳۹٫۶ کیلومتر (با خطای حدود ۰٫۵ تا ۱٫۵ درصد نسبت به ۶۳۷۱ کیلومتر امروزی) ارزیابی می‌شود.',
    'شبیه‌ساز اسطرلاب این صفحه از فرمول دقیق نجوم کروی برای ارتفاع خورشید استفاده می‌کند تا کاربر نقش واقعی «عنکبوت» و «عرض جغرافیایی» را به‌صورت شهودی ببیند.',
  ],
} as const
