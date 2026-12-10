/* The thirty day names of the ancient Iranian (Zoroastrian) calendar, in order, each with what it names. Every month
 * had thirty days and every day a name; the names are those of the Siroza and Yasna 16 (Iranica, «Calendars»), and the
 * glosses follow Mary Boyce's account of the day dedications (A History of Zoroastrianism II, 1982, pp. 243–250, as
 * summarised in the Wikipedia articles cited below). Nothing here is the site's own reading. */

export interface AncientDaySource { id: string; author: string; title: string; url: string; note: string }

export const ANCIENT_DAY_SOURCES: readonly AncientDaySource[] = [
  {
    id: 'iranica-calendars',
    author: 'Antonio Panaino',
    title: 'Calendars i. Pre-Islamic calendars, Encyclopaedia Iranica IV/6–7',
    url: 'https://www.iranicaonline.org/articles/calendars-i/',
    note: 'گاه‌شمار زرتشتی دوازده ماه سی‌روزه داشت و منابع اوستایی نام هر سی روز را آورده‌اند.',
  },
  {
    id: 'wikipedia-zoroastrian-calendar',
    author: 'Wikipedia (after M. Boyce, A History of Zoroastrianism II, 1982, pp. 243–250)',
    title: 'Zoroastrian calendar: Day names',
    url: 'https://en.wikipedia.org/wiki/Zoroastrian_calendar#Day_names',
    note: 'نام و معنای هر روز، و این‌که هر جا نام روز و نام ماه یکی شود، آن روز جشن است (در ماه دی، روزهای ۱، ۸، ۱۵ و ۲۳).',
  },
  {
    id: 'wikipedia-amesha-spenta',
    author: 'Wikipedia',
    title: 'Amesha Spenta: approximate meanings',
    url: 'https://en.wikipedia.org/wiki/Amesha_Spenta',
    note: 'معنای نام شش امشاسپند (روزهای ۲ تا ۷).',
  },
]

export interface AncientDayName {
  /** 1..30 */
  n: number
  /** the Persian name as the site writes it */
  name: string
  /** the Avestan divinity or concept, transliterated */
  avestan: string
  /** a short gloss, from the sources above */
  meaning: string
  /** the month (1..12) whose name is the same divinity: that day of that month is its name-day feast */
  month?: number
}

export const ANCIENT_DAYS: readonly AncientDayName[] = [
  { n: 1, name: 'هرمزد', avestan: 'Ahura Mazdā', meaning: 'اهوره‌مزدا، آفریدگار', month: 10 },
  { n: 2, name: 'بهمن', avestan: 'Vohu Manah', meaning: 'منش نیک', month: 11 },
  { n: 3, name: 'اردیبهشت', avestan: 'Aša Vahišta', meaning: 'بهترین راستی', month: 2 },
  { n: 4, name: 'شهریور', avestan: 'Xšaθra Vairya', meaning: 'شهریاری آرمانی', month: 6 },
  { n: 5, name: 'سپندارمذ', avestan: 'Spənta Ārmaiti', meaning: 'سرسپردگی پاک', month: 12 },
  { n: 6, name: 'خرداد', avestan: 'Haurvatāt', meaning: 'رسایی و تندرستی', month: 3 },
  { n: 7, name: 'امرداد', avestan: 'Amərətāt', meaning: 'بی‌مرگی', month: 5 },
  { n: 8, name: 'دی‌به‌آذر', avestan: 'Dadvah', meaning: 'آفریدگارِ آذر', month: 10 },
  { n: 9, name: 'آذر', avestan: 'Ātar', meaning: 'آتش', month: 9 },
  { n: 10, name: 'آبان', avestan: 'Āpō', meaning: 'آب‌ها', month: 8 },
  { n: 11, name: 'خور', avestan: 'Hvar', meaning: 'خورشید' },
  { n: 12, name: 'ماه', avestan: 'Māh', meaning: 'ماه آسمان' },
  { n: 13, name: 'تیر', avestan: 'Tištrya', meaning: 'تیشتر، ستارهٔ شباهنگ (شعرای یمانی)', month: 4 },
  { n: 14, name: 'گوش', avestan: 'Gəuš Urvan', meaning: 'روان گاو، نمایندهٔ همهٔ جانوران' },
  { n: 15, name: 'دی‌به‌مهر', avestan: 'Dadvah', meaning: 'آفریدگارِ مهر', month: 10 },
  { n: 16, name: 'مهر', avestan: 'Miθra', meaning: 'ایزد پیمان', month: 7 },
  { n: 17, name: 'سروش', avestan: 'Sraoša', meaning: 'از داوران روان، هم‌راه مهر' },
  { n: 18, name: 'رشن', avestan: 'Rašnu', meaning: 'از داوران روان، هم‌راه مهر' },
  { n: 19, name: 'فروردین', avestan: 'Fravašayō', meaning: 'فروهرها', month: 1 },
  { n: 20, name: 'ورهرام', avestan: 'Vərəθraγna', meaning: 'پیروزی' },
  { n: 21, name: 'رام', avestan: 'Rāman', meaning: 'دم زندگی' },
  { n: 22, name: 'باد', avestan: 'Vāta', meaning: 'باد و فضا' },
  { n: 23, name: 'دی‌به‌دین', avestan: 'Dadvah', meaning: 'آفریدگارِ دین', month: 10 },
  { n: 24, name: 'دین', avestan: 'Daēnā', meaning: 'دین' },
  { n: 25, name: 'ارد', avestan: 'Aši', meaning: 'پاداش' },
  { n: 26, name: 'اشتاد', avestan: 'Arštāt', meaning: 'دادگری' },
  { n: 27, name: 'آسمان', avestan: 'Asmān', meaning: 'آسمان' },
  { n: 28, name: 'زامیاد', avestan: 'Zam', meaning: 'زمین' },
  { n: 29, name: 'مانتره‌سپند', avestan: 'Manθra Spənta', meaning: 'گفتار مقدس' },
  { n: 30, name: 'انارام', avestan: 'Anaγra Raočå', meaning: 'روشنایی بی‌پایان' },
]
