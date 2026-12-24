import type { StoryVisual } from '../storyVisuals'

export const manuchehrVisual: StoryVisual = {
  slug: 'manuchehr',
  headingId: 'manuchehr-visual-h',
  title: 'منوچهر، گام به گام با تصویر',
  subtitle:
    'از زاده شدن منوچهر و پوزش سلم و تور تا لشکرکشی آنان، کشته شدن تور و سلم و بر تخت نشستن منوچهر، با بیت‌های خود فردوسی. نقل از گنجور، چاپ مسکو.',
  mapLabel: 'نقشهٔ داستان منوچهر',
  panels: [
    {
      id: 'mn-birth',
      label: 'زاده شدن منوچهر',
      title: 'شاخی از تخم ایرج',
      summary:
        'از دختر ایرج پسری زاده شد و او را نزد نیا بردند. فریدون شاد شد و گفت این چهره، چهر منوچهر دارد.',
      setting: 'شبستان کاخ',
      characters: ['فریدون', 'منوچهر نوزاد'],
      images: [
        {
          id: '01',
          caption: 'فریدون و منوچهر نوزاد',
          alt: 'فریدون سپیدریش نوزادی را از دست زنی می‌گیرد و زنان و بزرگان گرد او ایستاده‌اند.',
        },
      ],
      verses: [
        {
          section: 12,
          n: 12,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh12',
          lines: ['چو از مادر مهربان شد جدا', 'سبک تاختندش به نزد نیا'],
        },
        {
          section: 12,
          n: 14,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh12',
          lines: ['جهان‌بخش را لب پر از خنده شد', 'تو گفتی مگر ایرجش زنده شد'],
        },
      ],
      moreVerses: [
        {
          section: 12,
          n: 15,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh12',
          lines: ['نهاد آن گرانمایه را برکنار', 'نیایش همی کرد با کردگار'],
        },
        {
          section: 12,
          n: 20,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh12',
          lines: ['می روشن آمد ز پرمایه جام', 'مر آن چهر دارد منوچهر نام'],
        },
      ],
    },
    {
      id: 'mn-grown',
      label: 'پرورش منوچهر',
      title: 'هنرهای شاهانه',
      summary:
        'فریدون منوچهر را چنان پرورد که باد هوا بر او گذشتن روا نبود و هنرهای شاهان را به او آموخت. سپس تخت زرین و تاج را به او داد.',
      setting: 'بارگاه فریدون',
      characters: ['فریدون', 'منوچهر'],
      images: [
        {
          id: '02',
          caption: 'منوچهر پیش فریدون',
          alt: 'منوچهر جوان پیش تخت فریدون سپیدریش ایستاده و بزرگان و موبدان گرد تخت نشسته‌اند.',
        },
      ],
      verses: [
        {
          section: 12,
          n: 25,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh12',
          lines: ['هنرها که آید شهان را به کار', 'بیاموختش نامور شهریار'],
        },
        {
          section: 12,
          n: 27,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh12',
          lines: ['نیا تخت زرین و گرز گران', 'بدو داد و پیروزه تاج سران'],
        },
      ],
      moreVerses: [
        {
          section: 12,
          n: 21,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh12',
          lines: ['چنان پروریدش که باد هوا', 'برو بر گذشتی نبودی روا'],
        },
        {
          section: 12,
          n: 37,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh12',
          lines: ['به شاهی برو آفرین خواندند', 'زبرجد به تاجش برافشاندند'],
        },
      ],
    },
    {
      id: 'mn-envoys',
      label: 'پوزش سلم و تور',
      title: 'هدیه‌ها و پاسخ فریدون',
      summary:
        'سلم و تور از بیم، فرستاده‌ای با تاج زر و پیلان و دیبا و دینار نزد فریدون فرستادند. فریدون گفت اگر مهر منوچهر دارید، ایرج کجاست.',
      setting: 'بارگاه فریدون',
      characters: ['فریدون', 'فرستادگان سلم و تور'],
      images: [
        {
          id: '03',
          caption: 'فرستادگان سلم و تور',
          alt: 'دو فرستاده پیش تخت فریدون خم شده‌اند و هدیه‌ها و صندوق‌های زر پیش تخت نهاده شده است.',
        },
      ],
      verses: [
        {
          section: 13,
          n: 9,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh13',
          lines: ['ز گنج گهر تاج زر خواستند', 'همی پشت پیلان بیاراستند'],
        },
        {
          section: 13,
          n: 64,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh13',
          lines: ['اگر بر منوچهرتان مهر خاست', 'تن ایرج نامورتان کجاست'],
        },
      ],
      moreVerses: [
        {
          section: 13,
          n: 5,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh13',
          lines: ['که سوی فریدون فرستند کس', 'به پوزش کجا چاره این بود بس'],
        },
        {
          section: 13,
          n: 67,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh13',
          lines: ['نبینید رویش مگر با سپاه', 'ز پولاد بر سر نهاده کلاه'],
        },
      ],
    },
    {
      id: 'mn-war',
      label: 'لشکرکشی',
      title: 'سپاه ایران به هامون می‌رود',
      summary:
        'سلم و تور سپاهی بی‌کرانه از چین و خاور به ایران کشیدند. فریدون فرمود تا منوچهر سپاه را به هامون برد.',
      setting: 'دشت و کوهستان',
      characters: ['منوچهر', 'سام', 'سپاه ایران'],
      images: [
        {
          id: '04',
          caption: 'سپاه منوچهر',
          alt: 'منوچهر تاج‌دار و پهلوانی سپیدریش سوار بر اسب پیشاپیش سپاهی بزرگ با درفش و پیل و سواران حرکت می‌کنند.',
        },
      ],
      verses: [
        {
          section: 13,
          n: 127,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh13',
          lines: ['ز خاور دو لشکر به ایران کشید', 'بخفتان و خود اندرون ناپدید'],
        },
        {
          section: 14,
          n: 2,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh14',
          lines: ['بفرمود پس تا منوچهر شاه', 'ز پهلو به هامون گذارد سپاه'],
        },
      ],
      moreVerses: [
        {
          section: 13,
          n: 128,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh13',
          lines: ['ابا ژنده پیلان و با خواسته', 'دو خونی به کینه دل آراسته'],
        },
        {
          section: 16,
          n: 13,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh16',
          lines: ['همه چیرگی با منوچهر بود', 'کزو مغز گیتی پر از مهر بود'],
        },
      ],
    },
    {
      id: 'mn-tur',
      label: 'شبیخون و تور',
      title: 'کشته شدن تور',
      summary:
        'تور شبانه با صد هزار سپاه به شبیخون آمد، اما منوچهر کمین نهاده بود. منوچهر از پی تور تاخت و او را از زین برگرفت.',
      setting: 'اردوگاه شبانه',
      characters: ['منوچهر', 'تور'],
      images: [
        {
          id: '05',
          caption: 'نبرد شبانه',
          alt: 'سواری تاج‌دار شب‌هنگام در اردوگاهی پر از آتش و دود شمشیر را بالای سر برده و جنگاوری بر زمین افتاده است.',
        },
      ],
      verses: [
        {
          section: 17,
          n: 17,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh17',
          lines: ['برآورد شاه از کمین‌گاه سر', 'نبد تور را از دو رویه گذر'],
        },
        {
          section: 17,
          n: 21,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh17',
          lines: [
            'ز زین برگرفتش به کردار باد',
            'بزد بر زمین‌، داد‌ِ مردی بداد',
          ],
        },
      ],
      moreVerses: [
        {
          section: 17,
          n: 10,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh17',
          lines: ['چو شب تیره شد تور با صدهزار', 'بیامد کمربستهٔ کارزار'],
        },
        {
          section: 17,
          n: 19,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh17',
          lines: ['دمان از پس ایدر منوچهر شاه', 'رسید اندر آن نامور کینه خواه'],
        },
      ],
    },
    {
      id: 'mn-salm',
      label: 'کشته شدن سلم',
      title: 'گریز سلم به کنار دریا',
      summary:
        'سلم گریزان به کنار دریا رفت و کشتی نیافت. منوچهر بر اسب تاخت و به او رسید و او را با تیغ زد.',
      setting: 'دشت کنار دریا',
      characters: ['منوچهر', 'سلم'],
      images: [
        {
          id: '06',
          caption: 'دنبال کردن سلم',
          alt: 'سواری تاج‌دار با شمشیر آخته سوار دیگری را در دشتی کنار دریا دنبال می‌کند و دژ بر فراز صخره پیداست.',
        },
      ],
      verses: [
        {
          section: 20,
          n: 3,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh20',
          lines: ['چو شد سلم تا پیش دریا کنار', 'ندید آنچه کشتی برآن رهگذار'],
        },
        {
          section: 20,
          n: 13,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh20',
          lines: ['همی تاخت اسپ اندرین گفت‌گوی', 'یکایک به تنگی رسید اندر اوی'],
        },
      ],
      moreVerses: [
        {
          section: 20,
          n: 7,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh20',
          lines: ['رسید آنگهی تنگ در شاه روم', 'خروشید کای مرد بیداد شوم'],
        },
        {
          section: 20,
          n: 14,
          url: 'https://ganjoor.net/ferdousi/shahname/fereydoon/sh20',
          lines: ['یکی تیغ زد زود بر گردنش', 'بدو نیمه شد خسروانی تنش'],
        },
      ],
    },
    {
      id: 'mn-throne',
      label: 'بر تخت نشستن',
      title: 'پادشاهی منوچهر',
      summary:
        'منوچهر پس از فریدون بر تخت نشست و پهلوانان روی زمین بر او آفرین خواندند. سام برخاست و او را خسرو دادگر خواند.',
      setting: 'بارگاه منوچهر',
      characters: ['منوچهر', 'سام', 'پهلوانان'],
      images: [
        {
          id: '07',
          caption: 'منوچهر بر تخت',
          alt: 'منوچهر تاج‌دار بر تخت نشسته و بزرگان پیش او سر فرود آورده‌اند.',
        },
      ],
      verses: [
        {
          section: 1,
          n: 1,
          url: 'https://ganjoor.net/ferdousi/shahname/manoochehr/sh1',
          lines: ['منوچهر یک هفته با درد بود', 'دو چشمش پر آب و رخش زرد بود'],
        },
        {
          section: 1,
          n: 25,
          url: 'https://ganjoor.net/ferdousi/shahname/manoochehr/sh1',
          lines: ['همه پهلوانان روی زمین', 'منوچهر را خواندند آفرین'],
        },
      ],
      moreVerses: [
        {
          section: 1,
          n: 29,
          url: 'https://ganjoor.net/ferdousi/shahname/manoochehr/sh1',
          lines: ['جهان پهلوان سام بر پای خاست', 'چنین گفت کای خسرو داد راست'],
        },
      ],
    },
  ],
}
