import type { StoryVisual } from '../storyVisuals'

export const irajVisual: StoryVisual = {
  slug: 'iraj',
  headingId: 'iraj-visual-h',
  title: 'ایرج، گام به گام با تصویر',
  subtitle:
    'از بخش کردن جهان میان سلم و تور و ایرج تا رشک دو برادر، رفتن ایرج به نزد آنان و کشته شدنش، و سوگ فریدون، با بیت‌های خود فردوسی. نقل از گنجور، چاپ مسکو.',
  mapLabel: 'نقشهٔ داستان ایرج',
  panels: [
    {
      id: 'ir-divide',
      label: 'بخش کردن جهان',
      title: 'سه پسر، سه کشور',
      summary:
        'فریدون جهان را سه بخش کرد: روم و خاور را به سلم داد، توران را به تور، و ایران و تخت شاهی را به ایرج.',
      setting: 'ایوان فریدون',
      characters: [
        'ف',
        'ر',
        'ی',
        'د',
        'و',
        'ن',
        '،',
        ' ',
        'س',
        'ل',
        'م',
        '،',
        ' ',
        'ت',
        'و',
        'ر',
        '،',
        ' ',
        'ا',
        'ی',
        'ر',
        'ج',
      ],
      images: [
        {
          id: '01',
          caption: 'فریدون جهان را میان پسران بخش می‌کند',
          alt: 'فریدون سپیدریش بر تخت نشسته و به نقشه‌ای اشاره می‌کند؛ سه پسرش پیش او ایستاده‌اند.',
        },
      ],
      verses: [
        {
          section: 5,
          n: 1,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh5',
          lines: ['نهفته چو بیرون کشید از نهان', 'به سه بخش کرد آفریدون جهان'],
        },
        {
          section: 5,
          n: 10,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh5',
          lines: [
            'از ایشان چو نوبت به ایرج رسید',
            'مر او را پدر شاه ایران گزید',
          ],
        },
      ],
      moreVerses: [
        {
          section: 5,
          n: 2,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh5',
          lines: ['یکی روم و خاور دگر ترک و چین', 'سیم دشت گردان و ایران‌زمین'],
        },
        {
          section: 5,
          n: 11,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh5',
          lines: ['هم ایران و هم دشت نیزه‌وران', 'هم آن تخت شاهی و تاج سران'],
        },
      ],
    },
    {
      id: 'ir-envy',
      label: 'رشک سلم و تور',
      title: 'پیمان دو برادر',
      summary:
        'سلم از اینکه پدر تخت زر را به پسر کهتر داده بود خشنود نبود و به تور پیام فرستاد. دو برادر به هم رسیدند و رای زدند.',
      setting: 'خیمهٔ شاهی',
      characters: ['س', 'ل', 'م', '،', ' ', 'ت', 'و', 'ر'],
      images: [
        {
          id: '02',
          caption: 'رای زدن سلم و تور',
          alt: 'دو پادشاه تاج‌دار شب‌هنگام در خیمه‌ای کنار چراغ روبه‌روی هم نشسته‌اند و با چهره‌ای گرفته رای می‌زنند.',
        },
      ],
      verses: [
        {
          section: 6,
          n: 7,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh6',
          lines: ['نبودش پسندیده بخش پدر', 'که داد او به کهتر پسر تخت زر'],
        },
        {
          section: 6,
          n: 33,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh6',
          lines: ['رسیدند پس یک به دیگر فراز', 'سخن راندند آشکارا و راز'],
        },
      ],
      moreVerses: [
        {
          section: 6,
          n: 5,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh6',
          lines: ['بجنبید مر سلم را دل ز جای', 'دگرگونه‌تر شد به آیین و رای'],
        },
        {
          section: 6,
          n: 8,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh6',
          lines: [
            'به دل پر ز کین شد به رخ پر ز چین',
            'فرسته فرستاد زی شاه چین',
          ],
        },
      ],
    },
    {
      id: 'ir-arrival',
      label: 'رسیدن ایرج',
      title: 'ایرج بی‌سپاه نزد برادران',
      summary:
        'ایرج با تنی چند نزد برادران رفت و از رای تاریکشان آگاه نبود. سلم و تور به آیین خود به پیشوازش آمدند و هر سه به پرده‌سرای رفتند، اما سپاهیان ایرج را سزاوار تخت دیدند.',
      setting: 'اردوگاه سلم و تور',
      characters: ['ایرج', 'سلم', 'تور', 'سپاهیان'],
      images: [
        {
          id: '03',
          caption: 'رفتن ایرج به نزد برادران',
          alt: 'ایرج جوان در اردوگاه برادران ایستاده و سلم و تور با لبخند به او خوشامد می‌گویند؛ سپاهیان از دور به ایرج می‌نگرند.',
        },
      ],
      verses: [
        {
          section: 9,
          n: 2,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh9',
          lines: ['پذیره شدندش به آیین خویش', 'سپه سربسر باز بردند پیش'],
        },
        {
          section: 9,
          n: 5,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh9',
          lines: ['دو دل پر ز کینه یکی دل به جای', 'برفتند هر سه به پرده سرای'],
        },
      ],
      moreVerses: [
        {
          section: 9,
          n: 1,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh9',
          lines: ['چو تنگ اندر آمد به نزدیکشان', 'نبود آگه از رای تاریکشان'],
        },
        {
          section: 9,
          n: 6,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh9',
          lines: ['به ایرج نگه کرد یکسر سپاه', 'که او بد سزاوار تخت و کلاه'],
        },
      ],
    },
    {
      id: 'ir-murder',
      label: 'کشته شدن ایرج',
      title: 'کرسی زر و خنجر',
      summary:
        'تور از گفتار آشتی‌جویانهٔ ایرج خشمگین شد و کرسی زر را بر سر او زد. ایرج زنهار خواست اما تور خنجر کشید.',
      setting: 'پرده‌سرای',
      characters: [
        'ت',
        'و',
        'ر',
        '،',
        ' ',
        'ا',
        'ی',
        'ر',
        'ج',
        '،',
        ' ',
        'س',
        'ل',
        'م',
      ],
      images: [
        {
          id: '04',
          caption: 'تور کرسی زر را بر ایرج می‌زند',
          alt: 'تور خشمگین کرسی زرینی را بالای سر برده و ایرج زانو زده دست به زنهار برداشته است؛ سلم در پس‌زمینه نشسته است.',
        },
      ],
      verses: [
        {
          section: 10,
          n: 24,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh10',
          lines: ['یکایک برآمد ز جای نشست', 'گرفت آن گران کرسی زر به‌دست'],
        },
        {
          section: 10,
          n: 25,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh10',
          lines: ['بزد بر سر خسرو تاجدار', 'از او خواست ایرج به جان زینهار'],
        },
      ],
      moreVerses: [
        {
          section: 10,
          n: 21,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh10',
          lines: ['چو بشنید تور از برادر چنین', 'به ابرو ز خشم اندر آورد چین'],
        },
        {
          section: 10,
          n: 33,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh10',
          lines: ['یکی خنجر آبگون برکشید', 'سراپای او چادر خون کشید'],
        },
      ],
    },
    {
      id: 'ir-grief',
      label: 'سوگ فریدون',
      title: 'داغ ایرج',
      summary:
        'فریدون در باغ ایرج سر پسر را در کنار گرفت و روی به کردگار کرد. او چندان گریست که بینایی‌اش تیره شد.',
      setting: 'باغ ایرج',
      characters: ['ف', 'ر', 'ی', 'د', 'و', 'ن'],
      images: [
        {
          id: '05',
          caption: 'سوگ فریدون در باغ',
          alt: 'فریدون سپیدریش کنار تابوتی پوشیده با پارچه زانو زده و تاجی زرین روی پارچه است؛ درختان سرو سوخته و گل‌های پرپر در باغ دیده می‌شود.',
        },
      ],
      verses: [
        {
          section: 11,
          n: 33,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh11',
          lines: ['نهاده سر ایرج اندر کنار', 'سر خویشتن کرد زی کردگار'],
        },
        {
          section: 11,
          n: 34,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh11',
          lines: ['همی گفت کای داور دادگر', 'بدین بی‌گنه کشته اندر نگر'],
        },
      ],
      moreVerses: [
        {
          section: 11,
          n: 26,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh11',
          lines: ['فریدون سر شاه پور جوان', 'بیامد ببر برگرفته نوان'],
        },
        {
          section: 11,
          n: 42,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh11',
          lines: ['زمین بستر و خاک بالین او', 'شده تیره روشن جهان‌بین او'],
        },
      ],
    },
    {
      id: 'ir-mourning',
      label: 'سوگ کشور',
      title: 'جامه‌های کبود و سیاه',
      summary:
        'همهٔ کشور، مرد و زن، انجمن کردند. مردم جامه کبود و سیاه کردند و در اندوه سوگ شاه نشستند.',
      setting: 'بیرون کاخ',
      characters: ['م', 'ر', 'د', 'م', ' ', 'ک', 'ش', 'و', 'ر'],
      images: [
        {
          id: '06',
          caption: 'سوگ همگانی',
          alt: 'انبوهی از زنان و مردان با جامه‌های تیره و کبود زیر آسمانی ابری پیش کاخی بزرگ در سوگ ایستاده‌اند.',
        },
      ],
      verses: [
        {
          section: 11,
          n: 47,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh11',
          lines: ['سراسر همه کشورش مرد و زن', 'به هر جای کرده یکی انجمن'],
        },
        {
          section: 11,
          n: 49,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh11',
          lines: ['همه جامه کرده کبود و سیاه', 'نشسته به اندوه در سوگ شاه'],
        },
      ],
      moreVerses: [
        {
          section: 11,
          n: 48,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh11',
          lines: ['همه دیده پرآب و دل پر ز خون', 'نشسته به تیمار و گرم اندرون'],
        },
      ],
    },
  ],
}
