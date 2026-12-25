import type { StoryVisual } from '../storyVisuals'

export const sohrabVisual: StoryVisual = {
  slug: 'sohrab',
  headingId: 'sohrab-visual-h',
  title: 'رستم و سهراب، گام به گام با تصویر',
  subtitle:
    'از دزدیده شدن رخش و دیدار تهمینه تا نبرد پدر و پسر و تابوت سهراب، با بیت‌های خود فردوسی. نقل از گنجور، چاپ مسکو.',
  mapLabel: 'نقشهٔ داستان رستم و سهراب',
  panels: [
    {
      id: 'sb-rakhsh',
      label: 'رخش',
      title: 'رخش را می‌دزدند',
      summary:
        'رستم در مرز توران به شکار رفت، گوری بریان کرد و خوابید. رخش در مرغزار می‌چرید که سواران ترک او را گرفتند و به شهر بردند. رستم بیدار شد و اسب را نیافت.',
      setting: 'مرغزار مرز توران',
      characters: ['رستم', 'سواران ترک'],
      images: [
        {
          id: '01',
          caption: 'رستم و ربوده شدن رخش',
          alt: 'رستم با پوست پلنگ و بی‌تاج کنار آتش ایستاده و به سوارانی می‌نگرد که رخش خال‌دار را با خود می‌برند؛ جویبار کنار دشت است.',
        },
      ],
      verses: [
        {
          section: 2,
          n: 12,
          url: 'https://ganjoor.net/ferdousi/shahname/sohrab/sh2',
          lines: ['بخفت و برآسود از روزگار', 'چمان و چران رخش در مرغزار'],
        },
        {
          section: 2,
          n: 16,
          url: 'https://ganjoor.net/ferdousi/shahname/sohrab/sh2',
          lines: ['گرفتند و بردند پویان به شهر', 'همی هر یک از رخش جستند بهر'],
        },
      ],
      moreVerses: [
        {
          section: 2,
          n: 15,
          url: 'https://ganjoor.net/ferdousi/shahname/sohrab/sh2',
          lines: ['چو بر دشت مر رخش را یافتند', 'سوی بند کردنش بشتافتند'],
        },
        {
          section: 2,
          n: 18,
          url: 'https://ganjoor.net/ferdousi/shahname/sohrab/sh2',
          lines: ['بدان مرغزار اندرون بنگرید', 'ز هر سو همی بارگی را ندید'],
        },
      ],
    },
    {
      id: 'sb-tahmineh',
      label: 'تهمینه',
      title: 'تهمینه شب نزد رستم می‌آید',
      summary:
        'رستم پی رخش به سمنگان رفت. نیمه‌شب تهمینه، دختر شاه سمنگان، به خوابگاه او آمد و گفت از داستان دلاوری‌های او شیفته شده است.',
      setting: 'شبستان کاخ سمنگان',
      characters: ['رستم', 'تهمینه'],
      images: [
        {
          id: '02',
          caption: 'دیدار شبانهٔ تهمینه و رستم',
          alt: 'رستم با پوست پلنگ و بی‌تاج بر تخت نشسته و تهمینه با جامهٔ بلند فیروزه‌ای پیش او ایستاده است؛ پرستاری شمع به دست در پس‌زمینه است.',
        },
      ],
      verses: [
        {
          section: 4,
          n: 8,
          url: 'https://ganjoor.net/ferdousi/shahname/sohrab/sh4',
          lines: [
            'بپرسید زو گفت نام تو چیست؟',
            'چه جویی شبِ تیره؟ کامِ تو چیست؟',
          ],
        },
        {
          section: 4,
          n: 9,
          url: 'https://ganjoor.net/ferdousi/shahname/sohrab/sh4',
          lines: [
            'چنین داد پاسخ که تهمینه‌ام',
            'تو گویی که از غم به دو نیمه‌ام',
          ],
        },
      ],
      moreVerses: [
        {
          section: 4,
          n: 4,
          url: 'https://ganjoor.net/ferdousi/shahname/sohrab/sh4',
          lines: [
            'پسِ پرده اندرْ یکی ماه روی',
            'چو خورشید تابان پُر از رنگ و بوی',
          ],
        },
        {
          section: 4,
          n: 13,
          url: 'https://ganjoor.net/ferdousi/shahname/sohrab/sh4',
          lines: ['به کردارِ افسانه از هر کسی', 'شنیدم همی داستانَت بسی'],
        },
      ],
    },
    {
      id: 'sb-birth',
      label: 'سهراب',
      title: 'سهراب از پدر می‌پرسد',
      summary:
        'تهمینه پسری زایید و او را سهراب نامید. سهراب چون از همسالان برتر بود، از مادر پرسید از تخم کیست. تهمینه گفت او پسر رستم است و نشان پدر را به او نمود.',
      setting: 'کاخ سمنگان',
      characters: ['سهراب', 'تهمینه'],
      images: [
        {
          id: '03',
          caption: 'تهمینه نشان پدر را به سهراب می‌دهد',
          alt: 'تهمینه تاج‌دار بازوبند زرین با سه یاقوت سرخ را به سهراب، پهلوان جوان تنومند و زره‌پوش، نشان می‌دهد.',
        },
      ],
      verses: [
        {
          section: 5,
          n: 9,
          url: 'https://ganjoor.net/ferdousi/shahname/sohrab/sh5',
          lines: ['ز تخم کیم وز کدامین گهر', 'چه گویم چو پرسد کسی از پدر'],
        },
        {
          section: 5,
          n: 12,
          url: 'https://ganjoor.net/ferdousi/shahname/sohrab/sh5',
          lines: ['تو پور گو پیلتن رستمی', 'ز دستان سامی و از نیرمی'],
        },
      ],
      moreVerses: [
        {
          section: 5,
          n: 3,
          url: 'https://ganjoor.net/ferdousi/shahname/sohrab/sh5',
          lines: ['چو خندان شد و چهره شاداب کرد', 'ورا نام تهمینه ، سهراب کرد'],
        },
        {
          section: 5,
          n: 17,
          url: 'https://ganjoor.net/ferdousi/shahname/sohrab/sh5',
          lines: ['سه یاقوت رخشان به سه مهره زر', 'از ایران فرستاده بودش پدر'],
        },
      ],
    },
    {
      id: 'sb-gordafarid',
      label: 'گردآفرید',
      title: 'گردآفرید خود از سر برمی‌دارد',
      summary:
        'سهراب به دژ سپید تاخت. گردآفرید با او جنگید و چون در تنگنا افتاد خود را از سر برداشت تا مویش آشکار شود. سهراب دانست که هماوردش دختر است.',
      setting: 'پای دژ سپید',
      characters: ['سهراب', 'گردآفرید'],
      images: [
        {
          id: '04',
          caption: 'آشکار شدن گردآفرید',
          alt: 'سهراب سوار بر اسب خود را بالا گرفته و گردآفرید زره‌پوش با موی گشوده کنار اسب ایستاده است؛ دژ سپید پشت سر آن‌هاست.',
        },
      ],
      verses: [
        {
          section: 7,
          n: 31,
          url: 'https://ganjoor.net/ferdousi/shahname/sohrab/sh7',
          lines: ['رها شد ز بند زره موی اوی', 'درفشان چو خورشید شد روی اوی'],
        },
        {
          section: 7,
          n: 32,
          url: 'https://ganjoor.net/ferdousi/shahname/sohrab/sh7',
          lines: ['بدانست سهراب کاو دخترست', 'سر و موی او ازدر افسرست'],
        },
      ],
      moreVerses: [
        {
          section: 7,
          n: 30,
          url: 'https://ganjoor.net/ferdousi/shahname/sohrab/sh7',
          lines: ['چو آمد خروشان به تنگ اندرش', 'بجنبید و برداشت خود از سرش'],
        },
        {
          section: 7,
          n: 33,
          url: 'https://ganjoor.net/ferdousi/shahname/sohrab/sh7',
          lines: ['شگفت آمدش گفت از ایران سپاه', 'چنین دختر آید به آوردگاه'],
        },
      ],
    },
    {
      id: 'sb-meeting',
      label: 'دیدار نخست',
      title: 'رستم نام خود را پنهان می‌کند',
      summary:
        'سهراب و رستم پیش از نبرد روبه‌رو شدند. سهراب گمان برد که این پهلوان رستم است و نامش را پرسید. رستم گفت رستم نیست و سهراب ناامید شد.',
      setting: 'میدان میان دو سپاه',
      characters: ['رستم', 'سهراب'],
      images: [
        {
          id: '05',
          caption: 'رویارویی رستم و سهراب',
          alt: 'رستم با پوست پلنگ و سهراب تنومند با زره زرین و شنل پوست پلنگ، هر دو بی‌تاج، روبه‌روی هم ایستاده‌اند و دو سپاه با درفش پشت سرشان است.',
        },
      ],
      verses: [
        {
          section: 14,
          n: 52,
          url: 'https://ganjoor.net/ferdousi/shahname/sohrab/sh14',
          lines: ['من ایدون گمانم که تو رستمی', 'گر از تخمهٔ نامور نیرمی'],
        },
        {
          section: 14,
          n: 53,
          url: 'https://ganjoor.net/ferdousi/shahname/sohrab/sh14',
          lines: ['چنین داد پاسخ که رستم نیم', 'هم از تخمهٔ سام نیرم نیم'],
        },
      ],
      moreVerses: [
        {
          section: 14,
          n: 51,
          url: 'https://ganjoor.net/ferdousi/shahname/sohrab/sh14',
          lines: ['بدو گفت کز تو بپرسم سخن', 'همه راستی باید افگند بن'],
        },
        {
          section: 14,
          n: 55,
          url: 'https://ganjoor.net/ferdousi/shahname/sohrab/sh14',
          lines: ['از امید سهراب شد ناامید', 'برو تیره شد روی روز سپید'],
        },
      ],
    },
    {
      id: 'sb-mohreh',
      label: 'مهره',
      title: 'رستم پسر را از مهره می‌شناسد',
      summary:
        'در کشتی دوم رستم سهراب را بر زمین زد و پهلویش را درید. سهراب گفت مادر مهرهٔ پدر را بر بازویش بسته است. رستم خفتان را گشود، مهره را دید و جامه بر خود درید.',
      setting: 'آوردگاه نبرد',
      characters: ['رستم', 'سهراب'],
      images: [
        {
          id: '06',
          caption: 'دیدن مهره بر بازوی سهراب',
          alt: 'رستم با ریش تیره و پوست پلنگ کنار سهراب تنومند که بر زمین افتاده زانو زده و بازوبند زرین یاقوت‌نشان بازوی او را می‌بیند؛ رخش خال‌دار و اسب کهر سهراب پشت سرند.',
        },
      ],
      verses: [
        {
          section: 18,
          n: 27,
          url: 'https://ganjoor.net/ferdousi/shahname/sohrab/sh18',
          lines: ['همی جانش از رفتن من بخست', 'یکی مهره بر بازوی من ببست'],
        },
        {
          section: 18,
          n: 34,
          url: 'https://ganjoor.net/ferdousi/shahname/sohrab/sh18',
          lines: ['چو بگشاد خفتان و آن مهره دید', 'همه جامه بر خویشتن بردرید'],
        },
      ],
      moreVerses: [
        {
          section: 18,
          n: 28,
          url: 'https://ganjoor.net/ferdousi/shahname/sohrab/sh18',
          lines: ['مرا گفت کاین از پدر یادگار', 'بدار و ببین تا کی آید به کار'],
        },
        {
          section: 18,
          n: 35,
          url: 'https://ganjoor.net/ferdousi/shahname/sohrab/sh18',
          lines: ['همی گفت کای کشته بر دست من', 'دلیر و ستوده به هر انجمن'],
        },
      ],
    },
    {
      id: 'sb-coffin',
      label: 'تابوت',
      title: 'تابوت سهراب به زابل می‌رسد',
      summary:
        'رستم نوشدارو خواست و کاووس آن را نداد. سهراب مرد و رستم تابوت او را به زابل برد. زال چون تابوت را دید از اسب فرود آمد و پهلوانان کمر گشودند.',
      setting: 'راه زابلستان',
      characters: ['رستم', 'زال', 'گردان'],
      images: [
        {
          id: '07',
          caption: 'زال پیش تابوت سهراب',
          alt: 'زال سپیدموی و سپیدریش کنار اسب سپید خود اندوهگین راه می‌رود و رستم با پوست پلنگ همراه گردان تابوت چوبی سهراب را بر دوش می‌آورد.',
        },
      ],
      verses: [
        {
          section: 21,
          n: 6,
          url: 'https://ganjoor.net/ferdousi/shahname/sohrab/sh21',
          lines: ['چو تابوت را دید دستان سام', 'فرود آمد از اسپ زرین ستام'],
        },
        {
          section: 21,
          n: 8,
          url: 'https://ganjoor.net/ferdousi/shahname/sohrab/sh21',
          lines: ['گشادند گردان سراسر کمر', 'همه پیش تابوت بر خاک سر'],
        },
      ],
      moreVerses: [
        {
          section: 19,
          n: 5,
          url: 'https://ganjoor.net/ferdousi/shahname/sohrab/sh19',
          lines: ['ازان نوشدارو که در گنج تست', 'کجا خستگان را کند تن درست'],
        },
        {
          section: 21,
          n: 7,
          url: 'https://ganjoor.net/ferdousi/shahname/sohrab/sh21',
          lines: ['تهمتن پیاده همی رفت پیش', 'دریده همه جامه دل کرده ریش'],
        },
      ],
    },
    {
      id: 'sb-mourning',
      label: 'سوگ',
      title: 'گشودن تابوت در ایوان',
      summary:
        'رستم تابوت را به ایوان خود آورد و سر آن را گشود تا سهراب را به نامداران بنماید. مهان جامه چاک کردند. سپس برای او دخمه ساختند.',
      setting: 'ایوان رستم در زابل',
      characters: ['رستم', 'زال', 'مهان'],
      images: [
        {
          id: '08',
          caption: 'سهراب در تابوت',
          alt: 'رستم و زال پارچه را از روی پیکر سهراب در تابوت سنگی کنار می‌زنند و شاهان سوگوار پاره‌های جامه را در دست دارند.',
        },
      ],
      verses: [
        {
          section: 21,
          n: 13,
          url: 'https://ganjoor.net/ferdousi/shahname/sohrab/sh21',
          lines: ['ازو میخ برکند و بگشاد سر', 'کفن زو جدا کرد پیش پدر'],
        },
        {
          section: 21,
          n: 15,
          url: 'https://ganjoor.net/ferdousi/shahname/sohrab/sh21',
          lines: ['مهان جهان جامه کردند چاک', 'به ابر اندر آمد سر گرد و خاک'],
        },
      ],
      moreVerses: [
        {
          section: 21,
          n: 12,
          url: 'https://ganjoor.net/ferdousi/shahname/sohrab/sh21',
          lines: ['چو آمد تهمتن به ایوان خویش', 'خروشید و تابوت بنهاد پیش'],
        },
        {
          section: 21,
          n: 21,
          url: 'https://ganjoor.net/ferdousi/shahname/sohrab/sh21',
          lines: ['یکی دخمه کردش ز سم ستور', 'جهانی ز زاری همی گشت کور'],
        },
      ],
    },
  ],
}
