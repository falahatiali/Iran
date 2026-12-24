import type { StoryVisual } from '../storyVisuals'

export const rostamShaghadVisual: StoryVisual = {
  slug: 'rostam-shaghad',
  headingId: 'rostam-shaghad-visual-h',
  title: 'رستم و شغاد، گام به گام با تصویر',
  subtitle:
    'از زادن شغاد تا کین‌ستانی فرامرز، با بیت‌های خود فردوسی. نقل از گنجور، چاپ مسکو.',
  mapLabel: 'نقشهٔ داستان رستم و شغاد',
  panels: [
    {
      id: 'rs-birth',
      label: 'زادن شغاد',
      title: 'پیشگویی ستاره‌شناسان',
      summary:
        'کنیزکی در پردهٔ زال پسری زاد. ستاره‌شناسان گفتند این کودک چون به مردی رسد تخمهٔ سام را تباه کند. زال او را شغاد نامید.',
      setting: 'ایوان زال در زابلستان',
      characters: ['زال', 'شغاد نوزاد', 'ستاره‌شناسان'],
      images: [
        {
          id: '01',
          caption: 'زال و نوزاد شغاد',
          alt: 'زال سپیدموی نوزادی را در آغوش دارد و ستاره‌شناسان با زیج و طالع‌نامه گرد او ایستاده‌اند.',
        },
      ],
      verses: [
        {
          section: 2,
          n: 3,
          url: 'https://ganjoor.net/ferdousi/shahname/shqad/sh2',
          lines: ['کنیزک پسر زاد روزی یکی', 'که ازماه پیدا نبود اندکی'],
        },
        {
          section: 2,
          n: 12,
          url: 'https://ganjoor.net/ferdousi/shahname/shqad/sh2',
          lines: ['کند تخمهٔ سام نیرم تباه', 'شکست اندرآرد بدین دستگاه'],
        },
      ],
      moreVerses: [
        {
          section: 2,
          n: 10,
          url: 'https://ganjoor.net/ferdousi/shahname/shqad/sh2',
          lines: ['گرفتیم و جستیم راز سپهر', 'ندارد بدین کودک خرد مهر'],
        },
        {
          section: 2,
          n: 19,
          url: 'https://ganjoor.net/ferdousi/shahname/shqad/sh2',
          lines: ['بجز کام و آرام و خوبی مباد', 'ورا نام کرد آن سپهبد شغاد'],
        },
      ],
    },
    {
      id: 'rs-plot',
      label: 'توطئهٔ شغاد',
      title: 'رنجش شغاد و پیمان با شاه کابل',
      summary:
        'شاه کابل هر سال باژ به رستم می‌داد. شغاد که داماد او بود رنجید و با شاه کابل نهانی پیمان بست که رستم را به دام آورند.',
      setting: 'بزم شاه کابل',
      characters: ['شغاد', 'شاه کابل'],
      images: [
        {
          id: '02',
          caption: 'خشم شغاد در بزم',
          alt: 'شغاد جوان در بزم شاه کابل برآشفته برخاسته و شاه کابل با او سخن تند می‌گوید.',
        },
      ],
      verses: [
        {
          section: 2,
          n: 33,
          url: 'https://ganjoor.net/ferdousi/shahname/shqad/sh2',
          lines: ['چنین گفت با شاه کابل نهان', 'که من سیر گشتم ز کار جهان'],
        },
        {
          section: 2,
          n: 36,
          url: 'https://ganjoor.net/ferdousi/shahname/shqad/sh2',
          lines: ['بسازیم و او را به دام آوریم', 'به گیتی بدین کار نام آوریم'],
        },
      ],
      moreVerses: [
        {
          section: 2,
          n: 28,
          url: 'https://ganjoor.net/ferdousi/shahname/shqad/sh2',
          lines: [
            'چنان بد که هر سال یک چرم گاو',
            'ز کابل همی خواستی باژ و ساو',
          ],
        },
        {
          section: 2,
          n: 48,
          url: 'https://ganjoor.net/ferdousi/shahname/shqad/sh2',
          lines: ['تو نخچیرگاهی نگه کن به راه', 'بکن چاه چندی به نخچیرگاه'],
        },
        {
          section: 2,
          n: 49,
          url: 'https://ganjoor.net/ferdousi/shahname/shqad/sh2',
          lines: ['براندازهٔ رستم و رخش ساز', 'به بن در نشان تیغهای دراز'],
        },
      ],
    },
    {
      id: 'rs-pardon',
      label: 'پوزش ساختگی',
      title: 'پوزش شاه کابل',
      summary:
        'شاه کابل چاه‌ها کند و سرشان را با خاشاک پوشاند. سپس پیاده و برهنه‌پای پیش رستم آمد و پوزش خواست و رستم او را بخشید.',
      setting: 'راه کابل',
      characters: ['شاه کابل', 'رستم', 'رخش', 'شغاد'],
      images: [
        {
          id: '03',
          caption: 'پوزش شاه کابل',
          alt: 'شاه کابل برهنه‌پای بر خاک افتاده و از رستم که بر رخش نشسته پوزش می‌خواهد.',
        },
      ],
      verses: [
        {
          section: 3,
          n: 12,
          url: 'https://ganjoor.net/ferdousi/shahname/shqad/sh3',
          lines: ['دو رخ را به خاک سیه بر نهاد', 'همی کرد پوزش ز کار شغاد'],
        },
        {
          section: 3,
          n: 16,
          url: 'https://ganjoor.net/ferdousi/shahname/shqad/sh3',
          lines: ['ببخشید رستم گناه ورا', 'بیفزود زان پایگاه ورا'],
        },
      ],
      moreVerses: [
        {
          section: 3,
          n: 3,
          url: 'https://ganjoor.net/ferdousi/shahname/shqad/sh3',
          lines: ['سراسر همه دشت نخچیرگاه', 'همه چاه بد کنده در زیر راه'],
        },
        {
          section: 3,
          n: 5,
          url: 'https://ganjoor.net/ferdousi/shahname/shqad/sh3',
          lines: ['به خاشاک کرده سر چاه کور', 'که مردم ندیدی نه چشم ستور'],
        },
      ],
    },
    {
      id: 'rs-pit',
      label: 'چاه نخچیرگاه',
      title: 'فرو افتادن رستم و رخش',
      summary:
        'رخش بوی خاک کنده را شنید و رمید. رستم تازیانه زد و رخش میان دو چاه فرو شد. بن چاه پر از حربه و تیغ بود.',
      setting: 'نخچیرگاه کابل',
      characters: ['رستم', 'رخش', 'شغاد'],
      images: [
        {
          id: '04',
          caption: 'رمیدن رخش',
          alt: 'رخش خال‌دار در کنار چاه‌های پوشیده رم می‌کند و رستم تازیانه در دست دارد و شغاد کنار او سوار است.',
        },
      ],
      verses: [
        {
          section: 3,
          n: 36,
          url: 'https://ganjoor.net/ferdousi/shahname/shqad/sh3',
          lines: ['همی رخش زان خاک می‌یافت بوی', 'تن خویش را کرد چون گردگوی'],
        },
        {
          section: 3,
          n: 42,
          url: 'https://ganjoor.net/ferdousi/shahname/shqad/sh3',
          lines: ['دو پایش فروشد به یک چاهسار', 'نبد جای آویزش و کارزار'],
        },
      ],
      moreVerses: [
        {
          section: 3,
          n: 40,
          url: 'https://ganjoor.net/ferdousi/shahname/shqad/sh3',
          lines: ['یکی تازیانه برآورد نرم', 'بزد نیک دل رخش را کرد گرم'],
        },
        {
          section: 3,
          n: 43,
          url: 'https://ganjoor.net/ferdousi/shahname/shqad/sh3',
          lines: ['بن چاه پر حربه و تیغ تیز', 'نبد جای مردی و راه گریز'],
        },
      ],
    },
    {
      id: 'rs-plane',
      label: 'چنار',
      title: 'دوختن شغاد به چنار',
      summary:
        'رستم خود را از چاه بیرون کشید و دانست که این کار شغاد است. کمان خواست و شغاد را که پشت چنار پنهان شده بود با درخت به هم دوخت و جان داد.',
      setting: 'کنار چاه، پای چنار کهن',
      characters: ['رستم', 'شغاد'],
      images: [
        {
          id: '05',
          caption: 'تیر رستم بر شغاد',
          alt: 'رستم زخمی کنار چاه پر از تیغ کمان کشیده و تیرش از تنهٔ چنار کهن گذشته و به شغاد که پشت آن پنهان شده رسیده است.',
        },
      ],
      verses: [
        {
          section: 4,
          n: 25,
          url: 'https://ganjoor.net/ferdousi/shahname/shqad/sh4',
          lines: ['ز ترکش برآور کمان مرا', 'به کار آور آن ترجمان مرا'],
        },
        {
          section: 4,
          n: 37,
          url: 'https://ganjoor.net/ferdousi/shahname/shqad/sh4',
          lines: ['درخت و برادر بهم بر بدوخت', 'به هنگام رفتن دلش برفروخت'],
        },
      ],
      moreVerses: [
        {
          section: 4,
          n: 33,
          url: 'https://ganjoor.net/ferdousi/shahname/shqad/sh4',
          lines: ['برادر ز تیرش بترسید سخت', 'بیامد سپر کرد تن را درخت'],
        },
        {
          section: 4,
          n: 42,
          url: 'https://ganjoor.net/ferdousi/shahname/shqad/sh4',
          lines: ['بگفت این و جانش برآمد ز تن', 'برو زار و گریان شدند انجمن'],
        },
      ],
    },
    {
      id: 'rs-mourning',
      label: 'سوگ و دخمه',
      title: 'سوگ زال و دخمهٔ رستم',
      summary:
        'زال از مرگ رستم خاک بر سر ریخت و مویه کرد. فرامرز پیکر رستم و زواره و رخش را به زابل آورد و در باغ دخمه‌ای ساختند.',
      setting: 'زابلستان، راه کابل تا زابل',
      characters: ['زال', 'فرامرز', 'رستم'],
      images: [
        {
          id: '06',
          caption: 'سوگ زال',
          alt: 'زال سالخورده در سوگ رستم جامه دریده و خاک بر دوش می‌ریزد و سوگواران گرد اویند.',
        },
        {
          id: '07',
          caption: 'تشییع پیکر رستم',
          alt: 'مردم تابوت‌ها را بر دوش از کابل به زابل می‌برند و انبوه سوگواران در دو سوی راه ایستاده‌اند.',
        },
      ],
      verses: [
        {
          section: 5,
          n: 5,
          url: 'https://ganjoor.net/ferdousi/shahname/shqad/sh5',
          lines: ['همی ریخت زال از بر یال خاک', 'همی‌کرد روی و بر خویش چاک'],
        },
        {
          section: 5,
          n: 57,
          url: 'https://ganjoor.net/ferdousi/shahname/shqad/sh5',
          lines: [
            'به باغ اندرون دخمه‌ای ساختند',
            'سرش را به ابر اندر افراختند',
          ],
        },
      ],
      moreVerses: [
        {
          section: 5,
          n: 11,
          url: 'https://ganjoor.net/ferdousi/shahname/shqad/sh5',
          lines: ['که چون رستمی پیش بینم به خاک', 'به گفتار روباه گردد هلاک'],
        },
        {
          section: 5,
          n: 54,
          url: 'https://ganjoor.net/ferdousi/shahname/shqad/sh5',
          lines: ['بده روز و ده شب به زابل رسید', 'کسش بر زمین بر نهاده ندید'],
        },
      ],
    },
    {
      id: 'rs-revenge',
      label: 'کین فرامرز',
      title: 'کین‌ستانی فرامرز',
      summary:
        'فرامرز با سپاه به کابل رفت و شاه کابل را گرفتار کرد و در چاه آویخت. سپس آتشی چون کوه برافروخت و شغاد و چنار را سوخت.',
      setting: 'نخچیرگاه کابل',
      characters: ['فرامرز', 'شاه کابل', 'شغاد'],
      images: [
        {
          id: '08',
          caption: 'سوختن چنار',
          alt: 'فرامرز زره‌پوش در شب کنار آتش بزرگی ایستاده که چنار کهن را فرا گرفته است.',
        },
      ],
      verses: [
        {
          section: 6,
          n: 24,
          url: 'https://ganjoor.net/ferdousi/shahname/shqad/sh6',
          lines: ['ز چاه اندر آویختنش سرنگون', 'تنش پر ز خاک و دهن پر ز خون'],
        },
        {
          section: 6,
          n: 26,
          url: 'https://ganjoor.net/ferdousi/shahname/shqad/sh6',
          lines: ['به کردار کوه آتشی برفروخت', 'شغاد و چنار و زمین را بسوخت'],
        },
      ],
      moreVerses: [
        {
          section: 6,
          n: 4,
          url: 'https://ganjoor.net/ferdousi/shahname/shqad/sh6',
          lines: ['سپاهی ز زابل به کابل کشید', 'که خورشید گشت از جهان ناپدید'],
        },
        {
          section: 6,
          n: 14,
          url: 'https://ganjoor.net/ferdousi/shahname/shqad/sh6',
          lines: ['ز گرد سواران هوا تار شد', 'سپهدار کابل گرفتار شد'],
        },
      ],
    },
  ],
}
