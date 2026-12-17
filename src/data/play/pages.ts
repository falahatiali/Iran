/* Light list of the play pages (games, tools and guides): what the search dialog and the explore page need. */
export interface PlayPage { key: string; path: string; label: string; sub: string; keywords: string }

export const PLAY_PAGES: readonly PlayPage[] = [
  { key: 'games', path: '/games', label: 'بازی‌های باستان', sub: 'همهٔ بازی‌ها یک‌جا: تخته‌نرد آنلاین، گنج‌نامه، چیستان، آزمونک، ردیف‌کن و نقشه‌بازی',
    keywords: 'بازی بازی ها بازی های باستان تخته نرد گنج نامه چیستان آزمونک games ancient games hub' },
  { key: 'nard', path: '/games/nard', label: 'تخته‌نرد', sub: 'بازیِ بزرگمهر آنلاین: با دوست از راه لینک، با حریف تصادفی یا با رایانه؛ با داستانش و جدول امتیاز',
    keywords: 'تخته نرد نرد بازی آنلاین دو نفره بزرگمهر نیواردشیر تاس backgammon nard dice game online multiplayer' },
  { key: 'ganjnameh', path: '/ganjnameh', label: 'گنج‌نامه', sub: 'بازی معما: از درِ خانه تا دل کوه، هفت خان و معماهایی که برای هر مسافر جدا ساخته می‌شود',
    keywords: 'گنج نامه گنجنامه بازی معما نقشه گنج هفت خان الوند چیستان منطق رمز treasure map puzzle game ganjnameh riddle' },
  { key: 'records', path: '/records', label: 'رکوردها', sub: 'درازترین پادشاهی‌ها، بلندعمرترین دودمان‌ها و پرحادثه‌ترین سده‌ها، از داده‌های خود سایت',
    keywords: 'رکوردها رکورد درازترین پادشاهی کوتاه ترین بلندعمرترین دودمان آمار records longest reign dynasty statistics' },
  { key: 'order', path: '/order', label: 'ردیف‌کن', sub: 'پنج رویداد را به ترتیب زمان بچین؛ هر روز یک بازی تازه',
    keywords: 'ردیف کن بازی ترتیب رویدادها زمان بچین game order timeline puzzle' },
  { key: 'whoami', path: '/whoami', label: 'تو کدام چهرهٔ تاریخی؟', sub: 'دوازده پرسش و چهره‌ای از تاریخ ایران که به تو نزدیک‌تر است',
    keywords: 'تو کدام چهره تاریخی کدام فرمانروا کدام شاعر کدام دانشمند آزمون شخصیت تست شخصیت پادشاه سلیقه whoami quiz personality test' },
  { key: 'surprise', path: '/surprise', label: 'شگفتی', sub: 'یک دکمه که تو را به چیزی تصادفی و جالب در سایت می‌برد',
    keywords: 'شگفتی تصادفی یک چیز تازه کشف surprise random discover' },
  { key: 'mapgame', path: '/mapgame', label: 'نقشه‌بازی', sub: 'استان‌ها را روی نقشهٔ ایران پیدا کن',
    keywords: 'نقشه بازی استان ها جغرافیا بازی map game provinces geography' },
  { key: 'course', path: '/course', label: 'هفت روز با ایران', sub: 'دورهٔ هفت‌روزه برای تازه‌وارد: هر روز یک راه کوتاه در سایت',
    keywords: 'هفت روز با ایران دوره آموزش مبتدی شروع راهنما course beginner guide seven days' },
  { key: 'classroom', path: '/classroom', label: 'برای معلم‌ها', sub: 'جدول دودمان‌ها و برگهٔ پرسش چاپی برای کلاس، با پاسخنامه',
    keywords: 'معلم کلاس چاپ برگه جدول دودمان پرسش آموزش teacher classroom printable worksheet quiz' },
  { key: 'cuneiform', path: '/cuneiform', label: 'نامت به میخی', sub: 'نام خودت را به خط میخی پارسی باستان بنویس و تصویرش را بگیر',
    keywords: 'نامت به میخی خط میخی پارسی باستان نام من بیستون داریوش cuneiform Old Persian script name' },
]
