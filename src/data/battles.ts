/* Tactical Atlas of Landmark Battles in Iranian History («اطلس تاکتیکی نبردهای بزرگ ایران»).
 * Strict separation between historical evidence/sources and tactical analysis/consequences.
 * Contested dates and troop counts are explicitly tagged rather than presented as exact figures. */

export type BattleEra = 'باستان' | 'میانه' | 'دوران جدید'
export type DateCertainty = 'تاریخ مستند' | 'تاریخ تقریبی' | 'مورد اختلاف مورخان'
export type ForceCertainty = 'برآورد مستند' | 'برآورد مورد اختلاف'
export type TerrainKind = 'desert' | 'coastal' | 'plain' | 'river' | 'mountain' | 'city'
export type UnitKind = 'cavalry' | 'infantry' | 'artillery' | 'barricade' | 'camp'

export interface TacticalUnit {
  id: string
  label: string
  side: 'iran' | 'opponent'
  kind: UnitKind
  /** SVG viewBox 0..640 */
  x: number
  /** SVG viewBox 0..360 */
  y: number
}

export interface TacticalArrow {
  fromX: number
  fromY: number
  toX: number
  toY: number
  side: 'iran' | 'opponent'
  dashed?: boolean
  label?: string
}

export interface BattlePhase {
  id: string
  stepLabel: string
  title: string
  commentary: string
  units: readonly TacticalUnit[]
  arrows: readonly TacticalArrow[]
}

export interface BattleEntry {
  id: string
  title: string
  subtitle: string
  era: BattleEra
  dateLabel: string
  dateCertainty: DateCertainty
  location: string
  iranianSide: string
  opposingSide: string
  iranianCommander: string
  opposingCommander: string
  iranianForce: string
  opposingForce: string
  forceCertainty: ForceCertainty
  outcome: string
  deepDivePath?: string
  deepDiveLabel?: string
  summary: string
  terrainKind: TerrainKind
  terrainNote: string
  phases: readonly BattlePhase[]
  historicalEvidence: readonly string[]
  tacticalAnalysis: readonly string[]
  sources: readonly string[]
}

export const BATTLE_ERAS: readonly ('همه' | BattleEra)[] = [
  'همه',
  'باستان',
  'میانه',
  'دوران جدید',
] as const

export const BATTLES: readonly BattleEntry[] = [
  {
    id: 'carrhae',
    title: 'نبرد حران',
    subtitle: 'پیروزی تاکتیکی سوارهٔ اشکانی به فرماندهی سورنا بر لژیون‌های کراسوس',
    era: 'باستان',
    dateLabel: 'خرداد ۵۳ پ.م. (مه/ژوئن ۵۳ پ.م.)',
    dateCertainty: 'تاریخ مستند',
    location: 'دشت حران (میانرودان شمالی)',
    iranianSide: 'شاهنشاهی اشکانی (ارد دوم)',
    opposingSide: 'جمهوری روم',
    iranianCommander: 'سپهبد سورنا',
    opposingCommander: 'مارکوس لیکینیوس کراسوس',
    iranianForce: 'حدود ۹٬۰۰۰ تیرانداز سوار و ۱٬۰۰۰ زرهپوش (کاتافراکت) + هزار شتر حامل تیر',
    opposingForce: 'حدود ۳۵٬۰۰۰ تا ۴۳٬۰۰۰ لژیونر و سواره‌نظام متحد (برآورد پلوتارک)',
    forceCertainty: 'برآورد مورد اختلاف',
    outcome: 'پیروزی قاطع اشکانیان و نابودی بخش بزرگی از سپاه روم',
    deepDivePath: '/battle/carrhae',
    deepDiveLabel: 'گزارش تفصیلی نبرد حران',
    summary:
      'در دشت باز حران، سورنا با تکیه بر تحرک سریع تیراندازان سوار، تدارکات شترهای حامل تیر و کوبش زرهپوشان سنگین، آرایش مربعی و سنگین لژیون‌های روم را در هم شکست و مرز فرات را تثبیت کرد.',
    terrainKind: 'desert',
    terrainNote: 'دشت خشک و بی‌سایه با میدان دید گسترده؛ کاملاً به سود سواره‌نظام متحرک و به زیان پیاده‌نظام سنگین.',
    phases: [
      {
        id: 'carrhae-1',
        stepLabel: 'مرحله ۱ · آرایش آغازین',
        title: 'مربع توخالی روم در برابر صف پنهان سورنا',
        commentary:
          'کراسوس سپاه روم را به شکل مربع بزرگ (دوازده کوهورت در هر ضلع) آرایش داد تا از محاصره جلوگیری کند. سورنا بخش اصلی نیروهایش را پشت پیش‌قراولان پنهان کرد و زره کاتافراکت‌ها را پوشاند.',
        units: [
          { id: 'c1-r1', label: 'مربع لژیون‌های روم', side: 'opponent', kind: 'infantry', x: 185, y: 185 },
          { id: 'c1-r2', label: 'سوارهٔ پوبلیوس', side: 'opponent', kind: 'cavalry', x: 245, y: 110 },
          { id: 'c1-i1', label: 'تیراندازان سوار اشکانی', side: 'iran', kind: 'cavalry', x: 455, y: 135 },
          { id: 'c1-i2', label: 'کاتافراکت‌های سورنا', side: 'iran', kind: 'cavalry', x: 475, y: 200 },
          { id: 'c1-i3', label: 'کاروان شترهای تیر', side: 'iran', kind: 'camp', x: 565, y: 255 },
        ],
        arrows: [
          { fromX: 445, fromY: 135, toX: 295, toY: 155, side: 'iran', label: 'پیشروی سریع' },
          { fromX: 465, fromY: 200, toX: 300, toY: 195, side: 'iran' },
        ],
      },
      {
        id: 'carrhae-2',
        stepLabel: 'مرحله ۲ · حرکت کلیدی',
        title: 'باران بی‌وقفهٔ تیر و گریز فریبنده (تیر پارتی)',
        commentary:
          'تیراندازان سوار از بیرون برد نیزه‌های رومی، مربع را زیر باران تیر گرفتند. هرگاه رومی‌ها پیش می‌رفتند، اشکانیان در حال عقب‌نشینی به پشت سر تیر می‌انداختند و از کاروان شترها تیردان پر می‌کردند.',
        units: [
          { id: 'c2-r1', label: 'مربع محاصره‌شدهٔ روم', side: 'opponent', kind: 'infantry', x: 205, y: 195 },
          { id: 'c2-r2', label: 'تعقیب پوبلیوس', side: 'opponent', kind: 'cavalry', x: 355, y: 95 },
          { id: 'c2-i1', label: 'حلقهٔ تیراندازان', side: 'iran', kind: 'cavalry', x: 335, y: 245 },
          { id: 'c2-i2', label: 'کمین کاتافراکت‌ها', side: 'iran', kind: 'cavalry', x: 480, y: 95 },
          { id: 'c2-i3', label: 'تدارکات شترها', side: 'iran', kind: 'camp', x: 560, y: 270 },
        ],
        arrows: [
          { fromX: 245, fromY: 145, toX: 340, toY: 100, side: 'opponent', label: 'خروج پوبلیوس' },
          { fromX: 370, fromY: 95, toX: 460, toY: 95, side: 'iran', dashed: true, label: 'گریز فریبنده' },
          { fromX: 330, fromY: 235, toX: 235, toY: 205, side: 'iran' },
        ],
      },
      {
        id: 'carrhae-3',
        stepLabel: 'مرحله ۳ · نقطهٔ عطف',
        title: 'نابودی ستون پوبلیوس و درهم‌شکستن روحیهٔ لژیون‌ها',
        commentary:
          'پوبلیوس (پسر کراسوس) که با سوارهٔ گالی و چند کوهورت به تعقیب رفته بود، دور از بدنهٔ اصلی در تلهٔ کاتافراکت‌ها و تیراندازان افتاد و ستونش نابود شد.',
        units: [
          { id: 'c3-r1', label: 'بدنهٔ خستهٔ روم', side: 'opponent', kind: 'infantry', x: 180, y: 210 },
          { id: 'c3-r2', label: 'ستون محاصره‌شدهٔ پوبلیوس', side: 'opponent', kind: 'cavalry', x: 455, y: 98 },
          { id: 'c3-i1', label: 'محاصرهٔ کاتافراکت‌ها', side: 'iran', kind: 'cavalry', x: 415, y: 78 },
          { id: 'c3-i2', label: 'تیراندازان پیرامونی', side: 'iran', kind: 'cavalry', x: 515, y: 122 },
          { id: 'c3-i3', label: 'فشار بر بدنهٔ اصلی', side: 'iran', kind: 'cavalry', x: 300, y: 215 },
        ],
        arrows: [
          { fromX: 420, fromY: 85, toX: 448, toY: 96, side: 'iran', label: 'محاصره کامل' },
          { fromX: 505, fromY: 118, toX: 468, toY: 102, side: 'iran' },
          { fromX: 292, fromY: 212, toX: 210, toY: 210, side: 'iran' },
        ],
      },
      {
        id: 'carrhae-4',
        stepLabel: 'مرحله ۴ · فرجام',
        title: 'عقب‌نشینی شبانه به حران و سقوط سپاه کراسوس',
        commentary:
          'رومی‌ها زیر فشار تشنگی و تلفات سنگین، شبانه به شهر حران عقب نشستند و زخمی‌ها را بر جای گذاشتند. در روزهای بعد بخش بزرگ سپاه اسیر یا نابود شد و درفش‌های عقاب روم به دست اشکانیان افتاد.',
        units: [
          { id: 'c4-r1', label: 'بقایای سپاه روم', side: 'opponent', kind: 'infantry', x: 115, y: 145 },
          { id: 'c4-i1', label: 'تعقیب سورنا', side: 'iran', kind: 'cavalry', x: 280, y: 165 },
          { id: 'c4-i2', label: 'مسدودسازی راه‌ها', side: 'iran', kind: 'cavalry', x: 235, y: 245 },
        ],
        arrows: [
          { fromX: 195, fromY: 205, toX: 125, toY: 155, side: 'opponent', dashed: true, label: 'عقب‌نشینی شبانه' },
          { fromX: 270, fromY: 165, toX: 145, toY: 150, side: 'iran', label: 'تعقیب' },
        ],
      },
    ],
    historicalEvidence: [
      'روایت اصلی این نبرد در «زندگی کراسوس» اثر پلوتارک و تاریخ دیوکاسیوس بازمانده است؛ اسناد بومی اشکانی از جزئیات نبرد بر جای نمانده است.',
      'به گزارش پلوتارک، سورنا برای نخستین بار سامانهٔ تدارکات متحرک با هزار شتر حامل تیر به کار برد تا آتش تیراندازان در کل روز قطع نشود.',
      'درفش‌های لژیون‌های روم (عقاب‌ها) تا سال ۲۰ پ.م. در ایران ماندند و سرانجام در صلح آگوستوس و فرهاد چهارم از راه دیپلماسی بازگردانده شدند.',
    ],
    tacticalAnalysis: [
      'حران نمونهٔ کلاسیک «ترکیب اسلحه» (Combined Arms) است: تیراندازان سوار دشمن را ناچار به فشرده‌شدن می‌کردند و کاتافراکت‌ها هر تلاشی برای پراکنده شدن را تنبیه می‌کردند.',
      'پیروزی اشکانیان نشان داد که انعطاف لجستیکی و شناخت اقلیم می‌تواند بر ارتش حرفه‌ای اما کند و وابسته به پیاده‌نظام سنگین غلبه کند.',
    ],
    sources: [
      'Plutarch, Life of Crassus (chapters 23–31)',
      'Cassius Dio, Roman History, Book 40',
      'Encyclopaedia Iranica, "Carrhae" (A. D. H. Bivar)',
      'گزارش تفصیلی همین سایت در /battle/carrhae',
    ],
  },
  {
    id: 'marathon',
    title: 'نبرد ماراتن',
    subtitle: 'نخستین رویارویی بزرگ سپاه هخامنشی و هوپلیت‌های آتنی در ساحل آتیک',
    era: 'باستان',
    dateLabel: 'شهریور ۴۹۰ پ.م. (اوت/سپتامبر ۴۹۰ پ.م.)',
    dateCertainty: 'تاریخ تقریبی',
    location: 'دشت ساحلی ماراتن، یونان',
    iranianSide: 'شاهنشاهی هخامنشی (داریوش بزرگ)',
    opposingSide: 'آتن و پلاتائیا',
    iranianCommander: 'داتیس و آرتافرنه',
    opposingCommander: 'میلتیادس و کالیماخوس',
    iranianForce: 'برآورد مورخان جدید: حدود ۲۰٬۰۰۰ تا ۳۰٬۰۰۰ پیاده و سواره (ارقام کهن‌تر بسیار اغراق‌آمیز است)',
    opposingForce: 'حدود ۱۰٬۰۰۰ تا ۱۱٬۰۰۰ هوپلیت آتنی و پلاتائیایی',
    forceCertainty: 'برآورد مورد اختلاف',
    outcome: 'پیروزی تاکتیکی آتن و عقب‌نشینی ناوگان هخامنشی به آسیای کوچک',
    summary:
      'پس از حمایت آتن از شورش ایونیه، سپاه اعزامی داریوش بزرگ در خلیج ماراتن پیاده شد. در نبردی کوتاه اما سرنوشت‌ساز، جناحین تقویت‌شدهٔ آتنی‌ها پس از عقب‌نشینی مرکز صف خود، سپاه هخامنشی را به سوی کشتی‌ها راندند.',
    terrainKind: 'coastal',
    terrainNote: 'دشت ساحلی محدودشده میان کوهپایه، باتلاق‌های شمالی و جنوبی و ساحل کشتی‌ها؛ فضا برای مانور گستردهٔ سوارهٔ هخامنشی محدود بود.',
    phases: [
      {
        id: 'mar-1',
        stepLabel: 'مرحله ۱ · آرایش آغازین',
        title: 'بن‌بست پنج‌روزه و آرایش جناحین سنگین آتن',
        commentary:
          'آتنی‌ها پنج روز در ارتفاعات پیرامون دشت ماندند تا از سوارهٔ هخامنشی در امان باشند. میلتیادس مرکز صف آتن را نازک و دو جناح چپ و راست را عمیق و سنگین چید.',
        units: [
          { id: 'm1-o1', label: 'جناح چپ آتن (سنگین)', side: 'opponent', kind: 'infantry', x: 165, y: 105 },
          { id: 'm1-o2', label: 'مرکز آتن (نازک)', side: 'opponent', kind: 'infantry', x: 165, y: 180 },
          { id: 'm1-o3', label: 'جناح راست آتن (سنگین)', side: 'opponent', kind: 'infantry', x: 165, y: 255 },
          { id: 'm1-i1', label: 'مرکز سپاه هخامنشی (پارس و سکا)', side: 'iran', kind: 'infantry', x: 430, y: 180 },
          { id: 'm1-i2', label: 'جناحین سپاه هخامنشی', side: 'iran', kind: 'infantry', x: 430, y: 105 },
          { id: 'm1-i3', label: 'ناوگان هخامنشی در ساحل', side: 'iran', kind: 'camp', x: 555, y: 180 },
        ],
        arrows: [
          { fromX: 190, fromY: 180, toX: 335, toY: 180, side: 'opponent', label: 'پیشروی سریع هوپلیت‌ها' },
        ],
      },
      {
        id: 'mar-2',
        stepLabel: 'مرحله ۲ · حرکت کلیدی',
        title: 'شکافته‌شدن مرکز آتن توسط پارس‌ها و سکاها',
        commentary:
          'تیراندازان و پیادگان برگزیدهٔ پارسی و سکایی در مرکز، صف نازک آتن را شکستند و به عمق دشت پیش رفتند؛ اما در دو جناح، هوپلیت‌های سنگین‌زره آتنی بر جناحین هخامنشی برتری یافتند.',
        units: [
          { id: 'm2-o1', label: 'جناح چپ آتن', side: 'opponent', kind: 'infantry', x: 355, y: 105 },
          { id: 'm2-o2', label: 'مرکز عقب‌نشستهٔ آتن', side: 'opponent', kind: 'infantry', x: 215, y: 180 },
          { id: 'm2-o3', label: 'جناح راست آتن', side: 'opponent', kind: 'infantry', x: 355, y: 255 },
          { id: 'm2-i1', label: 'پیشروی مرکز پارس و سکا', side: 'iran', kind: 'infantry', x: 300, y: 180 },
          { id: 'm2-i2', label: 'جناحین هخامنشی', side: 'iran', kind: 'infantry', x: 475, y: 110 },
          { id: 'm2-i3', label: 'کشتی‌های ساحلی', side: 'iran', kind: 'camp', x: 560, y: 185 },
        ],
        arrows: [
          { fromX: 380, fromY: 180, toX: 280, toY: 180, side: 'iran', label: 'شکاف در مرکز' },
          { fromX: 250, fromY: 105, toX: 365, toY: 105, side: 'opponent' },
          { fromX: 250, fromY: 255, toX: 365, toY: 255, side: 'opponent' },
        ],
      },
      {
        id: 'mar-3',
        stepLabel: 'مرحله ۳ · نقطهٔ عطف',
        title: 'بسته‌شدن گازانبری جناحین آتن بر مرکز هخامنشی',
        commentary:
          'جناحین آتن به جای تعقیب جناحین پراکندهٔ هخامنشی، به داخل چرخیدند و مرکز پیشروی‌کردهٔ سپاه هخامنشی را از پهلو و پشت تحت فشار گذاشتند.',
        units: [
          { id: 'm3-o1', label: 'چرخش جناح چپ آتن', side: 'opponent', kind: 'infantry', x: 345, y: 125 },
          { id: 'm3-o3', label: 'چرخش جناح راست آتن', side: 'opponent', kind: 'infantry', x: 345, y: 235 },
          { id: 'm3-i1', label: 'مرکز هخامنشی زیر فشار', side: 'iran', kind: 'infantry', x: 350, y: 180 },
          { id: 'm3-i3', label: 'ساحل و ناوگان', side: 'iran', kind: 'camp', x: 560, y: 185 },
        ],
        arrows: [
          { fromX: 365, fromY: 112, toX: 352, toY: 162, side: 'opponent', label: 'محاصره از دو پهلو' },
          { fromX: 365, fromY: 248, toX: 352, toY: 198, side: 'opponent' },
        ],
      },
      {
        id: 'mar-4',
        stepLabel: 'مرحله ۴ · فرجام',
        title: 'درگیری کنار کشتی‌ها و بازگشت ناوگان به آسیای کوچک',
        commentary:
          'بخش عمدهٔ سپاه هخامنشی به کشتی‌ها رسید و تنها هفت کشتی در ساحل به دست آتنی‌ها افتاد. ناوگان هخامنشی تلاش کرد از راه دریا به بندر فالِرون برسد، اما با رسیدن سریع پیادگان آتن به شهر، به آسیای کوچک بازگشت.',
        units: [
          { id: 'm4-o1', label: 'پیشروی آتن تا ساحل', side: 'opponent', kind: 'infantry', x: 435, y: 180 },
          { id: 'm4-i1', label: 'سوار شدن به ناوگان', side: 'iran', kind: 'camp', x: 555, y: 180 },
        ],
        arrows: [
          { fromX: 375, fromY: 180, toX: 525, toY: 180, side: 'iran', dashed: true, label: 'عقب‌نشینی به کشتی‌ها' },
        ],
      },
    ],
    historicalEvidence: [
      'تنها روایت پیوستهٔ نزدیک به رویداد از هرودوت (کتاب ششم، بند ۱۰۲ تا ۱۱۷) است؛ منابع هخامنشی دربارهٔ این لشکرکشی مرزی گزارشی به جا نگذاشته‌اند.',
      'مورخان معاصر (مانند پی‌یر بریان و تام هالند) تأکید می‌کنند که ارقام صدها هزار نفری در نویسندگان متأخر یونانی و رومی (مثل یوستینوس و کرنلیوس نپوس) اغراق‌آمیز است و لشکرکشی داتیس یک عملیات تنبیهی محدود با ناوگان بوده است.',
      'نقش سوارهٔ هخامنشی در روز نبرد در روایت هرودوت مبهم است؛ برخی پژوهشگران احتمال می‌دهند سواره هنگام آغاز حملهٔ آتنی‌ها دوباره به کشتی‌ها منتقل شده بوده است.',
    ],
    tacticalAnalysis: [
      'در نبرد تن‌به‌تن در زمین محدود، سپر و نیزهٔ بلند و زره برنزی هوپلیت‌ها در برابر پیاده‌نظام سبک‌تر هخامنشی که برای جنگ‌های باز و تیراندازی طراحی شده بود برتری داشت.',
      'ماراتن از نگاه شاهنشاهی هخامنشی یک شکست مرزی و محدود بود (جزایر اژه و اِرتریا همچنان فتح شدند)، اما برای آتن به نماد اعتمادبه‌نفس سیاسی بدل شد و زمینه‌ساز لشکرکشی بزرگ‌تر خشایارشا ده سال بعد گردید.',
    ],
    sources: [
      'Herodotus, Histories, Book 6.102–117',
      'Pierre Briant, From Cyrus to Alexander: A History of the Persian Empire',
      'Peter Krentz, The Battle of Marathon (Yale University Press, 2010)',
    ],
  },
  {
    id: 'gaugamela',
    title: 'نبرد گوگمل',
    subtitle: 'رویارویی سرنوشت‌ساز داریوش سوم هخامنشی و اسکندر مقدونی در دشت اربیل',
    era: 'باستان',
    dateLabel: '۹ مهر ۳۳۱ پ.م. (۱ اکتبر ۳۳۱ پ.م.)',
    dateCertainty: 'تاریخ مستند',
    location: 'دشت گوگمل، شمال‌شرق موصل امروزی',
    iranianSide: 'شاهنشاهی هخامنشی (داریوش سوم)',
    opposingSide: 'اتحادیهٔ مقدونی و یونانی',
    iranianCommander: 'داریوش سوم و بسوس و مازیوس',
    opposingCommander: 'اسکندر مقدونی و پارمنیون',
    iranianForce: 'برآورد مورخان جدید: حدود ۵۰٬۰۰۰ تا ۱۰۰٬۰۰۰ تن (ارقام ۱ میلیونی آریان اغراق‌آمیز است)',
    opposingForce: 'حدود ۴۷٬۰۰۰ پیاده و سوارهٔ مقدونی و متحدان',
    forceCertainty: 'برآورد مورد اختلاف',
    outcome: 'پیروزی اسکندر و سقوط تدریجی ساختار مرکزی شاهنشاهی هخامنشی',
    summary:
      'داریوش سوم دشت هموار گوگمل را برای استفادهٔ حداکثری از سوارهٔ باختری و گردونه‌های داس‌دار آماده کرد، اما حرکت مورب اسکندر به راست، شکافی در خط هخامنشی پدید آورد که نتیجهٔ نبرد را عوض کرد.',
    terrainKind: 'plain',
    terrainNote: 'دشت وسیع و تسطیح‌شده توسط مهندسان هخامنشی برای حرکت گردونه‌های داس‌دار و دور زدن جناحین دشمن.',
    phases: [
      {
        id: 'gau-1',
        stepLabel: 'مرحله ۱ · آرایش آغازین',
        title: 'خط گستردهٔ هخامنشی در برابر آرایش مورب اسکندر',
        commentary:
          'خط هخامنشی بسیار عریض‌تر از سپاه مقدونیه بود و هر دو جناح دشمن را تهدید می‌کرد. اسکندر جناحین خود را به عقب خم کرد تا از محاصره جلوگیری کند و با سوارهٔ همراهان به سوی راست حرکت مورب آغاز کرد.',
        units: [
          { id: 'g1-i1', label: 'جناح چپ (بسوس - سوارهٔ باختر)', side: 'iran', kind: 'cavalry', x: 470, y: 95 },
          { id: 'g1-i2', label: 'مرکز (داریوش سوم + گارد جاویدان)', side: 'iran', kind: 'infantry', x: 470, y: 185 },
          { id: 'g1-i3', label: 'جناح راست (مازیوس - سوارهٔ ماد و پارت)', side: 'iran', kind: 'cavalry', x: 470, y: 275 },
          { id: 'g1-o1', label: 'اسکندر و سوارهٔ همراهان', side: 'opponent', kind: 'cavalry', x: 185, y: 115 },
          { id: 'g1-o2', label: 'فالانژ مقدونی', side: 'opponent', kind: 'infantry', x: 185, y: 190 },
          { id: 'g1-o3', label: 'پارمنیون (جناح چپ)', side: 'opponent', kind: 'cavalry', x: 185, y: 265 },
        ],
        arrows: [
          { fromX: 195, fromY: 115, toX: 305, toY: 85, side: 'opponent', label: 'حرکت مورب به راست' },
          { fromX: 460, fromY: 95, toX: 350, toY: 85, side: 'iran', label: 'تلاش بسوس برای سد راه' },
        ],
      },
      {
        id: 'gau-2',
        stepLabel: 'مرحله ۲ · حرکت کلیدی',
        title: 'یورش گردونه‌های داس‌دار و فشار مازیوس بر جناح چپ روم/مقدونیه',
        commentary:
          'داریوش سوم گردونه‌های داس‌دار را روانهٔ فالانژ کرد، اما پیادگان مقدونی با باز کردن دالان‌های منظم و پرتاب زوبین، ضربهٔ آن‌ها را خنثی کردند. همزمان مازیوس فشار شدیدی بر جناح پارمنیون وارد آورد.',
        units: [
          { id: 'g2-i1', label: 'درگیری بسوس در شمال', side: 'iran', kind: 'cavalry', x: 355, y: 82 },
          { id: 'g2-i2', label: 'مرکز هخامنشی (شکاف در چپ مرکز)', side: 'iran', kind: 'infantry', x: 465, y: 190 },
          { id: 'g2-i3', label: 'فشار سنگین مازیوس', side: 'iran', kind: 'cavalry', x: 315, y: 270 },
          { id: 'g2-o1', label: 'اسکندر آمادهٔ چرخش', side: 'opponent', kind: 'cavalry', x: 295, y: 98 },
          { id: 'g2-o2', label: 'فالانژ مقدونی', side: 'opponent', kind: 'infantry', x: 235, y: 190 },
          { id: 'g2-o3', label: 'پارمنیون زیر محاصره', side: 'opponent', kind: 'cavalry', x: 215, y: 272 },
        ],
        arrows: [
          { fromX: 445, fromY: 190, toX: 275, toY: 190, side: 'iran', dashed: true, label: 'یورش گردونه‌ها' },
          { fromX: 345, fromY: 270, toX: 240, toY: 272, side: 'iran', label: 'فشار مازیوس' },
        ],
      },
      {
        id: 'gau-3',
        stepLabel: 'مرحله ۳ · نقطهٔ عطف',
        title: 'حملهٔ گوه‌ای اسکندر به شکاف خط هخامنشی',
        commentary:
          'با کشیده‌شدن سوارهٔ بسوس به سوی حاشیه، شکافی میان جناح چپ و مرکز هخامنشی پدید آمد. اسکندر با آرایش گوه‌ای مستقیم به این شکاف و جایگاه فرماندهی داریوش سوم تاخت.',
        units: [
          { id: 'g3-i1', label: 'بسوس (جداشده)', side: 'iran', kind: 'cavalry', x: 350, y: 72 },
          { id: 'g3-i2', label: 'جایگاه داریوش سوم', side: 'iran', kind: 'infantry', x: 475, y: 185 },
          { id: 'g3-i3', label: 'مازیوس', side: 'iran', kind: 'cavalry', x: 290, y: 275 },
          { id: 'g3-o1', label: 'گوهٔ اسکندر در شکاف', side: 'opponent', kind: 'cavalry', x: 390, y: 155 },
          { id: 'g3-o2', label: 'پیشروی فالانژ', side: 'opponent', kind: 'infantry', x: 310, y: 195 },
          { id: 'g3-o3', label: 'درخواست کمک پارمنیون', side: 'opponent', kind: 'cavalry', x: 205, y: 275 },
        ],
        arrows: [
          { fromX: 300, fromY: 105, toX: 448, toY: 175, side: 'opponent', label: 'یورش گوه‌ای به مرکز' },
          { fromX: 280, fromY: 195, toX: 430, toY: 192, side: 'opponent' },
        ],
      },
      {
        id: 'gau-4',
        stepLabel: 'مرحله ۴ · فرجام',
        title: 'عقب‌نشینی داریوش به اکباتان و بازگشت اسکندر برای نجات پارمنیون',
        commentary:
          'با فروپاشی مرکز، داریوش سوم برای تجدید قوا به سوی ماد (اکباتان) عقب نشست. اسکندر که ابتدا به تعقیب او رفته بود، با پیام اضطراری پارمنیون بازگشت تا جناح چپ خود را از محاصرهٔ مازیوس برهاند.',
        units: [
          { id: 'g4-i1', label: 'عقب‌نشینی داریوش به شرق', side: 'iran', kind: 'camp', x: 565, y: 170 },
          { id: 'g4-i2', label: 'خروج منظم مازیوس', side: 'iran', kind: 'cavalry', x: 395, y: 285 },
          { id: 'g4-o1', label: 'چرخش اسکندر به جنوب', side: 'opponent', kind: 'cavalry', x: 325, y: 235 },
          { id: 'g4-o2', label: 'پارمنیون', side: 'opponent', kind: 'cavalry', x: 215, y: 275 },
        ],
        arrows: [
          { fromX: 475, fromY: 185, toX: 555, toY: 170, side: 'iran', dashed: true, label: 'عقب‌نشینی به ماد' },
          { fromX: 425, fromY: 165, toX: 265, toY: 265, side: 'opponent', label: 'نجات پارمنیون' },
        ],
      },
    ],
    historicalEvidence: [
      'تاریخ دقیق نبرد (۱ اکتبر ۳۳۱ پ.م.) به کمک لوح نجومی بابلی (ADRTB -330) که خسوف ۲۰ سپتامبر و ورود سپاهیان را ثبت کرده، تثبیت شده است.',
      'آریان و کورتیوس روفوس روایت‌های اصلی یونانی-رومی هستند، اما برآورد نیروی هخامنشی نزد آنان (تا یک میلیون نفر) در پژوهش‌های جدید مردود دانسته می‌شود.',
      'لوح بابلی نشان می‌دهد که پس از نبرد، مازیوس (فرمانده جناح راست هخامنشی) بابل را بدون ویرانی تسلیم کرد و به‌عنوان ساتراپ ابقا شد.',
    ],
    tacticalAnalysis: [
      'برخلاف تصور رایج، نبرد گوگمل یک پیروزی آسان نبود؛ جناح راست هخامنشی (مازیوس) تا آستانهٔ شکست دادن جناح چپ مقدونیه پیش رفت و سوارهٔ باختری بسوس نبرد سختی تحمیل کرد.',
      'وابستگی بیش از حد انسجام سپاه به حضور شخص شاهنشاه در مرکز خط سبب شد با گسسته‌شدن آن نقطه، هماهنگی کل میدان از دست برود.',
    ],
    sources: [
      'Babylonian Astronomical Diary BM 36761 (ADRTB -330)',
      'Arrian, Anabasis of Alexander, Book 3.8–15',
      'Pierre Briant, Darius in the Shadow of Alexander (Harvard University Press, 2015)',
    ],
  },
  {
    id: 'edessa',
    title: 'نبرد ادسا',
    subtitle: 'محاصرهٔ سپاه روم و اسارت امپراتور والرین به دست شاپور یکم ساسانی',
    era: 'باستان',
    dateLabel: 'بهار ۲۶۰ میلادی',
    dateCertainty: 'تاریخ مستند',
    location: 'پیرامون ادسا (شانلی‌اورفهٔ کنونی)',
    iranianSide: 'شاهنشاهی ساسانی (شاپور یکم)',
    opposingSide: 'امپراتوری روم',
    iranianCommander: 'شاپور یکم ساسانی',
    opposingCommander: 'امپراتور والرین',
    iranianForce: 'سوارهٔ سنگین اسواران و سپاه ایالات ساسانی (شمار دقیق ثبت نشده)',
    opposingForce: 'به روایت کتیبهٔ کعبهٔ زرتشت: ۷۰٬۰۰۰ تن از سراسر استان‌های روم',
    forceCertainty: 'برآورد مورد اختلاف',
    outcome: 'پیروزی تاریخی ساسانیان و نخستین اسارت یک امپراتور روم در میدان نبرد',
    summary:
      'در اوج سومین لشکرکشی شاپور یکم به شرق روم، سپاه والرین که به یاری ادسا آمده بود، در محاصرهٔ سواره‌نظام ساسانی و همه‌گیری طاعون گرفتار شد و خود امپراتور روم به اسارت درآمد.',
    terrainKind: 'plain',
    terrainNote: 'دشت و تپه‌ماهورهای میان حران و ادسا؛ کنترل راه‌های تدارکاتی سرنوشت محاصره را رقم زد.',
    phases: [
      {
        id: 'ede-1',
        stepLabel: 'مرحله ۱ · آرایش آغازین',
        title: 'محاصرهٔ ادسا توسط شاپور و پیشروی والرین',
        commentary:
          'شاپور یکم شهر استراتژیک ادسا را محاصره کرد تا والرین را به میدان باز بکشاند. والرین با سپاه بزرگ گردآمده از استان‌های گوناگون روم برای شکستن محاصره حرکت کرد.',
        units: [
          { id: 'e1-o1', label: 'شهر ادسا (تحت محاصره)', side: 'opponent', kind: 'camp', x: 350, y: 120 },
          { id: 'e1-o2', label: 'سپاه امپراتور والرین', side: 'opponent', kind: 'infantry', x: 145, y: 235 },
          { id: 'e1-i1', label: 'سپاه محاصره‌گر ساسانی', side: 'iran', kind: 'infantry', x: 430, y: 135 },
          { id: 'e1-i2', label: 'سوارهٔ سنگین اسواران', side: 'iran', kind: 'cavalry', x: 465, y: 235 },
        ],
        arrows: [
          { fromX: 185, fromY: 225, toX: 305, toY: 165, side: 'opponent', label: 'پیشروی برای نجات ادسا' },
          { fromX: 455, fromY: 235, toX: 355, toY: 230, side: 'iran', label: 'گسترش اسواران' },
        ],
      },
      {
        id: 'ede-2',
        stepLabel: 'مرحله ۲ · حرکت کلیدی',
        title: 'بستن راه‌های تدارکاتی و فرسایش سپاه روم',
        commentary:
          'سواره‌نظام ساسانی با مانور از جناحین، راه‌های تدارکاتی و عقب‌نشینی والرین را قطع کرد. همه‌گیری بیماری در اردوی روم، توان رزمی لژیون‌ها را به شدت کاهش داد.',
        units: [
          { id: 'e2-o1', label: 'ادسا', side: 'opponent', kind: 'camp', x: 355, y: 105 },
          { id: 'e2-o2', label: 'سپاه محاصره‌شدهٔ والرین', side: 'opponent', kind: 'infantry', x: 280, y: 205 },
          { id: 'e2-i1', label: 'جناح شمالی اسواران', side: 'iran', kind: 'cavalry', x: 265, y: 120 },
          { id: 'e2-i2', label: 'بدنهٔ اصلی شاپور', side: 'iran', kind: 'cavalry', x: 435, y: 205 },
          { id: 'e2-i3', label: 'قطع عقبهٔ روم', side: 'iran', kind: 'cavalry', x: 175, y: 265 },
        ],
        arrows: [
          { fromX: 415, fromY: 135, toX: 295, toY: 135, side: 'iran', label: 'دور زدن از شمال' },
          { fromX: 410, fromY: 225, toX: 205, toY: 265, side: 'iran', label: 'قطع مسیر تدارکات' },
        ],
      },
      {
        id: 'ede-3',
        stepLabel: 'مرحله ۳ · نقطهٔ عطف',
        title: 'درهم‌شکستن تلاش خروج و اسارت والرین',
        commentary:
          'بر اساس کتیبهٔ سه‌زبانهٔ شاپور یکم در کعبهٔ زرتشت، در نبرد بزرگ آن سوی حران و ادسا، شاپور «به دست خویش» امپراتور والرین، فرماندهان، سناتورها و نگهبانانش را به اسارت گرفت.',
        units: [
          { id: 'e3-o1', label: 'حلقهٔ نهایی سپاه والرین', side: 'opponent', kind: 'infantry', x: 295, y: 200 },
          { id: 'e3-i1', label: 'فشار از شمال', side: 'iran', kind: 'cavalry', x: 295, y: 128 },
          { id: 'e3-i2', label: 'شاپور یکم و اسواران', side: 'iran', kind: 'cavalry', x: 410, y: 200 },
          { id: 'e3-i3', label: 'فشار از جنوب', side: 'iran', kind: 'cavalry', x: 295, y: 278 },
        ],
        arrows: [
          { fromX: 395, fromY: 200, toX: 325, toY: 200, side: 'iran', label: 'اسارت امپراتور روم' },
          { fromX: 295, fromY: 140, toX: 295, toY: 180, side: 'iran' },
          { fromX: 295, fromY: 265, toX: 295, toY: 222, side: 'iran' },
        ],
      },
      {
        id: 'ede-4',
        stepLabel: 'مرحله ۴ · فرجام',
        title: 'ثبت پیروزی در نقش رستم و به‌کارگیری مهندسان رومی در خوزستان',
        commentary:
          'اسیران رومی به پارس و خوزستان منتقل شدند و بسیاری از مهندسان و صنعتگران آنان در ساخت شهرهایی مانند بیشاپور و «بند قیصر» شوشتر به کار گرفته شدند.',
        units: [
          { id: 'e4-i1', label: 'انتقال اسیران به پارس و خوزستان', side: 'iran', kind: 'camp', x: 510, y: 205 },
          { id: 'e4-i2', label: 'تثبیت برتری ساسانی در سوریه و کیلیکیه', side: 'iran', kind: 'cavalry', x: 260, y: 175 },
        ],
        arrows: [
          { fromX: 295, fromY: 185, toX: 480, toY: 205, side: 'iran', label: 'اسکان در بیشاپور و شوشتر' },
        ],
      },
    ],
    historicalEvidence: [
      'مهم‌ترین سند هم‌زمان، کتیبهٔ سه‌زبانهٔ شاپور یکم بر دیوار کعبهٔ زرتشت (ŠKZ، به پارسی میانه، پارتی و یونانی) است که فهرست ایالات سپاه والرین و شمار ۷۰ هزار تن را ثبت کرده است.',
      'نقش‌برجسته‌های نقش رستم، بیشاپور و دارابگرد این پیروزی را جاودانه کرده‌اند؛ در این نقش‌ها والرین ایستاده و دست‌هایش در دست شاپور است.',
      'منابع رومی (مانند زوسیموس و لاکتانتیوس) برای کاستن از سنگینی شکست، ادعا کردند والرین هنگام مذاکره اسیر شد؛ مورخان جدید روایت کتیبهٔ شاپور و محاصرهٔ نظامی را معتبرتر می‌دانند.',
    ],
    tacticalAnalysis: [
      'ادسا اوج کارآمدی سوارهٔ سنگین زرهپوش ساسانی (اسواران) در ترکیب با محاصرهٔ راهبردی بود که نشان داد ایران ساسانی هم‌تراز نظامی امپراتوری روم است.',
      'بهره‌گیری شاپور از اسیران مهندس رومی در سازه‌های آبی خوزستان (بند قیصر شوشتر) پیروزی نظامی را به زیرساخت اقتصادی پایدار تبدیل کرد.',
    ],
    sources: [
      'کتیبهٔ سه‌زبانهٔ شاپور یکم در کعبهٔ زرتشت (ŠKZ)، بند ۱۸–۲۶',
      'Touraj Daryaee, Sasanian Persia: The Rise and Fall of an Empire',
      'Encyclopaedia Iranica, "Šāpur I" (Shapur Shahbazi)',
    ],
  },
  {
    id: 'qadisiyyah',
    title: 'نبرد قادسیه',
    subtitle: 'نبرد چهارروزهٔ سپاه ساسانی به فرماندهی رستم فرخزاد و سپاه خلافت راشدین',
    era: 'میانه',
    dateLabel: 'حدود ۶۳۶ میلادی (۱۵ هجری؛ سال دقیق میان ۶۳۵ تا ۶۳۷ مورد بحث است)',
    dateCertainty: 'مورد اختلاف مورخان',
    location: 'دشت قادسیه، غرب رود فرات و حیره',
    iranianSide: 'شاهنشاهی ساسانی (یزدگرد سوم)',
    opposingSide: 'خلافت راشدین',
    iranianCommander: 'سپهبد رستم فرخزاد',
    opposingCommander: 'سعد بن ابی‌وقاص',
    iranianForce: 'منابع کهن ۶۰ تا ۱۲۰ هزار گفته‌اند؛ برآورد مورخان جدید حدود ۲۰٬۰۰۰ تا ۴۰٬۰۰۰ تن',
    opposingForce: 'حدود ۱۵٬۰۰۰ تا ۳۰٬۰۰۰ تن (با رسیدن نیروهای کمکی شام در روز سوم)',
    forceCertainty: 'برآورد مورد اختلاف',
    outcome: 'کشته‌شدن رستم فرخزاد، فروپاشی خط دفاعی میانرودان و گشوده‌شدن راه تیسفون',
    summary:
      'پس از جنگ‌های فرسایشی داخلی و نبرد طولانی با بیزانس، سپاه ساسانی به فرماندهی رستم فرخزاد در قادسیه با اعراب مسلمان روبه‌رو شد. نبرد سه تا چهار روز به درازا کشید و سرانجام با توفان شن و کشته‌شدن رستم ورق برگشت.',
    terrainKind: 'river',
    terrainNote: 'حاشیهٔ غربی کانال عتیق (شاخه‌ای از فرات) میان نخلستان‌ها و بادیه؛ پل‌های باریک امکان عقب‌نشینی منظم را محدود می‌کرد.',
    phases: [
      {
        id: 'qad-1',
        stepLabel: 'مرحله ۱ · روز اول (ارماث)',
        title: 'عبور سپاه ساسانی از کانال عتیق و پیشروی فیل‌ها',
        commentary:
          'رستم فرخزاد که ابتدا خواهان جنگ فرسایشی بود، به اصرار دربار از کانال عبور کرد. در روز نخست، یورش فیل‌های جنگی ساسانی صفوف سوارهٔ عرب را دچار آشفتگی کرد.',
        units: [
          { id: 'q1-i1', label: 'سپاه رستم فرخزاد', side: 'iran', kind: 'infantry', x: 435, y: 185 },
          { id: 'q1-i2', label: 'یگان فیل‌های جنگی', side: 'iran', kind: 'cavalry', x: 355, y: 155 },
          { id: 'q1-i3', label: 'پل کانال عتیق', side: 'iran', kind: 'camp', x: 520, y: 185 },
          { id: 'q1-o1', label: 'سپاه سعد بن ابی‌وقاص', side: 'opponent', kind: 'infantry', x: 185, y: 185 },
        ],
        arrows: [
          { fromX: 355, fromY: 160, toX: 235, toY: 175, side: 'iran', label: 'یورش فیل‌ها' },
        ],
      },
      {
        id: 'qad-2',
        stepLabel: 'مرحله ۲ · روز دوم (اغواث)',
        title: 'ورود نیروهای کمکی شام و مهار فیل‌ها',
        commentary:
          'نیروهای کمکی از جبههٔ شام (به فرماندهی قعقاع بن عمرو) در دسته‌های پیاپی وارد میدان شدند تا روحیهٔ سپاه خلافت بالا برود؛ همزمان تاکتیک هدف‌گیری چشمان و خرطوم فیل‌ها به کار بسته شد.',
        units: [
          { id: 'q2-i1', label: 'بدنهٔ اصلی ساسانی', side: 'iran', kind: 'infantry', x: 425, y: 185 },
          { id: 'q2-o1', label: 'صف اصلی عرب', side: 'opponent', kind: 'infantry', x: 215, y: 185 },
          { id: 'q2-o2', label: 'کمکی‌های شام', side: 'opponent', kind: 'cavalry', x: 135, y: 95 },
        ],
        arrows: [
          { fromX: 150, fromY: 105, toX: 235, toY: 155, side: 'opponent', label: 'ورود کمکی‌ها' },
          { fromX: 395, fromY: 185, toX: 250, toY: 185, side: 'iran' },
        ],
      },
      {
        id: 'qad-3',
        stepLabel: 'مرحله ۳ · روز سوم و شب هریر',
        title: 'نبرد شبانهٔ فرسایشی و برگشت فیل‌ها به صفوف خودی',
        commentary:
          'در روز سوم فیل‌های زخمی به صفوف خودی رم کردند و نبرد بدون توقف تا سراسر شب («لیلةالهریر») ادامه یافت. خستگی شدید هر دو سپاه را تا آستانهٔ فروپاشی رساند.',
        units: [
          { id: 'q3-i1', label: 'صف فرسودهٔ ساسانی', side: 'iran', kind: 'infantry', x: 410, y: 185 },
          { id: 'q3-o1', label: 'فشار مداوم شبانه', side: 'opponent', kind: 'infantry', x: 290, y: 185 },
        ],
        arrows: [
          { fromX: 315, fromY: 170, toX: 385, toY: 170, side: 'opponent', label: 'نبرد شبانه' },
          { fromX: 385, fromY: 205, toX: 315, toY: 205, side: 'iran' },
        ],
      },
      {
        id: 'qad-4',
        stepLabel: 'مرحله ۴ · روز چهارم (فرجام)',
        title: 'توفان شن، کشته‌شدن رستم فرخزاد و عقب‌نشینی به تیسفون',
        commentary:
          'باد و گردوغبار غربی دید سپاه ساسانی را مختل کرد. با نفوذ به مرکز فرماندهی و کشته‌شدن رستم فرخزاد، مرکز سپاه از هم پاشید و یگان‌های بازمانده (از جمله جالینوس) به سوی تیسفون عقب نشستند.',
        units: [
          { id: 'q4-i1', label: 'عقب‌نشینی به آن سوی کانال', side: 'iran', kind: 'infantry', x: 525, y: 185 },
          { id: 'q4-o1', label: 'تسلط بر دشت قادسیه', side: 'opponent', kind: 'cavalry', x: 345, y: 185 },
        ],
        arrows: [
          { fromX: 345, fromY: 185, toX: 465, toY: 185, side: 'opponent', label: 'شکاف در مرکز' },
          { fromX: 465, fromY: 185, toX: 565, toY: 185, side: 'iran', dashed: true, label: 'عقب‌نشینی به تیسفون' },
        ],
      },
    ],
    historicalEvidence: [
      'بخش عمدهٔ گزارش‌های تفصیلی از تاریخ طبری (به نقل از سیف بن عمر) و بلاذری است که حدود دو سده پس از رویداد تدوین شده‌اند؛ به همین دلیل مورخان معاصر در تاریخ دقیق (۶۳۵، ۶۳۶ یا ۶۳۷ م) و آمار سپاهیان اختلاف دارند.',
      'نامهٔ منسوب به رستم فرخزاد در شاهنامهٔ فردوسی بازتابی ادبی از فضای یأس و آگاهی از شکاف‌های داخلی پایان دورهٔ ساسانی است، نه یک سند آرشیوی هم‌زمان.',
      'پژوهش‌های نوین (مانند پروانه پورشریعتی) نقش شکاف میان خاندان‌های پارتی و پارسی و فرسودگی پس از جنگ ۲۶ ساله با بیزانس را در شکست ساسانیان کلیدی می‌دانند.',
    ],
    tacticalAnalysis: [
      'عبور سپاه ساسانی از کانال عتیق باعث شد پشت سر نیروها به آب محدود شود و مزیت دفاعی کانال از بین برود.',
      'چنان‌که در گوگمل هم رخ داد، تمرکز فرماندهی در یک فرد سبب شد با کشته‌شدن سپهبد رستم، پیوند میان جناح‌های سپاه یک‌باره گسسته شود.',
    ],
    sources: [
      'تاریخ طبری، ج ۴ (حوادث سال ۱۴–۱۵ هجری)',
      'Parvaneh Pourshariati, Decline and Fall of the Sasanian Empire (I.B. Tauris, 2008)',
      'Encyclopaedia Iranica, "Qādesiya, Battle of" (D. Gershon Lewental)',
    ],
  },
  {
    id: 'chaldiran',
    title: 'نبرد چالدران',
    subtitle: 'تقابل سوارهٔ قزلباش شاه اسماعیل یکم با توپخانه و تفنگداران ینی‌چری عثمانی',
    era: 'دوران جدید',
    dateLabel: '۱ شهریور ۸۹۳ خ (۲۳ اوت ۱۵۱۴ م / ۲ رجب ۹۲۰ ق)',
    dateCertainty: 'تاریخ مستند',
    location: 'دشت چالدران، آذربایجان غربی',
    iranianSide: 'ایران صفوی (شاه اسماعیل یکم)',
    opposingSide: 'امپراتوری عثمانی (سلطان سلیم یکم)',
    iranianCommander: 'شاه اسماعیل یکم و محمدخان استاجلو',
    opposingCommander: 'سلطان سلیم یکم و سنان‌پاشا',
    iranianForce: 'حدود ۲۰٬۰۰۰ تا ۴۰٬۰۰۰ سوارهٔ قزلباش (بدون توپخانهٔ مؤثر)',
    opposingForce: 'حدود ۶۰٬۰۰۰ تا ۱۰۰٬۰۰۰ تن + ۲۰۰ تا ۳۰۰ عراده توپ و تفنگداران ینی‌چری',
    forceCertainty: 'برآورد مورد اختلاف',
    outcome: 'پیروزی تاکتیکی عثمانی، اشغال کوتاه‌مدت تبریز و آغاز اصلاحات آتشبار صفوی',
    summary:
      'در دشت چالدران، سوارهٔ دلیر قزلباش جناح چپ عثمانی را شکست داد، اما دیوار زنجیرشدهٔ ارابه‌ها، توپخانهٔ سنگین و شلیک هماهنگ تفنگداران ینی‌چری مرکز سپاه صفوی را متوقف کرد.',
    terrainKind: 'mountain',
    terrainNote: 'دشت کوهستانی مرتفع در آذربایجان؛ موضع دفاعی عثمانی بر بلندی و پشت ارابه‌های زنجیرشده برتری آتش ایجاد کرد.',
    phases: [
      {
        id: 'cha-1',
        stepLabel: 'مرحله ۱ · آرایش آغازین',
        title: 'دیوار توپ و ارابهٔ عثمانی در برابر دو ستون سوارهٔ قزلباش',
        commentary:
          'سلطان سلیم مرکز سپاه خود را پشت ارابه‌های زنجیرشده با توپخانه و تفنگداران ینی‌چری مستقر کرد. برخی سرداران صفوی پیشنهاد شبیخون قبل از آرایش عثمانی دادند، اما شاه اسماعیل نبرد روبه‌رو در روز را برگزید.',
        units: [
          { id: 'ch1-i1', label: 'جناح راست (شاه اسماعیل)', side: 'iran', kind: 'cavalry', x: 185, y: 115 },
          { id: 'ch1-i2', label: 'جناح چپ (استاجلو)', side: 'iran', kind: 'cavalry', x: 185, y: 250 },
          { id: 'ch1-o1', label: 'جناح چپ عثمانی (روم‌ایلی)', side: 'opponent', kind: 'cavalry', x: 450, y: 105 },
          { id: 'ch1-o2', label: 'دیوار ارابه، توپ و ینی‌چری', side: 'opponent', kind: 'artillery', x: 470, y: 185 },
          { id: 'ch1-o3', label: 'جناح راست عثمانی (آناتولی)', side: 'opponent', kind: 'cavalry', x: 450, y: 265 },
        ],
        arrows: [
          { fromX: 210, fromY: 115, toX: 410, toY: 108, side: 'iran', label: 'یورش شاه اسماعیل' },
          { fromX: 210, fromY: 250, toX: 410, toY: 258, side: 'iran', label: 'یورش استاجلو' },
        ],
      },
      {
        id: 'cha-2',
        stepLabel: 'مرحله ۲ · حرکت کلیدی',
        title: 'پیروزی شاه اسماعیل در جناح راست و گیر افتادن استاجلو در آتش توپ',
        commentary:
          'شاه اسماعیل جناح چپ عثمانی (سوارهٔ روم‌ایلی) را در هم شکست و فرمانده آن را از پای درآورد؛ اما جناح چپ صفوی به فرماندهی استاجلو در برابر شلیک پیوستهٔ توپخانهٔ سنان‌پاشا تلفات سنگینی دید.',
        units: [
          { id: 'ch2-i1', label: 'پیشروی شاه اسماعیل', side: 'iran', kind: 'cavalry', x: 420, y: 100 },
          { id: 'ch2-i2', label: 'جناح چپ صفوی زیر آتش توپ', side: 'iran', kind: 'cavalry', x: 350, y: 255 },
          { id: 'ch2-o2', label: 'آتشبار توپ و ینی‌چری', side: 'opponent', kind: 'artillery', x: 470, y: 185 },
          { id: 'ch2-o3', label: 'سنان‌پاشا (جناح راست)', side: 'opponent', kind: 'cavalry', x: 465, y: 268 },
        ],
        arrows: [
          { fromX: 448, fromY: 205, toX: 375, toY: 248, side: 'opponent', label: 'شلیک زنجیره‌ای توپ' },
        ],
      },
      {
        id: 'cha-3',
        stepLabel: 'مرحله ۳ · نقطهٔ عطف',
        title: 'چرخش آتش ینی‌چری به سوی مرکز و سوارهٔ شاه اسماعیل',
        commentary:
          'پس از فروپاشی جناح چپ صفوی، توپ‌ها و تفنگداران ینی‌چری با چرخش زاویه، آتش سنگین خود را بر جناح شاه اسماعیل متمرکز کردند. شمشیر و نیزهٔ قزلباش یارای عبور از دیوار آتشین ارابه‌ها را نداشت.',
        units: [
          { id: 'ch3-i1', label: 'سوارهٔ شاه اسماعیل زیر آتش', side: 'iran', kind: 'cavalry', x: 375, y: 140 },
          { id: 'ch3-o2', label: 'تمرکز آتش توپ و تفنگ', side: 'opponent', kind: 'artillery', x: 475, y: 185 },
          { id: 'ch3-o3', label: 'محاصرهٔ سوارهٔ عثمانی', side: 'opponent', kind: 'cavalry', x: 455, y: 250 },
        ],
        arrows: [
          { fromX: 455, fromY: 175, toX: 398, toY: 148, side: 'opponent', label: 'آتش متمرکز ینی‌چری' },
          { fromX: 445, fromY: 235, toX: 392, toY: 165, side: 'opponent' },
        ],
      },
      {
        id: 'cha-4',
        stepLabel: 'مرحله ۴ · فرجام',
        title: 'عقب‌نشینی صفوی و خروج ناچار عثمانی از تبریز در زمستان',
        commentary:
          'شاه اسماعیل با تلفات سنگین میدان را ترک کرد. سلطان سلیم به تبریز وارد شد، اما به دلیل کمبود آذوقه، سرمای زودرس و شورش ینی‌چری‌ها تنها پس از حدود یک هفته ناچار به تخلیهٔ تبریز شد.',
        units: [
          { id: 'ch4-i1', label: 'بازسازی سپاه صفوی در شرق', side: 'iran', kind: 'cavalry', x: 140, y: 180 },
          { id: 'ch4-o1', label: 'تخلیهٔ تبریز و بازگشت عثمانی', side: 'opponent', kind: 'camp', x: 465, y: 180 },
        ],
        arrows: [
          { fromX: 450, fromY: 180, toX: 565, toY: 180, side: 'opponent', dashed: true, label: 'بازگشت به آناتولی' },
        ],
      },
    ],
    historicalEvidence: [
      'چالدران یکی از مستندترین نبردهای دورهٔ صفوی است که در تواریخ صفوی (عالم‌آرای عباسی، احسن‌التواریخ) و اسناد رسمی عثمانی (روزنامه‌های لشکرکشی سلیم) ثبت شده است.',
      'گزارش‌های سفیران ونیزی (مانند کاترینو زنو) نیز بر نقش تعیین‌کنندهٔ برتری عددی و سلاح‌های گرم عثمانی در برابر سوارهٔ بدون توپ صفوی تأکید کرده‌اند.',
    ],
    tacticalAnalysis: [
      'چالدران نقطهٔ پایان دوران برتری مطلق سواره‌نظام سنتی در غرب آسیا بود و ایران صفوی را به سوی ایجاد سپاه تفنگچی و توپخانه (که بعدها در عصر شاه عباس یکم به اوج رسید) سوق داد.',
      'اگرچه عثمانی در میدان پیروز شد، اما نتوانست دولت صفوی را براندازد و توازن راهبردی ایران در فلات مرکزی حفظ شد.',
    ],
    sources: [
      'حسن بیگ روملو، احسن‌التواریخ (رویدادهای سال ۹۲۰ ق)',
      'Encyclopaedia Iranica, "Čālderān" (Michael J. McCaffrey)',
      'Roger Savory, Iran under the Safavids (Cambridge University Press)',
    ],
  },
  {
    id: 'damghan',
    title: 'نبرد مهماندوست (دامغان)',
    subtitle: 'بازگشت اقتدار ایران با تاکتیک تفنگداران جزایرچی و توپخانهٔ نادرشاه',
    era: 'دوران جدید',
    dateLabel: '۷ مهر ۱۱۰۸ خ (۲۹ سپتامبر ۱۷۲۹ م / ۶ ربیع‌الاول ۱۱۴۲ ق)',
    dateCertainty: 'تاریخ مستند',
    location: 'دشت مهماندوست، نزدیکی دامغان',
    iranianSide: 'سپاه ایران (نادر قلی افشار)',
    opposingSide: 'سپاه اشرف هوتکی (افغان)',
    iranianCommander: 'نادر قلی افشار (نادرشاه بعدی)',
    opposingCommander: 'اشرف افغان',
    iranianForce: 'حدود ۲۵٬۰۰۰ تن (تفنگداران جزایرچی، توپخانه و زنبورک)',
    opposingForce: 'حدود ۴۰٬۰۰۰ تا ۵۰٬۰۰۰ تن (بیشتر سواره‌نظام سبک و زنبورک)',
    forceCertainty: 'برآورد مورد اختلاف',
    outcome: 'پیروزی درخشان نادر، فروپاشی سپاه اشرف و هموارشدن راه آزادسازی اصفهان',
    summary:
      'پس از سقوط اصفهان و آشوب هفت‌ساله، نادر در مهماندوست دامغان ارتشی منضبط با شلیک هماهنگ تفنگداران و توپخانه در برابر سوارهٔ پرشمار اشرف آرایش داد و سرآغاز بازپس‌گیری سراسر ایران را رقم زد.',
    terrainKind: 'plain',
    terrainNote: 'دشت باز کنار رود مهماندوست در مسیر خراسان به ری؛ میدان دید صاف برای شلیک متمرکز تفنگ و توپ.',
    phases: [
      {
        id: 'dam-1',
        stepLabel: 'مرحله ۱ · آرایش آغازین',
        title: 'آرایش چهارضلعی و فشردهٔ نادر در برابر هلال سوارهٔ اشرف',
        commentary:
          'نادر برخلاف رسم کهن، سپاه را در یک بلوک منسجم چهارضلعی با توپخانه در جلو و پشت، و تفنگداران آموزش‌دیدهٔ جزایرچی در صفوف منظم چید تا سوارهٔ اشرف نتواند آن را دور بزند.',
        units: [
          { id: 'd1-i1', label: 'مربع تفنگداران و توپ نادر', side: 'iran', kind: 'artillery', x: 435, y: 185 },
          { id: 'd1-i2', label: 'سوارهٔ ذخیرهٔ نادر', side: 'iran', kind: 'cavalry', x: 525, y: 185 },
          { id: 'd1-o1', label: 'جناح راست اشرف', side: 'opponent', kind: 'cavalry', x: 185, y: 105 },
          { id: 'd1-o2', label: 'مرکز اشرف', side: 'opponent', kind: 'cavalry', x: 175, y: 185 },
          { id: 'd1-o3', label: 'جناح چپ اشرف', side: 'opponent', kind: 'cavalry', x: 185, y: 265 },
        ],
        arrows: [
          { fromX: 210, fromY: 115, toX: 395, toY: 155, side: 'opponent', label: 'یورش سه‌سویهٔ اشرف' },
          { fromX: 205, fromY: 185, toX: 395, toY: 185, side: 'opponent' },
          { fromX: 210, fromY: 255, toX: 395, toY: 215, side: 'opponent' },
        ],
      },
      {
        id: 'dam-2',
        stepLabel: 'مرحله ۲ · حرکت کلیدی',
        title: 'آتش هماهنگ جزایرچی‌ها و درهم‌شکستن یورش سواره',
        commentary:
          'نادر فرمان داد تا نزدیک‌شدن کامل سواران اشرف هیچ شلیکی نشود؛ سپس با یک فرمان، شلیک هماهنگ تفنگ‌های سنگین جزایر و توپخانه موج اول یورش را در هم کوبید.',
        units: [
          { id: 'd2-i1', label: 'شلیک هماهنگ جزایرچی‌ها و توپ', side: 'iran', kind: 'artillery', x: 435, y: 185 },
          { id: 'd2-o1', label: 'سوارهٔ متوقف‌شدهٔ اشرف', side: 'opponent', kind: 'cavalry', x: 295, y: 135 },
          { id: 'd2-o2', label: 'سوارهٔ متوقف‌شدهٔ اشرف', side: 'opponent', kind: 'cavalry', x: 295, y: 235 },
        ],
        arrows: [
          { fromX: 410, fromY: 175, toX: 325, toY: 145, side: 'iran', label: 'رگبار هماهنگ' },
          { fromX: 410, fromY: 195, toX: 325, toY: 225, side: 'iran' },
        ],
      },
      {
        id: 'dam-3',
        stepLabel: 'مرحله ۳ · نقطهٔ عطف',
        title: 'پیشروی منظم مربع نادر و فروپاشی مرکز اشرف',
        commentary:
          'به جای ماندن در حالت دفاعی، نادر دستور پیشروی یکپارچهٔ پیادگان و توپخانه را صادر کرد. گلوله‌های توپ نادر مرکز سپاه اشرف را شکافت و انسجام نیروهای هوتکی از میان رفت.',
        units: [
          { id: 'd3-i1', label: 'پیشروی تهاجمی مربع نادر', side: 'iran', kind: 'infantry', x: 340, y: 185 },
          { id: 'd3-i2', label: 'سوارهٔ تعقیب‌کننده', side: 'iran', kind: 'cavalry', x: 445, y: 120 },
          { id: 'd3-o1', label: 'فروپاشی مرکز اشرف', side: 'opponent', kind: 'cavalry', x: 195, y: 185 },
        ],
        arrows: [
          { fromX: 380, fromY: 185, toX: 235, toY: 185, side: 'iran', label: 'پیشروی با توپخانه' },
        ],
      },
      {
        id: 'dam-4',
        stepLabel: 'مرحله ۴ · فرجام',
        title: 'گریز اشرف به سوی ورامین و اصفهان',
        commentary:
          'اشرف با از دست دادن بخش بزرگی از سپاه و توپخانه‌اش به سوی سردره‌خوار و مورچه‌خورت عقب نشست و ظرف دو ماه اصفهان و مرکز ایران به دست نادر آزاد شد.',
        units: [
          { id: 'd4-i1', label: 'تثبیت پیروزی نادر', side: 'iran', kind: 'infantry', x: 310, y: 185 },
          { id: 'd4-o1', label: 'عقب‌نشینی شتابان اشرف', side: 'opponent', kind: 'cavalry', x: 105, y: 185 },
        ],
        arrows: [
          { fromX: 230, fromY: 185, toX: 120, toY: 185, side: 'opponent', dashed: true, label: 'گریز به غرب' },
        ],
      },
    ],
    historicalEvidence: [
      'جزئیات آرایش نادر در مهماندوست در «جهانگشای نادری» میرزا مهدی خان استرآبادی و «عالم‌آرای نادری» محمدکاظم مروی ثبت شده است.',
      'تأثیر تاکتیکی تفنگ‌های سنگین جزایر (با برد و دقت بالاتر از تفنگ‌های سرپر معمولی) در پژوهش‌های نظامی جدید (از جمله مایکل آکسوورتی) برجسته شده است.',
    ],
    tacticalAnalysis: [
      'مهماندوست نشان داد که نادر درس نبرد چالدران را به خوبی آموخته بود: ترکیب انضباط آتشباری پیاده با تحرک سریع، برتری عددی سواره‌نظام سنتی را بی‌اثر کرد.',
      'این پیروزی نقطهٔ عطف روانی و سیاسی بود که پس از سال‌ها اشغال و تجزیه، امکان یکپارچگی دوبارهٔ ایران را فراهم آورد.',
    ],
    sources: [
      'میرزا مهدی خان استرآبادی، جهانگشای نادری',
      'Michael Axworthy, The Sword of Persia: Nader Shah (I.B. Tauris, 2006)',
      'Encyclopaedia Iranica, "Nāder Shah" (Ernest Tucker)',
    ],
  },
  {
    id: 'karnal',
    title: 'نبرد کرنال',
    subtitle: 'فریب تاکتیکی و آتش متحرک زنبورک و جزایرچی نادرشاه در برابر سپاه گورکانی هند',
    era: 'دوران جدید',
    dateLabel: '۵ اسفند ۱۱۱۷ خ (۲۴ فوریه ۱۷۳۹ م / ۱۵ ذیقعده ۱۱۵۱ ق)',
    dateCertainty: 'تاریخ مستند',
    location: 'دشت کرنال، شمال دهلی',
    iranianSide: 'ایران افشاری (نادرشاه)',
    opposingSide: 'امپراتوری گورکانی هند (محمدشاه)',
    iranianCommander: 'نادرشاه افشار',
    opposingCommander: 'محمدشاه، خان‌دوران و سعادت‌خان',
    iranianForce: 'حدود ۵۵٬۰۰۰ جنگجو (به همراه زنبورک‌ها و جزایرچی‌ها)',
    opposingForce: 'حدود ۷۵٬۰۰۰ تا ۱۰۰٬۰۰۰ جنگجو + صدها فیل (به علاوهٔ صدها هزار خدمهٔ اردو)',
    forceCertainty: 'برآورد مورد اختلاف',
    outcome: 'پیروزی برق‌آسای نادرشاه در کمتر از سه ساعت و تسلیم محمدشاه گورکانی',
    summary:
      'نادرشاه از حملهٔ مستقیم به اردوی مستحکم محمدشاه پرهیز کرد و با کمین‌گذاری و کشاندن سرداران گورکانی به میدان باز، با آتش سریع زنبورک‌ها (توپ‌های شترسوار) و تفنگداران جزایرچی، نبرد را در حدود سه ساعت یکسره کرد.',
    terrainKind: 'plain',
    terrainNote: 'دشت کرنال با کانال آب و جنگل‌های پراکنده؛ اردوی گورکانی سنگربندی‌شده اما پراکنده و کند در هماهنگی بود.',
    phases: [
      {
        id: 'kar-1',
        stepLabel: 'مرحله ۱ · آرایش آغازین',
        title: 'پرهیز نادر از حمله به سنگر و کمین در برابر ستون‌های گورکانی',
        commentary:
          'نادر پس از شناسایی اردوی سنگربندی‌شدهٔ گورکانی، سپاه خود را به سه بخش تقسیم کرد و با فرستادن دسته‌های چابک به کمین‌گاه‌ها، فرماندهان گورکانی را به بیرون کشیدن از سنگر تحریک کرد.',
        units: [
          { id: 'k1-i1', label: 'کمین نصرالله میرزا و نادر', side: 'iran', kind: 'artillery', x: 215, y: 125 },
          { id: 'k1-i2', label: 'زنبورک‌چی‌ها و جزایرچی‌ها', side: 'iran', kind: 'artillery', x: 225, y: 215 },
          { id: 'k1-o1', label: 'اردوی مستحکم محمدشاه', side: 'opponent', kind: 'camp', x: 525, y: 185 },
          { id: 'k1-o2', label: 'ستون سعادت‌خان', side: 'opponent', kind: 'cavalry', x: 425, y: 120 },
          { id: 'k1-o3', label: 'ستون خان‌دوران', side: 'opponent', kind: 'cavalry', x: 430, y: 245 },
        ],
        arrows: [
          { fromX: 415, fromY: 120, toX: 295, toY: 130, side: 'opponent', label: 'خروج شتاب‌زده از سنگر' },
        ],
      },
      {
        id: 'kar-2',
        stepLabel: 'مرحله ۲ · حرکت کلیدی',
        title: 'کمین فریبنده و درگیر شدن جداگانهٔ سعادت‌خان و خان‌دوران',
        commentary:
          'سواران پیش‌قراول نادر با گریز فریبنده، سعادت‌خان را به میان کمین جزایرچی‌ها کشاندند. خان‌دوران بدون هماهنگی با مرکز، به کمک او شتافت و او نیز در دام آتش متقابل افتاد.',
        units: [
          { id: 'k2-i1', label: 'آتش متمرکز جزایرچی‌ها', side: 'iran', kind: 'artillery', x: 245, y: 120 },
          { id: 'k2-i2', label: 'آتشبار متحرک زنبورک‌ها', side: 'iran', kind: 'artillery', x: 255, y: 235 },
          { id: 'k2-o1', label: 'سعادت‌خان در کمین', side: 'opponent', kind: 'cavalry', x: 345, y: 125 },
          { id: 'k2-o2', label: 'خان‌دوران زیر آتش', side: 'opponent', kind: 'cavalry', x: 355, y: 235 },
          { id: 'k2-o3', label: 'مرکز غیرفعال محمدشاه', side: 'opponent', kind: 'camp', x: 535, y: 185 },
        ],
        arrows: [
          { fromX: 270, fromY: 122, toX: 330, toY: 125, side: 'iran', label: 'شلیک دقیق' },
          { fromX: 280, fromY: 235, toX: 340, toY: 235, side: 'iran', label: 'آتش زنبورک' },
        ],
      },
      {
        id: 'kar-3',
        stepLabel: 'مرحله ۳ · نقطهٔ عطف',
        title: 'هدف‌گیری فیل‌های فرماندهی و سقوط فرماندهان گورکانی',
        commentary:
          'تفنگداران برگزیدهٔ جزایرچی و زنبورک‌چی‌ها هودج فیل‌های جنگی را که نشان فرماندهان بود هدف گرفتند. خان‌دوران به شدت زخمی شد و سعادت‌خان به اسارت درآمد؛ در حالی که توپخانهٔ سنگین اما کند گورکانی نتوانست وارد عمل شود.',
        units: [
          { id: 'k3-i1', label: 'محاصرهٔ نادرشاه', side: 'iran', kind: 'cavalry', x: 295, y: 180 },
          { id: 'k3-o1', label: 'فروپاشی ستون‌های پیشرو', side: 'opponent', kind: 'cavalry', x: 395, y: 180 },
          { id: 'k3-o2', label: 'اردوی محاصره‌شدهٔ محمدشاه', side: 'opponent', kind: 'camp', x: 535, y: 185 },
        ],
        arrows: [
          { fromX: 320, fromY: 180, toX: 380, toY: 180, side: 'iran', label: 'شکست کامل ستون‌ها' },
        ],
      },
      {
        id: 'kar-4',
        stepLabel: 'مرحله ۴ · فرجام',
        title: 'محاصرهٔ اردوی گورکانی و تسلیم محمدشاه',
        commentary:
          'نادر به جای حملهٔ پرهزینه به سنگر اصلی، راه‌های آذوقهٔ اردوی عظیم محمدشاه را بست و ظرف چند روز امپراتور گورکانی برای تسلیم به اردوی نادرشاه آمد.',
        units: [
          { id: 'k4-i1', label: 'محاصرهٔ تدارکاتی نادر', side: 'iran', kind: 'cavalry', x: 425, y: 185 },
          { id: 'k4-o1', label: 'تسلیم اردوی محمدشاه', side: 'opponent', kind: 'camp', x: 535, y: 185 },
        ],
        arrows: [
          { fromX: 445, fromY: 185, toX: 515, toY: 185, side: 'iran', label: 'محاصره و مذاکره' },
        ],
      },
    ],
    historicalEvidence: [
      'گزارش‌های هم‌زمان ایرانی (استرآبادی) و هندی-فارسی (مانند بیان واقع عبدالکریم کشمیری) بر کوتاهی زمان درگیری (حدود دو تا سه ساعت) و نقش قاطع زنبورک و جزایرچی توافق دارند.',
      'آمارهای چندصدهزار نفری اردوی گورکانی در برخی منابع شامل کل اردوگاه، بازاریان و همراهان غیرنظامی بوده و شمار جنگجویان مؤثر کمتر از آن برآورد می‌شود.',
    ],
    tacticalAnalysis: [
      'کرنال اوج «قدرت آتش متحرک» در قرن هجدهم است: زنبورک‌ها (توپ‌های گردان روی شتر) سرعت سواره و قدرت تخریب توپخانه را با هم ترکیب می‌کردند.',
      'نادر با شناخت شکاف سیاسی میان سرداران گورکانی (نظام‌الملک، خان‌دوران و سعادت‌خان)، آنان را تک‌تک بیرون کشید و شکست داد.',
    ],
    sources: [
      'میرزا مهدی خان استرآبادی، جهانگشای نادری',
      'Michael Axworthy, The Sword of Persia (Chapter 7: Karnal)',
      'Encyclopaedia Iranica, "Karnāl, Battle of"',
    ],
  },
  {
    id: 'tabriz-siege',
    title: 'محاصرهٔ یازده‌ماههٔ تبریز در مشروطه',
    subtitle: 'پایداری محله‌محور ستارخان و باقرخان و نجات انقلاب مشروطه از استبداد صغیر',
    era: 'دوران جدید',
    dateLabel: 'تیر ۱۲۸۷ تا اردیبهشت ۱۲۸۸ خورشیدی (ژوئن ۱۹۰۸ – آوریل ۱۹۰۹ م)',
    dateCertainty: 'تاریخ مستند',
    location: 'محله‌های امیرخیز، خیابان و سراسر شهر تبریز',
    iranianSide: 'مجاهدان مشروطه‌خواه و انجمن ایالتی تبریز',
    opposingSide: 'سپاه دولتی محمدعلی‌شاه (عین‌الدوله، رحیم‌خان و شجاع‌نظام)',
    iranianCommander: 'ستارخان (سردار ملی) و باقرخان (سالار ملی)',
    opposingCommander: 'عین‌الدوله، رحیم‌خان چلبیانلو و صمدخان شجاع‌الدوله',
    iranianForce: 'چند هزار مجاهد داوطلب محله‌ای و داوطلبان قفقازی',
    opposingForce: 'حدود ۲۰٬۰۰۰ تا ۳۰٬۰۰۰ نیروی دولتی و عشایری محاصره‌گر',
    forceCertainty: 'برآورد مورد اختلاف',
    outcome: 'پایداری تبریز، خیزش رشت و اصفهان، فتح تهران و بازگشت مشروطه',
    summary:
      'پس از به توپ بستن مجلس شورای ملی در تهران، تبریز یازده ماه در برابر محاصرهٔ سنگین نیروهای محمدعلی‌شاه ایستاد. سنگرهای کوچه‌به‌کوچه در امیرخیز و خیابان، زمان حیاتی برای بسیج مشروطه‌خواهان گیلان و بختیاری و فتح تهران را خرید.',
    terrainKind: 'city',
    terrainNote: 'بافت متراکم محله‌های تبریز با کوچه‌های باریک، دیوارهای بلند خشتی و سنگرهای پشت‌بامی؛ کاملاً نامناسب برای یورش سوارهٔ عشایری.',
    phases: [
      {
        id: 'tab-1',
        stepLabel: 'مرحله ۱ · تیر ۱۲۸۷',
        title: 'برافراشتن پرچم مقاومت در امیرخیز پس از به توپ بستن مجلس',
        commentary:
          'در حالی که بسیاری از محله‌ها زیر فشار نیروهای دولتی پرچم سفید بالا برده بودند، ستارخان در امیرخیز و باقرخان در محلهٔ خیابان پرچم‌های تسلیم را پایین کشیدند و سنگرهای دفاعی ساختند.',
        units: [
          { id: 't1-i1', label: 'سنگر امیرخیز (ستارخان)', side: 'iran', kind: 'barricade', x: 245, y: 125 },
          { id: 't1-i2', label: 'سنگر محلهٔ خیابان (باقرخان)', side: 'iran', kind: 'barricade', x: 355, y: 235 },
          { id: 't1-o1', label: 'نیروهای دولتی در دوه‌چی و سرخاب', side: 'opponent', kind: 'cavalry', x: 430, y: 125 },
          { id: 't1-o2', label: 'اردوی عین‌الدوله در بیرون شهر', side: 'opponent', kind: 'camp', x: 540, y: 215 },
        ],
        arrows: [
          { fromX: 410, fromY: 130, toX: 280, toY: 128, side: 'opponent', label: 'حمله به امیرخیز' },
        ],
      },
      {
        id: 'tab-2',
        stepLabel: 'مرحله ۲ · مهر ۱۲۸۷',
        title: 'آزادسازی محله‌های داخلی تبریز از نیروهای دولتی',
        commentary:
          'با دفاع منظم در کوچه‌ها و همکاری با داوطلبان و انجمن ایالتی، مجاهدان در مهر ۱۲۸۷ محله‌های دوه‌چی و سرخاب را از نیروهای استبدادی پاک‌سازی کردند و کنترل کل شهر را به دست گرفتند.',
        units: [
          { id: 't2-i1', label: 'پیشروی ستارخان از امیرخیز', side: 'iran', kind: 'barricade', x: 325, y: 125 },
          { id: 't2-i2', label: 'پشتیبانی باقرخان از خیابان', side: 'iran', kind: 'barricade', x: 355, y: 220 },
          { id: 't2-o1', label: 'عقب‌نشینی دولتی‌ها به بیرون شهر', side: 'opponent', kind: 'cavalry', x: 515, y: 155 },
        ],
        arrows: [
          { fromX: 285, fromY: 125, toX: 455, toY: 135, side: 'iran', label: 'پاک‌سازی شهر' },
          { fromX: 365, fromY: 205, toX: 465, toY: 165, side: 'iran' },
        ],
      },
      {
        id: 'tab-3',
        stepLabel: 'مرحله ۳ · زمستان ۱۲۸۷',
        title: 'محاصرهٔ کامل آذوقه و قحطی در زمستان سخت تبریز',
        commentary:
          'عین‌الدوله و رحیم‌خان همهٔ راه‌های ورودی شهر، از جمله جادهٔ جلفا را بستند تا تبریز را با گرسنگی تسلیم کنند. شهر در قحطی سختی فرو رفت، اما سنگرها تا بهار ۱۲۸۸ استوار ماندند.',
        units: [
          { id: 't3-i1', label: 'کمربند سنگرهای تبریز', side: 'iran', kind: 'barricade', x: 315, y: 180 },
          { id: 't3-o1', label: 'بستن جادهٔ جلفا (شمال)', side: 'opponent', kind: 'cavalry', x: 315, y: 78 },
          { id: 't3-o2', label: 'اردوی عین‌الدوله (شرق)', side: 'opponent', kind: 'camp', x: 505, y: 180 },
          { id: 't3-o3', label: 'صمدخان (جنوب و غرب)', side: 'opponent', kind: 'cavalry', x: 165, y: 255 },
        ],
        arrows: [
          { fromX: 315, fromY: 95, toX: 315, toY: 150, side: 'opponent', dashed: true, label: 'محاصرهٔ کامل آذوقه' },
          { fromX: 485, fromY: 180, toX: 355, toY: 180, side: 'opponent', dashed: true },
          { fromX: 195, fromY: 245, toX: 285, toY: 200, side: 'opponent', dashed: true },
        ],
      },
      {
        id: 'tab-4',
        stepLabel: 'مرحله ۴ · بهار ۱۲۸۸ (فرجام)',
        title: 'الهام‌بخشی به رشت و اصفهان و پیروزی مشروطه‌خواهان در تهران',
        commentary:
          'پایداری یازده‌ماههٔ تبریز سبب شد نیروهای عین‌الدوله در آذربایجان زمین‌گیر شوند؛ در همین فرصت مشروطه‌خواهان گیلان و اصفهان بسیج شدند و در تیر ۱۲۸۸ تهران را گشودند و مشروطه را احیا کردند.',
        units: [
          { id: 't4-i1', label: 'تبریز (پشتوانهٔ مشروطه)', side: 'iran', kind: 'barricade', x: 255, y: 175 },
          { id: 't4-i2', label: 'خیزش رشت و بختیاری به سوی تهران', side: 'iran', kind: 'cavalry', x: 475, y: 225 },
        ],
        arrows: [
          { fromX: 295, fromY: 185, toX: 445, toY: 220, side: 'iran', label: 'گسترش جنبش به سراسر ایران' },
        ],
      },
    ],
    historicalEvidence: [
      'احمد کسروی (در «تاریخ مشروطهٔ ایران») و اسماعیل امیرخیزی (منشی و هم‌رزم نزدیک ستارخان در «قیام آذربایجان و ستارخان») گزارش‌های عینی و دست‌اول از محاصره و سنگرها ثبت کرده‌اند.',
      'تلگراف‌های رسمی انجمن ایالتی تبریز، روزنامه‌های محلی و گزارش‌های کنسولگری‌ها شدت قحطی زمستان ۱۲۸۷ و پایداری مردم شهر را تأیید می‌کنند.',
      'در اردیبهشت ۱۲۸۸ قشون روس به بهانهٔ باز کردن راه آذوقه و حفظ اتباع خارجی وارد تبریز شد که پایان محاصره را رقم زد، اما چالش تازه‌ای برای استقلال ایران ایجاد کرد.',
    ],
    tacticalAnalysis: [
      'مقاومت تبریز نمونهٔ کلاسیک «دفاع شهری نامتقارن» بود: بافت کوچه‌پس‌کوچه‌ها برتری عددی سوارهٔ عشایری محمدعلی‌شاه را خنثی کرد.',
      'از نظر راهبردی، مهم‌ترین دستاورد تبریز «خریدن زمان» بود تا انقلاب مشروطه از یک شکست موضعی به یک بسیج سراسری برای بازپس‌گیری قانون اساسی تبدیل شود.',
    ],
    sources: [
      'احمد کسروی، تاریخ مشروطهٔ ایران',
      'اسماعیل امیرخیزی، قیام آذربایجان و ستارخان',
      'Edward G. Browne, The Persian Revolution of 1905–1909',
    ],
  },
] as const
