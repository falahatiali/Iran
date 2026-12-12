/* What the home page shows so a reader meets the rest of the site: «روزهای سرنوشت» (the turning points that have a
 * page of their own: two are always there, three more change every day) and «امروز این را کشف کن» (one door of the
 * site a day). Every line here repeats what the linked page already says and sources; a test checks that each link
 * opens a real page. The page is the same HTML for everyone, so the day's choice is made in the browser: an inline
 * script marks <html> before the first paint and CSS shows the chosen cards. */

export interface Moment {
  id: string
  href: string
  /** the date, with the certainty the page itself gives it */
  when: string
  title: string
  line: string
  /** a photo under public/media/home/moments/<img>.avif|webp, credited in ATTRIBUTION.txt */
  img?: string
  alt?: string
  credit?: string
  /** the figure drawn large on a card that has no photo */
  mark?: string
  tone?: 'memorial'
}

/** always on the page */
export const PINNED_MOMENTS: readonly Moment[] = [
  { id: 'dey-1404', href: '/event/dey-1404', when: '۱۸ و ۱۹ دی ۱۴۰۴', title: 'جاویدنامان دی', tone: 'memorial',
    line: 'یادنامهٔ جوانانی که برای آزادی به خیابان آمدند و جان دادند؛ با نام ۴٬۲۱۹ جان‌باخته.' },
  { id: 'mashruteh', href: '/event/mashruteh', when: '۱۲۸۴ تا ۱۲۹۰ خورشیدی', title: 'انقلاب مشروطه',
    line: 'از فرمان مشروطه و مجلس اول تا به توپ بستن مجلس و فتح تهران.',
    img: 'mashruteh', alt: 'سنگر توپ مشروطه‌خواهان در حیاط ارگ تبریز، ۱۹۰۹', credit: 'عکاس ناشناس، مالکیت عمومی' },
]

/** three of these a day, in turn; the order mixes the ages so a day's three are far apart */
export const ROTATING_MOMENTS: readonly Moment[] = [
  { id: 'mongol', href: '/king/jalal-al-din#mongol-invasion', when: '۱۲۱۹ تا ۱۲۲۳ م.', title: 'یورش مغول به ایران',
    line: 'در کمتر از پنج سال، از بخارا و سمرقند تا مرو و نیشابور و هرات گرفته و بیشترشان ویران شدند.',
    img: 'mongol', alt: 'بیرون راندن مردم بلخ به فرمان چنگیز، نگاره‌ای از جامع‌التواریخ', credit: 'نگارگر سدهٔ چهاردهم، مالکیت عمومی' },
  { id: 'carrhae', href: '/battle/carrhae', when: '۵۳ پ.م.', title: 'نبرد حران', mark: '۵۳',
    line: 'ده هزار سوار پارتی به فرماندهی سورنا سپاهی چهار برابر خود را از میان برداشتند.' },
  { id: 'mordad28', href: '/event/28-mordad', when: '۲۸ مرداد ۱۳۳۲', title: '۲۸ مرداد: پنج روز، چند روایت',
    line: 'ساعت‌به‌ساعت، با اسناد و دوازده روایت رایج در برابر شواهد.',
    img: 'mordad28', alt: 'تانک‌ها در میدان فردوسی، ۲۸ مرداد ۱۳۳۲', credit: 'Stephen Langlie، مالکیت عمومی' },
  { id: 'alexander', href: '/king/darius-iii', when: '۳۳۳ تا ۳۳۰ پ.م.', title: 'یورش اسکندر و داریوش سوم',
    line: 'سه نبرد ایسوس، گوگمل و دروازه‌های پارس، گام‌به‌گام و با نقشه.',
    img: 'alexander', alt: 'تالار صدستون در تخت‌جمشید', credit: 'Carole Raddato، CC BY-SA 2.0' },
  { id: 'chaldiran', href: '/king/ismail-i#battle-chaldiran', when: '۲۳ اوت ۱۵۱۴ م.', title: 'نبرد چالدران', mark: '۱۵۱۴',
    line: 'در دشت چالدران، توپ و تفنگ عثمانی سواران قزلباش را شکست داد.' },
  { id: 'edessa', href: '/king/shapur-i#battle-edessa', when: '۲۶۰ م.', title: 'اسارت والرین، امپراتور روم', mark: '۲۶۰',
    line: 'شاپور یکم در کتیبه‌اش می‌گوید والرین را در نبردی بزرگ نزدیک ادسا اسیر کرد.' },
  { id: 'jashn2500', href: '/event/jashn-2500', when: 'مهر ۱۳۵۰', title: 'جشن‌های ۲۵۰۰ ساله',
    line: 'سخن شاه بر آرامگاه کوروش، شهر چادری تخت‌جمشید، رژه و گشایش شهیاد.',
    img: 'jashn2500', alt: 'یکی از چادرهای شهر چادری تخت‌جمشید، ۱۹۷۱', credit: 'عکاس ناشناس، مالکیت عمومی' },
  { id: 'qadisiyyah', href: '/king/yazdegerd-iii#battle-qadisiyyah', when: 'حدود ۶۳۶ تا ۶۴۲ م.', title: 'قادسیه و نهاوند', mark: '۶۳۶',
    line: 'دو نبردی که پس از آن فلات ایران گشوده شد. تاریخ هر دو محل بحث است.' },
  { id: 'babylon', href: '/king/cyrus-ii', when: 'اکتبر ۵۳۹ پ.م.', title: 'گشوده شدن بابل', mark: '۵۳۹',
    line: 'سپاه کوروش بی‌نبرد به بابل درآمد و کوروش هفده روز بعد وارد شهر شد.' },
  { id: 'manzikert', href: '/king/alp-arslan#battle-manzikert', when: '۲۶ اوت ۱۰۷۱ م.', title: 'نبرد ملازگرد', mark: '۱۰۷۱',
    line: 'آلپ‌ارسلان نزدیک ملازگرد سپاه رومانوس دیوجانس را شکست داد و امپراتور اسیر شد.' },
  { id: 'karnal', href: '/king/nader', when: 'فوریهٔ ۱۷۳۹ م.', title: 'نادر در کرنال و دهلی', mark: '۱۷۳۹',
    line: 'نادر سپاه گورکانی را در کرنال شکست داد و تخت طاووس و کوه نور را از دهلی برد.' },
]

export const ROTATING_SHOWN = 3

export interface Door { href: string; title: string; line: string; go: string }

/** one a day; «یکی دیگر» walks through the rest. When the dynasty medals are built, their door is added here. */
export const DOORS: readonly Door[] = [
  { href: '/birthday', title: 'تولد تو در تاریخ', line: 'روز تولدت را بگو تا ببینی در همان روز در تاریخ ایران چه گذشته است.', go: 'روز تولدم را ببین' },
  { href: '/chistan', title: 'چیستان تاریخ', line: 'هر روز یک معما: «من کیستم؟» با چند نشانه، یک چهرهٔ تاریخ را پیدا کن.', go: 'چیستان امروز' },
  { href: '/name', title: 'نام تو در تاریخ', line: 'معنا، ریشه و صورت کهن نامت را با منبع بخوان.', go: 'نامم را پیدا کن' },
  { href: '/city', title: 'زادگاه من', line: 'شهرت را لایه‌به‌لایه بکاو، از کهن‌ترین روزها تا امروز.', go: 'شهرم را ببین' },
  { href: '/today', title: 'امروز در تاریخ ایران', line: 'رویدادهای همین روز سال، هر کدام با منبع.', go: 'برگ امروز' },
  { href: '/passport', title: 'گذرنامهٔ تاریخ', line: 'هر دودمانی که می‌خوانی یک مُهر در گذرنامه‌ات می‌نشیند.', go: 'گذرنامه‌ام را ببین' },
  { href: '/festivals', title: 'جشن‌های ایرانی', line: 'از نوروز و سده تا مهرگان و یلدا، با ریشه و آیین هر جشن.', go: 'جشن‌ها را ببین' },
  { href: '/cylinder', title: 'استوانهٔ کوروش', line: 'متن استوانه را سطر به سطر بخوان و سند را از تفسیر جدا ببین.', go: 'استوانه را بخوان' },
  { href: '/provinces', title: 'ایران من', line: 'تاریخ ایران از دریچهٔ ۳۱ استان.', go: 'استانم را ببین' },
  { href: '/quiz', title: 'آزمونک روز', line: 'هر روز یک پرسش کوتاه از تاریخ ایران.', go: 'پرسش امروز' },
]

/** the reader's local day as a whole number: it grows by one at the reader's own midnight */
export const dayIndex = (now: Date = new Date()): number => Math.floor((now.getTime() - now.getTimezoneOffset() * 60_000) / 86_400_000)

const mod = (n: number, m: number) => ((n % m) + m) % m

/** the day's three among `total` rotating cards: a window that moves by three, so every card comes round */
export function momentPicks(day: number, total = ROTATING_MOMENTS.length, shown = ROTATING_SHOWN): number[] {
  if (total <= shown) return Array.from({ length: total }, (_, i) => i)
  return Array.from({ length: shown }, (_, k) => mod(day * shown + k, total))
}

/** the day's door */
export const doorPick = (day: number, total = DOORS.length): number => mod(day, total)

export const MOMENTS_ATTR = 'data-mo'
export const DOOR_ATTR = 'data-dv'

/** mark <html> with the day's choice (also called after hydration, for a reader who arrives by an in-site link) */
export function markDay(root: HTMLElement, now: Date = new Date()): void {
  const d = dayIndex(now)
  root.setAttribute(MOMENTS_ATTR, momentPicks(d).join(' '))
  if (!root.hasAttribute(DOOR_ATTR)) root.setAttribute(DOOR_ATTR, String(doorPick(d)))
}

/** the same rule as markDay, as a string for an inline <script> run before the first paint; a test runs both */
export const DISCOVERY_BOOT_SCRIPT = `(function(){try{var n=new Date(),d=Math.floor((n.getTime()-n.getTimezoneOffset()*6e4)/864e5),t=${ROTATING_MOMENTS.length},s=${ROTATING_SHOWN},m=[],k,r=document.documentElement;for(k=0;k<s;k++)m.push(((d*s+k)%t+t)%t);r.setAttribute('${MOMENTS_ATTR}',m.join(' '));r.setAttribute('${DOOR_ATTR}',String((d%${DOORS.length}+${DOORS.length})%${DOORS.length}))}catch(e){}})()`

/** CSS that shows only the chosen cards; without the mark (no script) the first ones stay */
export function discoveryCss(): string {
  const rot = ROTATING_MOMENTS.map((_, i) => `[${MOMENTS_ATTR}~="${i}"] [data-rot="${i}"]`).join(',')
  const door = DOORS.map((_, i) => `[${DOOR_ATTR}="${i}"] [data-door="${i}"]`).join(',')
  return `[${MOMENTS_ATTR}] [data-rot],html:not([${MOMENTS_ATTR}]) [data-rot]:nth-child(n+${PINNED_MOMENTS.length + ROTATING_SHOWN + 1}){display:none}${rot}{display:flex}`
    + `[${DOOR_ATTR}] [data-door],html:not([${DOOR_ATTR}]) [data-door]:nth-child(n+2){display:none}${door}{display:grid}`
}
