import type { StoryVisual } from '../storyVisuals'

export const bahramGurVisual: StoryVisual = {
  slug: 'bahram-gur',
  headingId: 'bahram-gur-visual-h',
  title: 'بهرام گور، گام به گام با تصویر',
  subtitle:
    'از بر تخت نشستن بهرام و پیمان ایرانیان تا بخشایش به پایمردی منذر، سوختن دیوان خراج، شکار گور و نامهٔ داد به مرزبانان، با بیت‌های خود فردوسی. نقل از گنجور، چاپ مسکو.',
  mapLabel: 'نقشهٔ داستان بهرام گور',
  panels: [
    {
      id: 'bg-throne',
      label: 'بر تخت نشستن',
      title: 'پیمان ایرانیان',
      summary:
        'بهرام گور بر تخت نشست و آفریننده را پرستش کرد. ایرانیان گفتند برای بندگی میان بسته‌اند و بر سرش گوهر افشاندند.',
      setting: 'بارگاه بهرام',
      characters: ['بهرام گور', 'ایرانیان'],
      images: [
        {
          id: '01',
          caption: 'بهرام گور بر تخت',
          alt: 'بهرام گور تاج‌دار بر تخت نشسته و بزرگان پیش او دست برآورده‌اند؛ تالاری با طاق و ستون.',
        },
      ],
      verses: [
        {
          section: 1,
          n: 1,
          url: 'https://ganjoor.net/ferdousi/shahname/bahgoor/sh1',
          lines: ['چو بر تخت بنشست بهرام گور', 'برو آفرین کرد بهرام و هور'],
        },
        {
          section: 1,
          n: 8,
          url: 'https://ganjoor.net/ferdousi/shahname/bahgoor/sh1',
          lines: ['زبان برگشادند ایرانیان', 'که بستیم ما بندگی را میان'],
        },
      ],
      moreVerses: [
        {
          section: 1,
          n: 9,
          url: 'https://ganjoor.net/ferdousi/shahname/bahgoor/sh1',
          lines: ['که این تاج بر شاه فرخنده باد', 'همیشه دل و بخت او زنده باد'],
        },
        {
          section: 1,
          n: 10,
          url: 'https://ganjoor.net/ferdousi/shahname/bahgoor/sh1',
          lines: ['وزان پس همه آفرین خواندند', 'همه بر سرش گوهر افشاندند'],
        },
      ],
    },
    {
      id: 'bg-pardon',
      label: 'بخشایش',
      title: 'پایمردی منذر',
      summary:
        'گروهی که از بهرام بیم داشتند از منذر خواستند نزد شاه خواهشگری کند. منذر شاه را نرم کرد و بهرام گناه آنان را بخشید.',
      setting: 'بارگاه بهرام',
      characters: ['بهرام گور', 'منذر', 'بزرگان'],
      images: [
        {
          id: '02',
          caption: 'منذر نزد بهرام',
          alt: 'مردی سپیدریش کنار تخت بهرام گور ایستاده و با او سخن می‌گوید؛ چند تن زانو زده‌اند.',
        },
      ],
      verses: [
        {
          section: 2,
          n: 3,
          url: 'https://ganjoor.net/ferdousi/shahname/bahgoor/sh2',
          lines: ['که خواهشگری کن به نزدیک شاه', 'ز کردار ما تا ببخشد گناه'],
        },
        {
          section: 2,
          n: 8,
          url: 'https://ganjoor.net/ferdousi/shahname/bahgoor/sh2',
          lines: ['ببخشید اگر چندشان بُد گناه', 'که با گوهر و دادگر بود شاه'],
        },
      ],
      moreVerses: [
        {
          section: 2,
          n: 7,
          url: 'https://ganjoor.net/ferdousi/shahname/bahgoor/sh2',
          lines: ['بشد منذر و شاه را کرد نرم', 'بگسترد پیشش سخنهای گرم'],
        },
      ],
    },
    {
      id: 'bg-taxes',
      label: 'بخشیدن خراج',
      title: 'سوختن دیوان',
      summary:
        'بهرام فرمود باقی خراج ایرانیان را ببخشند. دیوان را بر آتش نهادند و همهٔ شهر ایران بدو شاد گشت.',
      setting: 'دیوان شاهی',
      characters: ['بهرام گور', 'دبیران', 'مردم'],
      images: [
        {
          id: '03',
          caption: 'سوختن دیوان خراج',
          alt: 'بهرام گور ایستاده و به آتشی اشاره می‌کند که دبیران طومارها را در آن می‌اندازند؛ مردم گرد آمده‌اند.',
        },
      ],
      verses: [
        {
          section: 2,
          n: 31,
          url: 'https://ganjoor.net/ferdousi/shahname/bahgoor/sh2',
          lines: ['ز باقی که بد نزد ایرانیان', 'بفرمود تا بگسلد از میان'],
        },
        {
          section: 2,
          n: 35,
          url: 'https://ganjoor.net/ferdousi/shahname/bahgoor/sh2',
          lines: ['ببخشید و دیوان بر آتش نهاد', 'همه شهر ایران بدو گشت شاد'],
        },
      ],
      moreVerses: [
        {
          section: 2,
          n: 36,
          url: 'https://ganjoor.net/ferdousi/shahname/bahgoor/sh2',
          lines: ['چو آگاه شد زان سخن هرکسی', 'همی آفرین خواند هرکس بسی'],
        },
      ],
    },
    {
      id: 'bg-herald',
      label: 'منادی داد',
      title: 'آواز منادی بر درگاه',
      summary:
        'بهرام فرمود منادیگری بر در بایستد و زیردستان را از غم و گناه دور بخواند و بگوید بر کسی آفرین کنید که زمین را به داد آباد دارد.',
      setting: 'درگاه شاه',
      characters: ['منادی', 'مردم'],
      images: [
        {
          id: '06',
          caption: 'منادی داد',
          alt: 'مردی بر سکوی درگاه کاخ ایستاده و دست برافراشته برای انبوه مردم سخن می‌گوید.',
        },
      ],
      verses: [
        {
          section: 2,
          n: 46,
          url: 'https://ganjoor.net/ferdousi/shahname/bahgoor/sh2',
          lines: ['چو فرمانش آمد ز گیتی به جای', 'منادیگری کرد بر در به پای'],
        },
        {
          section: 2,
          n: 48,
          url: 'https://ganjoor.net/ferdousi/shahname/bahgoor/sh2',
          lines: ['وزین پس بران کس کنید آفرین', 'که از داد آباد دارد زمین'],
        },
      ],
      moreVerses: [
        {
          section: 2,
          n: 47,
          url: 'https://ganjoor.net/ferdousi/shahname/bahgoor/sh2',
          lines: ['که ای زیردستان بیدار شاه', 'ز غم دور باشید و دور از گناه'],
        },
        {
          section: 2,
          n: 55,
          url: 'https://ganjoor.net/ferdousi/shahname/bahgoor/sh2',
          lines: ['همه شهر ایران به گفتار اوی', 'برفتند شادان‌دل و تازه‌روی'],
        },
      ],
    },
    {
      id: 'bg-hunt',
      label: 'شکار گور',
      title: 'دو گور به یک تیر',
      summary:
        'بهرام به دشت شکار رفت و دشت را پر از گور دید. او تیری بر پشت گور نر زد و نر و ماده را به هم بدوخت و لشکر بر او آفرین خواند.',
      setting: 'دشت شکار',
      characters: ['بهرام گور', 'روزبه', 'سواران'],
      images: [
        {
          id: '04',
          caption: 'شکار گور',
          alt: 'بهرام گور سوار بر اسب در دشتی پر گل کمان کشیده و تیری به سوی دو گور رها کرده است؛ سواران از پی او می‌آیند.',
        },
      ],
      verses: [
        {
          section: 13,
          n: 9,
          url: 'https://ganjoor.net/ferdousi/shahname/bahgoor/sh13',
          lines: ['بزد تیر بر پشت آن گور نر', 'گذر کرد بر گور پیکان و پر'],
        },
        {
          section: 13,
          n: 10,
          url: 'https://ganjoor.net/ferdousi/shahname/bahgoor/sh13',
          lines: [
            'نر و ماده را هر دو بر هم بدوخت',
            'دل لشکر از زخم او بر فروخت',
          ],
        },
      ],
      moreVerses: [
        {
          section: 13,
          n: 1,
          url: 'https://ganjoor.net/ferdousi/shahname/bahgoor/sh13',
          lines: ['به هشتم بیامد به دشت شکار', 'خود و روزبه با سواری هزار'],
        },
        {
          section: 13,
          n: 11,
          url: 'https://ganjoor.net/ferdousi/shahname/bahgoor/sh13',
          lines: ['ز لشکر هرانکس که آن زخم دید', 'بران شهریار آفرین گسترید'],
        },
      ],
    },
    {
      id: 'bg-letter',
      label: 'نامهٔ داد',
      title: 'شادمانی جهان',
      summary:
        'نامهٔ داد بهرام به مرزبانان رسید و مردم گفتند سپاس یزدان که این جهاندار یزدان‌شناس است. زن و مرد و کودک به هامون شدند و جهان به رامش روی نهاد.',
      setting: 'راه‌ها و شهرها',
      characters: ['فرستادگان', 'مردم'],
      images: [
        {
          id: '05',
          caption: 'شادمانی مردم',
          alt: 'سواران و مردم در میدانی پیش کاخ گرد آمده‌اند و رامشگران می‌نوازند و مردم شادی می‌کنند.',
        },
      ],
      verses: [
        {
          section: 25,
          n: 47,
          url: 'https://ganjoor.net/ferdousi/shahname/bahgoor/sh25',
          lines: ['چو آن نامه آمد به هر کشوری', 'به هر نامداری و هر مهتری'],
        },
        {
          section: 25,
          n: 49,
          url: 'https://ganjoor.net/ferdousi/shahname/bahgoor/sh25',
          lines: [
            'زن و مرد و کودک به هامون شدند',
            'به هر کشور از خانه بیرون شدند',
          ],
        },
      ],
      moreVerses: [
        {
          section: 25,
          n: 46,
          url: 'https://ganjoor.net/ferdousi/shahname/bahgoor/sh25',
          lines: ['به هر سو نوند و سوار و هیون', 'همی رفت با نامهٔ رهنمون'],
        },
        {
          section: 25,
          n: 57,
          url: 'https://ganjoor.net/ferdousi/shahname/bahgoor/sh25',
          lines: ['جهانی به رامش نهادند روی', 'پرآواز میخواره شد شهر و کوی'],
        },
      ],
    },
  ],
}
