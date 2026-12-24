import type { StoryVisual } from '../storyVisuals'

export const keyumarsVisual: StoryVisual = {
  slug: 'keyumars',
  headingId: 'keyumars-visual-h',
  title: 'کیومرث، گام به گام با تصویر',
  subtitle:
    'از پادشاهی کیومرث در کوه و مرگ سیامک تا کین‌خواهی هوشنگ از دیو سیاه، با بیت‌های خود فردوسی. نقل از گنجور، چاپ مسکو.',
  mapLabel: 'نقشهٔ داستان کیومرث',
  panels: [
    {
      id: 'ky-throne',
      label: 'پادشاهی در کوه',
      title: 'کیومرث، نخستین شاه',
      summary:
        'کیومرث آیین تخت و کلاه را آورد و در کوه جای گرفت. فرّ شاهی از او می‌تافت و دد و دام نزد او آرام می‌گرفتند.',
      setting: 'کوه البرز',
      characters: [
        'ک',
        'ی',
        'و',
        'م',
        'ر',
        'ث',
        '،',
        ' ',
        'س',
        'ی',
        'ا',
        'م',
        'ک',
      ],
      images: [
        {
          id: '01',
          caption: 'کیومرث بر تخت کوه',
          alt: 'کیومرث با تاج و پوست پلنگ بر تختی سنگی در کوه نشسته و سیامک کنار او ایستاده است؛ شیر و آهو و پرندگان گرد او آرام گرفته‌اند.',
        },
      ],
      verses: [
        {
          section: 1,
          n: 6,
          url: 'https://ganjoor.net/ferdousi/shahname/qmars/sh1',
          lines: ['چنین گفت کآیین تخت و کلاه', 'کیومرث آورد و او بود شاه'],
        },
        {
          section: 1,
          n: 9,
          url: 'https://ganjoor.net/ferdousi/shahname/qmars/sh1',
          lines: ['کیومرث شد بر جهان کدخدای', 'نخستین به کوه اندرون ساخت جای'],
        },
      ],
      moreVerses: [
        {
          section: 1,
          n: 10,
          url: 'https://ganjoor.net/ferdousi/shahname/qmars/sh1',
          lines: ['سر بخت و تختش بر آمد به کوه', 'پلنگینه پوشید خود با گروه'],
        },
        {
          section: 1,
          n: 14,
          url: 'https://ganjoor.net/ferdousi/shahname/qmars/sh1',
          lines: ['دد و دام و هر جانور کش بدید', 'ز گیتی به نزدیک او آرمید'],
        },
      ],
    },
    {
      id: 'ky-soroush',
      label: 'پیام سروش',
      title: 'اهریمن و فرزندش دیو سیاه',
      summary:
        'اهریمن از رشک، پسرش دیو سیاه را با سپاهی بزرگ به جنگ سیامک فرستاد. سروش خجسته سیامک را از این دشمنی آگاه کرد.',
      setting: 'کاخ کوهستانی',
      characters: [
        'س',
        'ر',
        'و',
        'ش',
        '،',
        ' ',
        'س',
        'ی',
        'ا',
        'م',
        'ک',
        '،',
        ' ',
        'ک',
        'ی',
        'و',
        'م',
        'ر',
        'ث',
      ],
      images: [
        {
          id: '02',
          caption: 'هشدار سروش به سیامک',
          alt: 'سروش بال‌دار با جامهٔ پوست پلنگ در تالاری کوهستانی با سیامک سخن می‌گوید و کیومرث بر تخت نشسته است.',
        },
      ],
      verses: [
        {
          section: 1,
          n: 21,
          url: 'https://ganjoor.net/ferdousi/shahname/qmars/sh1',
          lines: ['به گیتی نبودش کسی دشمنا', 'مگر بدکنش ریمن آهرمنا'],
        },
        {
          section: 1,
          n: 28,
          url: 'https://ganjoor.net/ferdousi/shahname/qmars/sh1',
          lines: ['یکایک بیامد خجسته سروش', 'به سان پری پلنگینه پوش'],
        },
      ],
      moreVerses: [
        {
          section: 1,
          n: 23,
          url: 'https://ganjoor.net/ferdousi/shahname/qmars/sh1',
          lines: ['یکی بچه بودش چو گرگ سترگ', 'دلاور شده با سپاه بزرگ'],
        },
        {
          section: 1,
          n: 29,
          url: 'https://ganjoor.net/ferdousi/shahname/qmars/sh1',
          lines: ['بگفتش ورا زین سخن در به در', 'که دشمن چه سازد همی با پدر'],
        },
      ],
    },
    {
      id: 'ky-siyamak',
      label: 'نبرد سیامک',
      title: 'سیامک در چنگ دیو سیاه',
      summary:
        'سیامک تن را به چرم پلنگ پوشید و به جنگ دیو رفت. دیو سیاه او را به خاک افکند و شاهزاده به دست دیو تباه شد.',
      setting: 'دشت سنگلاخ',
      characters: [
        'س',
        'ی',
        'ا',
        'م',
        'ک',
        '،',
        ' ',
        'د',
        'ی',
        'و',
        ' ',
        'س',
        'ی',
        'ا',
        'ه',
      ],
      images: [
        {
          id: '03',
          caption: 'نبرد سیامک با دیو سیاه',
          alt: 'سیامک با جامهٔ پوست پلنگ با دیوی سیاه و بزرگ در دشتی سنگلاخ دست به گریبان است و سپاه دیوان پشت سر دیو ایستاده‌اند.',
        },
      ],
      verses: [
        {
          section: 1,
          n: 34,
          url: 'https://ganjoor.net/ferdousi/shahname/qmars/sh1',
          lines: ['سیامک بیامد برهنه تنا', 'بر آویخت با پور آهرمنا'],
        },
        {
          section: 1,
          n: 36,
          url: 'https://ganjoor.net/ferdousi/shahname/qmars/sh1',
          lines: ['فکند آن تن شاهزاده به خاک', 'به چنگال کردش کمرگاه چاک'],
        },
      ],
      moreVerses: [
        {
          section: 1,
          n: 32,
          url: 'https://ganjoor.net/ferdousi/shahname/qmars/sh1',
          lines: ['بپوشید تن را به چرم پلنگ', 'که جوشن نبود و نه آیین جنگ'],
        },
        {
          section: 1,
          n: 37,
          url: 'https://ganjoor.net/ferdousi/shahname/qmars/sh1',
          lines: ['سیامک به دست خروزان دیو', 'تبه گشت و ماند انجمن بی‌خدیو'],
        },
      ],
    },
    {
      id: 'ky-mourning',
      label: 'سوگ سیامک',
      title: 'سوگ کیومرث بر فرزند',
      summary:
        'کیومرث از مرگ فرزند از تخت فرود آمد و زار گریست. دد و مرغ و نخچیر هم گروه گروه سوگوار به سوی کوه رفتند.',
      setting: 'درگاه کیومرث',
      characters: [
        'ک',
        'ی',
        'و',
        'م',
        'ر',
        'ث',
        '،',
        ' ',
        'س',
        'ی',
        'ا',
        'م',
        'ک',
      ],
      images: [
        {
          id: '04',
          caption: 'سوگ کیومرث',
          alt: 'کیومرث سپیدریش بر تخت نشسته و بر پیکر سیامک که پیش او بر زمین است می‌گرید؛ بزرگان سوگوار ایستاده‌اند و شیری کنار پیکر نشسته است.',
        },
      ],
      verses: [
        {
          section: 1,
          n: 38,
          url: 'https://ganjoor.net/ferdousi/shahname/qmars/sh1',
          lines: ['چو آگه شد از مرگ فرزند شاه', 'ز تیمار گیتی بر او شد سیاه'],
        },
        {
          section: 1,
          n: 39,
          url: 'https://ganjoor.net/ferdousi/shahname/qmars/sh1',
          lines: [
            'فرود آمد از تخت ویله کنان',
            'زنان بر سر و موی و رخ را کَنان',
          ],
        },
      ],
      moreVerses: [
        {
          section: 1,
          n: 40,
          url: 'https://ganjoor.net/ferdousi/shahname/qmars/sh1',
          lines: [
            'دو رخساره پر خون و دل سوگوار',
            'دو دیده پر از نم چو ابر بهار',
          ],
        },
        {
          section: 1,
          n: 43,
          url: 'https://ganjoor.net/ferdousi/shahname/qmars/sh1',
          lines: ['دد و مرغ و نخچیر گشته گروه', 'برفتند ویله کنان سوی کوه'],
        },
      ],
    },
    {
      id: 'ky-army',
      label: 'سپاه هوشنگ',
      title: 'لشکری از دد و دام و پری',
      summary:
        'کیومرث هوشنگ، پسر سیامک، را پیشرو سپاه کرد. پری و پلنگ و شیر و گرگ و مرغ گرد آمدند و کیومرث پشت سپاه بود.',
      setting: 'کوهستان',
      characters: [
        'ه',
        'و',
        'ش',
        'ن',
        'گ',
        '،',
        ' ',
        'ک',
        'ی',
        'و',
        'م',
        'ر',
        'ث',
      ],
      images: [
        {
          id: '05',
          caption: 'سپاه هوشنگ و کیومرث',
          alt: 'هوشنگ جوان پیشاپیش سپاهی از شیران و پلنگان و پرندگان و پریان گام برمی‌دارد و کیومرث سوار بر تخت در پس سپاه است.',
        },
      ],
      verses: [
        {
          section: 2,
          n: 8,
          url: 'https://ganjoor.net/ferdousi/shahname/qmars/sh2',
          lines: ['تو را بود باید همی پیشرو', 'که من رفتنی‌ام تو سالار نو'],
        },
        {
          section: 2,
          n: 9,
          url: 'https://ganjoor.net/ferdousi/shahname/qmars/sh2',
          lines: ['پری و پلنگ انجمن کرد و شیر', 'ز درّندگان گرگ و ببر دلیر'],
        },
      ],
      moreVerses: [
        {
          section: 2,
          n: 10,
          url: 'https://ganjoor.net/ferdousi/shahname/qmars/sh2',
          lines: ['سپاهی دد و دام و مرغ و پری', 'سپهدار پرکین و کنداوری'],
        },
        {
          section: 2,
          n: 11,
          url: 'https://ganjoor.net/ferdousi/shahname/qmars/sh2',
          lines: ['پس پشت لشکر کیومرث شاه', 'نبیره به پیش اندرون با سپاه'],
        },
      ],
    },
    {
      id: 'ky-revenge',
      label: 'کین‌خواهی',
      title: 'هوشنگ دیو سیاه را می‌کشد',
      summary:
        'دو گروه به هم رسیدند و هوشنگ چون شیر بر دیو تاخت. او دیو را از پای درآورد و سرش را برید و کین سیامک را خواست.',
      setting: 'میدان نبرد',
      characters: [
        'ه',
        'و',
        'ش',
        'ن',
        'گ',
        '،',
        ' ',
        'د',
        'ی',
        'و',
        ' ',
        'س',
        'ی',
        'ا',
        'ه',
      ],
      images: [
        {
          id: '06',
          caption: 'پیروزی هوشنگ بر دیو سیاه',
          alt: 'هوشنگ با دشنه بر فراز دیو سیاه افتاده ایستاده و جانوران درنده گرد او را گرفته‌اند.',
        },
      ],
      verses: [
        {
          section: 2,
          n: 15,
          url: 'https://ganjoor.net/ferdousi/shahname/qmars/sh2',
          lines: ['بیازید هوشنگ چون شیر چنگ', 'جهان کرد بر دیو نستوه تنگ'],
        },
        {
          section: 2,
          n: 16,
          url: 'https://ganjoor.net/ferdousi/shahname/qmars/sh2',
          lines: ['کشیدش سراپای یک‌سر دوال', 'سپهبد برید آن سر بی‌همال'],
        },
      ],
      moreVerses: [
        {
          section: 2,
          n: 14,
          url: 'https://ganjoor.net/ferdousi/shahname/qmars/sh2',
          lines: ['به هم برشکستند هر دو گروه', 'شدند از دد و دام دیوان ستوه'],
        },
        {
          section: 2,
          n: 17,
          url: 'https://ganjoor.net/ferdousi/shahname/qmars/sh2',
          lines: [
            'به پای اندر افگند و بسپرد خوار',
            'دریده بر او چرم و برگشته کار',
          ],
        },
      ],
    },
  ],
}
