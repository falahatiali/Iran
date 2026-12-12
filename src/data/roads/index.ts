/* «راه‌ها»: سه راه بزرگ که از ایران گذشتند. مختصات شهرها (lon, lat) از جای شناختهٔ آن‌هاست؛ راهی که میان دو شهر کشیده
 * می‌شود فقط پیوند ساده‌شدهٔ ایستگاه‌هاست، نه مسیر دقیق جاده، و نقشه همین را زیر خود می‌نویسد. */
export interface Stop { name: string; lon: number; lat: number; note?: string }
export interface Road {
  slug: string
  name: string
  period: string
  /** `exact`: the stops lie on the road as the sources give it. `ends`: only the two ends are known places */
  kind: 'stops' | 'ends'
  stops: Stop[]
  text: string[]
  see: { href: string; label: string }[]
  refs: string[]
  color: string
}

export const ROADS: readonly Road[] = [
  {
    slug: 'royal-road', name: 'راه شاهی', period: 'هخامنشیان، سدهٔ ششم و پنجم پ.م.', kind: 'ends', color: '#d9b45a',
    stops: [{ name: 'ساردیس', lon: 28.04, lat: 38.49 }, { name: 'شوش', lon: 48.26, lat: 32.19 }],
    text: [
      'راه شاهی ساردیس در باختر آسیای کوچک را به شوش می‌پیوست. هرودوت می‌نویسد ۱۱۱ ایستگاه داشت و درازایش ۴۵۰ پرسنگ بود؛ پیمودنش، به گفتهٔ او، در روز ۱۵۰ استادیون، نود روز طول می‌کشید.',
      'در هر ایستگاه جای استراحت و نگهبان بود. پیک‌های شاه با اسب‌های تازه‌نفس راه را بسیار زودتر می‌پیمودند و هرودوت از سرعت آنان شگفت‌زده بود.',
      'لوح‌های بایگانی تخت‌جمشید هم از «جیرهٔ مسافران»، یعنی خوراکی که به رهگذران با سند شاه داده می‌شد، یاد می‌کنند.',
    ],
    see: [{ href: '/archives', label: 'بایگانی تخت‌جمشید' }, { href: '/heritage/persian-caravanserai', label: 'کاروانسراهای ایرانی' }, { href: '/dynasty/achaemenids', label: 'هخامنشیان' }],
    refs: ['هرودوت، تاریخ، ۵.۵۲–۵۳ و ۸.۹۸', 'Briant, From Cyrus to Alexander (2002)'],
  },
  {
    slug: 'khorasan-road', name: 'راه بزرگ خراسان', period: 'دورهٔ اسلامی، سده‌های میانه', kind: 'stops', color: '#2ec4b6',
    stops: [
      { name: 'بغداد', lon: 44.36, lat: 33.31 },
      { name: 'همدان', lon: 48.51, lat: 34.8 },
      { name: 'ری', lon: 51.43, lat: 35.59 },
      { name: 'نیشابور', lon: 58.8, lat: 36.21 },
      { name: 'مرو', lon: 62.19, lat: 37.66 },
    ],
    text: [
      'راه خراسان بغداد را از همدان و ری و نیشابور به مرو می‌رساند. جغرافی‌نویسان سده‌های میانه، از جمله ابن‌خردادبه در «المسالک و الممالک»، منزل‌ها و فاصله‌های آن را نوشته‌اند.',
      'همین راه ایران باختری را به خراسان و ماوراءالنهر می‌پیوست و بازرگان و سپاه و دانشمند از آن می‌گذشتند.',
    ],
    see: [{ href: '/heritage/persian-caravanserai', label: 'کاروانسراهای ایرانی' }, { href: '/dynasty/seljuks', label: 'سلجوقیان' }],
    refs: ['ابن‌خردادبه، المسالک و الممالک (حدود ۸۴۶ میلادی)', 'Le Strange, The Lands of the Eastern Caliphate (1905)'],
  },
  {
    slug: 'silk-road', name: 'راه ابریشم در ایران', period: 'از سدهٔ دوم پ.م.', kind: 'stops', color: '#e07a5f',
    stops: [
      { name: 'همدان', lon: 48.51, lat: 34.8 },
      { name: 'ری', lon: 51.43, lat: 35.59 },
      { name: 'نیشابور', lon: 58.8, lat: 36.21 },
      { name: 'مرو', lon: 62.19, lat: 37.66 },
      { name: 'بخارا', lon: 64.42, lat: 39.77 },
      { name: 'سمرقند', lon: 66.96, lat: 39.65 },
    ],
    text: [
      '«راه ابریشم» نامی است که فردیناند فون ریشتهوفن در ۱۸۷۷ بر شبکه‌ای از راه‌های بازرگانی میان چین و مدیترانه گذاشت. در ایران این شبکه از همدان و ری و نیشابور و مرو به بخارا و سمرقند می‌رفت.',
      'اشکانیان و ساسانیان بر بخش بزرگی از آن فرمان می‌راندند و بازرگانان سغدی از دیرباز در آن کار می‌کردند. بازار تبریز و کاروانسراهای ایران از همین شبکه یادگارند.',
    ],
    see: [{ href: '/heritage/tabriz-bazaar', label: 'بازار تبریز' }, { href: '/heritage/persian-caravanserai', label: 'کاروانسراهای ایرانی' }, { href: '/dynasty/parthians', label: 'اشکانیان' }],
    refs: ['Frye, The Heritage of Persia (1962)', 'Hansen, The Silk Road: A New History (2012)'],
  },
]
