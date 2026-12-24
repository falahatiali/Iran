import type { StoryVisual } from '../storyVisuals'

export const zalVisual: StoryVisual = {
  slug: 'zal',
  headingId: 'zal-visual-h',
  title: 'زال و رودابه، گام به گام با تصویر',
  subtitle:
    'از زادن زال سپیدموی و پرورش سیمرغ تا دیدار رودابه و جشن پیوند در کابل، با بیت‌های خود فردوسی. نقل از گنجور، چاپ مسکو.',
  mapLabel: 'نقشهٔ داستان زال و رودابه',
  panels: [
    {
      id: 'zl-birth',
      label: 'زادن زال',
      title: 'کودکی با موی سپید',
      summary:
        'سام سال‌ها فرزند نداشت. چون پسرش زاده شد، چهره‌اش چون خورشید بود اما همهٔ مویش سپید. سام از شرم، کودک را از ایران دور کرد و بر کوه گذاشت.',
      setting: 'باغ کاخ سام در زابلستان',
      characters: ['سام', 'مادر زال', 'زال نوزاد'],
      images: [
        {
          id: '01',
          caption: 'سام و نوزاد سپیدموی',
          alt: 'سام، پهلوان تاج‌دار با ردای بنفش، نوزاد سپیدموی را در آغوش دارد و مادر کودک و زنان شبستان اندوهگین کنار او ایستاده‌اند.',
        },
      ],
      verses: [
        {
          section: 2,
          n: 8,
          url: 'https://ganjoor.net/ferdousi/shahname/manoochehr/sh2',
          lines: ['به چهره چنان بود تابنده شید', 'ولیکن همه موی بودش سپید'],
        },
        {
          section: 2,
          n: 18,
          url: 'https://ganjoor.net/ferdousi/shahname/manoochehr/sh2',
          lines: ['چو فرزند را دید مویش سپید', 'ببود از جهان سر به سر ناامید'],
        },
      ],
      moreVerses: [
        {
          section: 2,
          n: 16,
          url: 'https://ganjoor.net/ferdousi/shahname/manoochehr/sh2',
          lines: ['از آهو همان کش سپید است موی', 'چنین بود بخش تو ای نامجوی'],
        },
        {
          section: 2,
          n: 27,
          url: 'https://ganjoor.net/ferdousi/shahname/manoochehr/sh2',
          lines: ['بفرمود پس تاش برداشتند', 'از آن بوم و بر دور بگذاشتند'],
        },
      ],
    },
    {
      id: 'zl-simurgh',
      label: 'سیمرغ',
      title: 'سیمرغ کودک را برمی‌دارد',
      summary:
        'کودک بی‌گناه بر سنگ گرم کوه ماند. سیمرغ که برای بچه‌های گرسنه‌اش شکار می‌جست او را دید، دلش سوخت و کودک را به آشیانهٔ البرز برد.',
      setting: 'کوه البرز، آشیانهٔ سیمرغ',
      characters: ['زال نوزاد', 'سیمرغ'],
      images: [
        {
          id: '02',
          caption: 'سیمرغ بر بالین کودک',
          alt: 'سیمرغ رنگین با بال‌های گشوده بر صخره خم شده و کودک سپیدموی را از سنگ گرم برمی‌دارد.',
        },
      ],
      verses: [
        {
          section: 2,
          n: 40,
          url: 'https://ganjoor.net/ferdousi/shahname/manoochehr/sh2',
          lines: ['فرود آمد از ابر سیمرغ و چنگ', 'بزد برگرفتش از آن گرم سنگ'],
        },
        {
          section: 2,
          n: 41,
          url: 'https://ganjoor.net/ferdousi/shahname/manoochehr/sh2',
          lines: ['ببردش دمان تا به البرز کوه', 'که بودش بدانجا کنام و گروه'],
        },
      ],
      moreVerses: [
        {
          section: 2,
          n: 36,
          url: 'https://ganjoor.net/ferdousi/shahname/manoochehr/sh2',
          lines: ['یکی شیرخواره خروشنده دید', 'زمین را چو دریای جوشنده دید'],
        },
        {
          section: 2,
          n: 45,
          url: 'https://ganjoor.net/ferdousi/shahname/manoochehr/sh2',
          lines: ['شگفتی بر او بر فگندند مهر', 'بماندند خیره بدان خوب چهر'],
        },
      ],
    },
    {
      id: 'zl-nest',
      label: 'بازگشت سام',
      title: 'زال در آشیانهٔ سیمرغ',
      summary:
        'زال در کوه بزرگ شد و آوازه‌اش به سام رسید. سام در خواب دید که پسرش زنده است و به کوهسار آمد. سیمرغ به زال گفت پدرش به جستجوی او آمده است.',
      setting: 'آشیانهٔ سیمرغ بر ستیغ کوه',
      characters: ['زال', 'سیمرغ', 'سام'],
      images: [
        {
          id: '03',
          caption: 'زال جوان در آشیانه',
          alt: 'زال سپیدموی با ردای بنفش در آشیانهٔ بزرگ کنار سیمرغ ایستاده و سام با سپاهیان از پایین کوه به او می‌نگرد.',
        },
      ],
      verses: [
        {
          section: 2,
          n: 49,
          url: 'https://ganjoor.net/ferdousi/shahname/manoochehr/sh2',
          lines: ['یکی مرد شد چون یکی زاد سرو', 'برش کوه سیمین میانش چو غرو'],
        },
        {
          section: 2,
          n: 86,
          url: 'https://ganjoor.net/ferdousi/shahname/manoochehr/sh2',
          lines: ['چنین گفت سیمرغ با پور سام', 'که ای دیده رنج نشیم و کنام'],
        },
      ],
      moreVerses: [
        {
          section: 2,
          n: 51,
          url: 'https://ganjoor.net/ferdousi/shahname/manoochehr/sh2',
          lines: ['به سام نریمان رسید آگهی', 'از آن نیک پی پور با فرّهی'],
        },
        {
          section: 2,
          n: 88,
          url: 'https://ganjoor.net/ferdousi/shahname/manoochehr/sh2',
          lines: ['بدین کوه فرزند جوی آمدست', 'تو را نزد او آب روی آمدست'],
        },
      ],
    },
    {
      id: 'zl-return',
      label: 'دیدار پدر و پسر',
      title: 'سیمرغ زال را به سام می‌سپارد',
      summary:
        'سیمرغ زال را برداشت و نزد پدر آورد. سام فرزند را دید و بر او آفرین خواند و پیمان کرد که دیگر دل بر او سخت نگیرد. سیمرغ پری به زال داد تا هنگام سختی بر آتش نهد.',
      setting: 'پای آشیانهٔ سیمرغ در البرز',
      characters: ['زال', 'سیمرغ', 'سام'],
      images: [
        {
          id: '04',
          caption: 'سپردن زال به سام',
          alt: 'سیمرغ زال نوجوان سپیدموی را بر پشت خود آورده و سام زانو زده دست به سوی پسر دراز کرده است.',
        },
      ],
      verses: [
        {
          section: 2,
          n: 101,
          url: 'https://ganjoor.net/ferdousi/shahname/manoochehr/sh2',
          lines: ['ز پروازش آورد نزد پدر', 'رسیده به زیر برش موی سر'],
        },
        {
          section: 2,
          n: 107,
          url: 'https://ganjoor.net/ferdousi/shahname/manoochehr/sh2',
          lines: ['دل سام شد چون بهشت برین', 'بر آن پاک فرزند کرد آفرین'],
        },
      ],
      moreVerses: [
        {
          section: 2,
          n: 96,
          url: 'https://ganjoor.net/ferdousi/shahname/manoochehr/sh2',
          lines: ['بر آتش برافگن یکی پرّ من', 'ببینی هم اندر زمان فرّ من'],
        },
        {
          section: 2,
          n: 110,
          url: 'https://ganjoor.net/ferdousi/shahname/manoochehr/sh2',
          lines: ['پذیرفته‌ام از خدای بزرگ', 'که دل بر تو هرگز ندارم سترگ'],
        },
      ],
    },
    {
      id: 'zl-rudabeh',
      label: 'کمند گیسو',
      title: 'رودابه گیسو را کمند می‌کند',
      summary:
        'زال در سفر کابل دل به رودابه، دختر مهراب، بست. شب دیدار، رودابه گیسوی خود را از بام فرو هشت تا زال بالا آید. زال آن را روا ندید و کمند خود را بر کنگره انداخت.',
      setting: 'بام کاخ رودابه در کابل، شب مهتابی',
      characters: ['زال', 'رودابه'],
      images: [
        {
          id: '05',
          caption: 'گیسوی رودابه از بام',
          alt: 'رودابه تاج‌دار بر بام کاخ ایستاده و گیسوی بافتهٔ بلند را به سوی زال سپیدموی فرو هشته است.',
        },
      ],
      verses: [
        {
          section: 9,
          n: 17,
          url: 'https://ganjoor.net/ferdousi/shahname/manoochehr/sh9',
          lines: ['کمندی گشاد او ز سرو بلند', 'کس از مشک زان سان نپیچد کمند'],
        },
        {
          section: 9,
          n: 24,
          url: 'https://ganjoor.net/ferdousi/shahname/manoochehr/sh9',
          lines: ['کمند از رهی بستد و داد خم', 'بیفگند خوار و نزد ایچ دم'],
        },
      ],
      moreVerses: [
        {
          section: 9,
          n: 20,
          url: 'https://ganjoor.net/ferdousi/shahname/manoochehr/sh9',
          lines: ['بگیر این سیه گیسو از یک سوم', 'ز بهر تو باید همی گیسوم'],
        },
        {
          section: 9,
          n: 25,
          url: 'https://ganjoor.net/ferdousi/shahname/manoochehr/sh9',
          lines: ['به حلقه درآمد سر کنگره', 'برآمد ز بن تا به سر یکسره'],
        },
      ],
    },
    {
      id: 'zl-trial',
      label: 'آزمون موبدان',
      title: 'زال در آزمون خرد',
      summary:
        'منوچهر موبدان را نشاند تا خرد زال را با پرسش‌های پوشیده بیازمایند. زال پاسخ‌ها را آشکار کرد و دل شاه از او شاد شد.',
      setting: 'بارگاه منوچهر',
      characters: ['زال', 'منوچهر', 'موبدان'],
      images: [
        {
          id: '06',
          caption: 'زال پیش موبدان',
          alt: 'زال سپیدموی در میان بارگاه ایستاده و موبدان سپیدجامه با او سخن می‌گویند؛ منوچهر بر تخت زرین نشسته است.',
        },
      ],
      verses: [
        {
          section: 20,
          n: 4,
          url: 'https://ganjoor.net/ferdousi/shahname/manoochehr/sh20',
          lines: ['نشستند بیدار دل بخردان', 'همان زال با نامور موبدان'],
        },
        {
          section: 21,
          n: 34,
          url: 'https://ganjoor.net/ferdousi/shahname/manoochehr/sh21',
          lines: ['چو زال این سخنها بکرد آشکار', 'ازو شادمان شد دل شهریار'],
        },
      ],
      moreVerses: [
        {
          section: 20,
          n: 5,
          url: 'https://ganjoor.net/ferdousi/shahname/manoochehr/sh20',
          lines: ['بپرسید مر زال را موبدی', 'ازین تیزهش راه‌بین بخردی'],
        },
        {
          section: 21,
          n: 35,
          url: 'https://ganjoor.net/ferdousi/shahname/manoochehr/sh21',
          lines: ['به شادی یکی انجمن برشگفت', 'شهنشاه گیتی زهازه گرفت'],
        },
      ],
    },
    {
      id: 'zl-sindokht',
      label: 'سیندخت',
      title: 'سیندخت نزد سام',
      summary:
        'سیندخت، مادر رودابه، با هدیه و پیام مهراب نزد سام آمد و برای کابل و پیوند زال و رودابه شفاعت کرد. سام هدیه‌ها را پذیرفت و راه آشتی گشوده شد.',
      setting: 'درگاه سام',
      characters: ['سیندخت', 'سام'],
      images: [
        {
          id: '07',
          caption: 'سخن سیندخت با سام',
          alt: 'سیندخت تاج‌دار پیش سام که بر تخت نشسته ایستاده و سخن می‌گوید؛ در پس‌زمینه اسبان و هدیه‌ها دیده می‌شود.',
        },
      ],
      verses: [
        {
          section: 17,
          n: 8,
          url: 'https://ganjoor.net/ferdousi/shahname/manoochehr/sh17',
          lines: ['فرود آمد از اسپ سیندخت و رفت', 'به پیش سپهبد خرامید تفت'],
        },
        {
          section: 17,
          n: 18,
          url: 'https://ganjoor.net/ferdousi/shahname/manoochehr/sh17',
          lines: ['پری روی سیندخت بر پیش سام', 'زبان کرد گویا و دل شادکام'],
        },
      ],
      moreVerses: [
        {
          section: 17,
          n: 10,
          url: 'https://ganjoor.net/ferdousi/shahname/manoochehr/sh17',
          lines: ['نثار و پرستنده و اسپ و پیل', 'رده بر کشیده ز در تا دو میل'],
        },
        {
          section: 17,
          n: 19,
          url: 'https://ganjoor.net/ferdousi/shahname/manoochehr/sh17',
          lines: ['چو آن هدیه‌ها را پذیرفته دید', 'رسیده بهی و بدی رفته دید'],
        },
      ],
    },
    {
      id: 'zl-wedding',
      label: 'پیوند',
      title: 'جشن زال و رودابه در کابل',
      summary:
        'سام و زال به کابل رسیدند و شهر پر از آوای رامشگران شد. عقد زال و رودابه بسته شد و آن دو را بر یک تخت نشاندند. سپس سام پادشاهی را به زال سپرد.',
      setting: 'کاخ کابل، جشن پیوند',
      characters: ['زال', 'رودابه', 'سام', 'سیندخت', 'مهراب'],
      images: [
        {
          id: '08',
          caption: 'زال و رودابه بر تخت جشن',
          alt: 'زال سپیدموی و رودابه تاج‌دار کنار هم بر تخت زرین نشسته‌اند و حاضران گل بر آنان می‌افشانند و رامشگران می‌نوازند.',
        },
      ],
      verses: [
        {
          section: 24,
          n: 25,
          url: 'https://ganjoor.net/ferdousi/shahname/manoochehr/sh24',
          lines: ['بفرمود تا رفت مهراب پیش', 'ببستند عقدی برآیین و کیش'],
        },
        {
          section: 24,
          n: 26,
          url: 'https://ganjoor.net/ferdousi/shahname/manoochehr/sh24',
          lines: ['به یک تختشان شاد بنشاندند', 'عقیق و زبرجد برافشاندند'],
        },
      ],
      moreVerses: [
        {
          section: 24,
          n: 12,
          url: 'https://ganjoor.net/ferdousi/shahname/manoochehr/sh24',
          lines: ['همه شهر ز آوای هندی درای', 'ز نالیدن بربط و چنگ و نای'],
        },
        {
          section: 24,
          n: 41,
          url: 'https://ganjoor.net/ferdousi/shahname/manoochehr/sh24',
          lines: ['سپرد آن زمان پادشاهی به زال', 'برون برد لشکر به فرخنده فال'],
        },
      ],
    },
  ],
}
