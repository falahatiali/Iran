/** «دوراهی تاریخ»: a real choice a ruler or commander made, with the road not taken. Every line restates what the
 * linked page of the site already says (with its sources); nothing here adds a fact. To add one, write the choice
 * from a page that already has its sources, name that page in `read`, and keep «نمی‌دانیم» for the other road. */

export interface DilemmaOption {
  id: string
  label: string
  /** what the sources say about this road, before the answer is shown */
  known: string
  /** the road that was actually taken */
  taken?: true
}

export interface Dilemma {
  slug: string
  title: string
  when: string
  who: string
  setting: string[]
  options: [DilemmaOption, DilemmaOption]
  /** what came of the road that was taken */
  outcome: string[]
  /** where the sources disagree or only one voice speaks */
  caution: string
  /** the site's own reading, always shown under its own label */
  reading?: string
  /** the pages that hold the full account and its sources */
  read: { href: string; label: string }[]
}

export const DILEMMAS: readonly Dilemma[] = [
  {
    slug: 'crassus-53',
    title: 'کراسوس: راه کوهستان یا راه بیابان؟',
    when: 'بهار ۵۳ پ.م.',
    who: 'کراسوس، سردار رومی',
    setting: [
      'کراسوس به پارت لشکر می‌کشد. آرتاوازد، شاه ارمنستان، به او می‌گوید از راه کوهستان بیاید؛ کوه برای سوارهٔ پارتی جای خوبی نیست. راه دیگر از دل دشت باز است.',
      'تو جای کراسوسی. کدام راه را می‌روی؟',
    ],
    options: [
      { id: 'mountain', label: 'از راه کوهستان بروم، با ارمنستان', known: 'آرتاوازد همین را پیشنهاد کرد، و به گفتهٔ پلوتارک کوه برای سوارهٔ پارتی جای بدی بود. این راه رفته نشد؛ پس نمی‌دانیم اگر می‌رفت چه می‌شد.' },
      { id: 'desert', label: 'از دل دشت بروم، با راهنمای عرب', known: 'کراسوس پیشنهاد آرتاوازد را رد کرد و به راهنمایی مردی که پلوتارک او را آریامنس می‌نامد، از کنار فرات به دل دشت رفت. پلوتارک دشت را «دریایی از شن» می‌خواند: نه درختی، نه آبی، نه سبزه‌ای.', taken: true },
    ],
    outcome: [
      'کراسوس راه دشت را برگزید. در نبرد حران (کارهه) سپاه رومی شکست خورد، پسرش پوبلیوس در جنگ افتاد و خود کراسوس کشته شد. سرش را به دربار ارمنستان بردند.',
    ],
    caution: 'اینکه راهنما عمداً رومیان را به دام برد تنها ادعای پلوتارک است. شهبازی (ایرانیکا) خیانت او را ثابت‌نشده می‌داند.',
    read: [{ href: '/battle/carrhae', label: 'نبرد حران، با نمودار و منبع‌ها' }],
  },
  {
    slug: 'antony-36',
    title: 'آنتونیوس: منتظر ابزار محاصره بمانم یا بشتابم؟',
    when: 'تابستان ۳۶ پ.م.',
    who: 'مارکوس آنتونیوس، سردار رومی',
    setting: [
      'آنتونیوس، برخلاف کراسوس، از راه ارمنستان و کوهستان به ماد آتورپاتکان آمده است. پایتخت آنجا، فراسپا، دیوار دارد و ابزار محاصرهٔ او، از جمله یک دژکوب هشتادپایی، آهسته پشت سر می‌آید.',
      'تو جای آنتونیوسی. کدام کار را می‌کنی؟',
    ],
    options: [
      { id: 'wait', label: 'بمانم و ابزار را همراه ببرم', known: 'این راه رفته نشد و منبعی نمی‌گوید اگر می‌رفت چه می‌شد؛ پس نمی‌دانیم.' },
      { id: 'hurry', label: 'بشتابم و ابزار را پشت سر بگذارم', known: 'آنتونیوس شتابان به فراسپا رفت و ابزار را با استاتیانوس پشت سر گذاشت. بی ابزار ناچار تپه‌ای خاکی کنار دیوار ساخت که کاری کند بود.', taken: true },
    ],
    outcome: [
      'فرهاد چهارم سواران بسیاری را به سراغ ارابه‌ها فرستاد. استاتیانوس و ده هزار تن کشته شدند، ابزارها شکست و پولمون، شاه پونتوس، اسیر شد. آرتاوازد ارمنی با سپاهش بازگشت.',
      'آنتونیوس با آمدن زمستان محاصره را رها کرد و ۲۷ روز زیر یورش سواران پارتی تا رود ارس راه رفت. به گفتهٔ پلوتارک بیست هزار پیاده و چهار هزار سوار از دست داد که بیش از نیمی از آنان از بیماری مردند.',
    ],
    caution: 'پلوتارک از گزارش دلیوس، افسر خود آنتونیوس، می‌نویسد و گناه را بیشتر به گردن آرتاوازد می‌اندازد. جای فراسپا هم دقیق دانسته نیست.',
    reading: 'هزینهٔ جاه‌طلبی یک فرمانده را باز سربازان و روستاییان سر راه پرداختند.',
    read: [
      { href: '/king/phraates-iv#antony', label: 'فرهاد چهارم و لشکرکشی آنتونیوس' },
      { href: '/battle/carrhae', label: 'نبرد حران، که آنتونیوس نمی‌خواست تکرار کند' },
    ],
  },
]

export const dilemmaBySlug = (slug: string): Dilemma | undefined => DILEMMAS.find((d) => d.slug === slug)
