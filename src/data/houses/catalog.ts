/** The light list of the houses: what the landing grid, the map and the links between pages read.
 * Full pages live in ./content/<slug>.ts and are loaded on demand (see ./repository.ts).
 * Order: the two houses seen in Arsacid-age sources first, then by the weight of the record. */
import type { HouseSummary } from './types'

export const CATALOG: readonly HouseSummary[] = [
  {
    slug: 'suren', name: 'سورن', alias: 'سورن‌پهلو، سورنا', latin: 'Sūrēn', seat: 'سکستان (سیستان)', coord: [61.2, 30.9], seatNote: 'reported',
    spanLabel: 'سدهٔ یکم پ.م. تا سدهٔ ششم م.', evidence: 'strong', accent: '#e0a458', emblem: 'diadem',
    tagline: 'خاندانی که دیهیم بر سر شاه اشکانی می‌گذاشت و سردارش سپاه کراسوس را در حران شکست.',
  },
  {
    slug: 'karen', name: 'کارن', alias: 'قارن، کارن‌پهلو', latin: 'Kārin', seat: 'نهاوند، سپس خراسان و طبرستان', coord: [48.38, 34.19], seatNote: 'reported',
    spanLabel: 'روزگار اشکانی تا سدهٔ نهم م.', evidence: 'strong', accent: '#c96f4a', emblem: 'anvil',
    tagline: 'خاندانی که در روزگار قباد گنج و خراج ایران را در دست داشت و تا مازیار در کوه‌های طبرستان ماند.',
  },
  {
    slug: 'mihran', name: 'مهران', alias: 'میهران', latin: 'Mihrān', seat: 'ری', coord: [51.44, 35.59], seatNote: 'attested',
    spanLabel: 'سدهٔ سوم تا هفتم م.', evidence: 'strong', accent: '#f2d68b', emblem: 'sun',
    tagline: 'مرزبانان موروثی ری؛ خاندان بهرام چوبین، سرداری که یک سال بر تخت ساسانیان نشست.',
  },
  {
    slug: 'ispahbudhan', name: 'اسپهبدان', alias: 'سپهبدان، اسپاهبد', latin: 'Spāhbadān', seat: 'خراسان، سپس آذربادگان', coord: [55.0, 36.5], seatNote: 'reported',
    spanLabel: 'سدهٔ ششم و هفتم م.', evidence: 'fair', accent: '#2ec4b6', emblem: 'standard',
    tagline: '«خویش و شریک ساسانیان»: دایی‌های خسرو پرویز که شاه برداشتند و شاه نشاندند.',
  },
  {
    slug: 'varaz', name: 'وراز', alias: 'واراز، گراز', latin: 'Warāz', seat: 'دانسته نیست', coord: [58.8, 36.2], seatNote: 'unknown',
    spanLabel: 'سدهٔ سوم م.', evidence: 'thin', accent: '#9b8cff', emblem: 'boar',
    tagline: 'نامی در کتیبه‌های نخستین شاهان ساسانی، کنار سورن و کارن؛ و دیگر تقریباً هیچ.',
  },
  {
    slug: 'spandiyadh', name: 'اسپندیاد', alias: 'اسفندیار، اسپندیاذ', latin: 'Spandiyādh', seat: 'ری', coord: [51.9, 35.2], seatNote: 'reported',
    spanLabel: 'روزگار ساسانی (در روایت)', evidence: 'thin', accent: '#7fb069', emblem: 'bow',
    tagline: 'خاندانی که نامش به اسفندیار رویین‌تن می‌رسد، ولی هیچ عضوش را به نام نمی‌شناسیم.',
  },
  {
    slug: 'zik', name: 'زیک', alias: 'زیگ، زیخ', latin: 'Zīk', seat: 'آذربادگان (به گفتهٔ منبع‌های دوم)', coord: [46.6, 37.4], seatNote: 'reported',
    spanLabel: 'روزگار ساسانی', evidence: 'thin', accent: '#5fa8d3', emblem: 'fire',
    tagline: 'در فهرست هفت خاندان هست، ولی از خودش کمتر از همه می‌دانیم.',
  },
]
