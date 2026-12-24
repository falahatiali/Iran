import type { StoryVisual } from '../storyVisuals'

export const anushirvanVisual: StoryVisual = {
  slug: 'anushirvan',
  headingId: 'anushirvan-visual-h',
  title: 'انوشیروان، گام به گام با تصویر',
  subtitle:
    'از تاج‌گذاری انوشیروان و سخن او دربارهٔ داد و اصلاح خراج تا یافتن بزرگمهر در مرو و داستان شطرنج و نرد، با بیت‌های خود فردوسی. نقل از گنجور، چاپ مسکو.',
  mapLabel: 'نقشهٔ داستان انوشیروان',
  panels: [
    {
      id: 'an-coronation',
      label: 'تاج‌گذاری',
      title: 'سخن انوشیروان دربارهٔ داد',
      summary:
        'کسری بر تخت عاج نشست و تاج بر سر نهاد. او از دادار یاد کرد و گفت اگر شاه با داد و بخشایش باشد، جهان پر از خوبی و آسایش است.',
      setting: 'بارگاه کسری',
      characters: ['انوشیروان', 'نامداران'],
      images: [
        {
          id: '01',
          caption: 'انوشیروان بر تخت',
          alt: 'انوشیروان با تاج بر تخت نشسته و برای انبوه بزرگان سخن می‌گوید.',
        },
      ],
      verses: [
        {
          section: 1,
          n: 1,
          url: 'https://ganjoor.net/ferdousi/shahname/anooshirvan/sh1',
          lines: ['چو کسری نشست از بر تخت عاج', 'به سر برنهاد آن دل‌افروز تاج'],
        },
        {
          section: 1,
          n: 27,
          url: 'https://ganjoor.net/ferdousi/shahname/anooshirvan/sh1',
          lines: ['وگر شاه با داد و بخشایشست', 'جهان پر ز خوبی و آسایشست'],
        },
      ],
      moreVerses: [
        {
          section: 1,
          n: 3,
          url: 'https://ganjoor.net/ferdousi/shahname/anooshirvan/sh1',
          lines: ['سر نامداران زبان برگشاد', 'ز دادار نیکی دهش کرد یاد'],
        },
        {
          section: 1,
          n: 37,
          url: 'https://ganjoor.net/ferdousi/shahname/anooshirvan/sh1',
          lines: ['همه مردمی باید و راستی', 'نباید به کار اندرون کاستی'],
        },
      ],
    },
    {
      id: 'an-tax',
      label: 'اصلاح خراج',
      title: 'بخشیدن زمین و نهادن گزیت',
      summary:
        'انوشیروان زمین را بخشید و گزیت را بر یک درم نهاد. به کسی که تخم یا چارپا نداشت از گنج شاه می‌دادند و کسی بر کشاورز ستم نمی‌کرد.',
      setting: 'کشتزار و دیوان',
      characters: ['انوشیروان', 'مساحان', 'کشاورزان'],
      images: [
        {
          id: '02',
          caption: 'سنجش زمین و خراج',
          alt: 'مساحان با ریسمان زمین را اندازه می‌گیرند و دبیران می‌نویسند؛ کشاورزان و باغداران کنار باغ ایستاده‌اند.',
        },
      ],
      verses: [
        {
          section: 2,
          n: 20,
          url: 'https://ganjoor.net/ferdousi/shahname/anooshirvan/sh2',
          lines: ['همه پادشاهان شدند انجمن', 'زمین را ببخشید و برزد رسن'],
        },
        {
          section: 2,
          n: 21,
          url: 'https://ganjoor.net/ferdousi/shahname/anooshirvan/sh2',
          lines: ['گزیتی نهادند بر یک درم', 'گر ای دون که دهقان نباشد دژم'],
        },
      ],
      moreVerses: [
        {
          section: 2,
          n: 23,
          url: 'https://ganjoor.net/ferdousi/shahname/anooshirvan/sh2',
          lines: ['ز گنج شهنشاه برداشتی', 'وگرنه زمین خوار بگذاشتی'],
        },
        {
          section: 2,
          n: 31,
          url: 'https://ganjoor.net/ferdousi/shahname/anooshirvan/sh2',
          lines: ['کسی بر کدیور نکردی ستم', 'به سالی به سه بهره بود این درم'],
        },
      ],
    },
    {
      id: 'an-bozorgmehr',
      label: 'بزرگمهر در مرو',
      title: 'کودکی پژوهنده',
      summary:
        'آزادسرو به مرو رفت و کودکی را دید که بزرگمهر خوانده می‌شد و دل به دفتر داشت. کودک گفت گزاردن خواب شاه کار اوست.',
      setting: 'دبستان مرو',
      characters: ['آزادسرو', 'بزرگمهر', 'استاد'],
      images: [
        {
          id: '03',
          caption: 'بزرگمهر در دبستان مرو',
          alt: 'کودکی در میان کودکان نشسته و مردی با آموزگار سخن می‌گوید؛ سواری از درگاه به درون می‌نگرد.',
        },
      ],
      verses: [
        {
          section: 32,
          n: 5,
          url: 'https://ganjoor.net/ferdousi/shahname/anooshirvan/sh32',
          lines: ['همی‌خواندندیش بوزرجمهر', 'نهاده بران دفتر از مهر چهر'],
        },
        {
          section: 32,
          n: 9,
          url: 'https://ganjoor.net/ferdousi/shahname/anooshirvan/sh32',
          lines: ['باستاد گفت این شکارمنست', 'گزاریدن خواب کارمنست'],
        },
      ],
      moreVerses: [
        {
          section: 32,
          n: 1,
          url: 'https://ganjoor.net/ferdousi/shahname/anooshirvan/sh32',
          lines: ['یکی از ردان نامش آزادسرو', 'ز درگاه کسری بیامد به مرو'],
        },
        {
          section: 32,
          n: 13,
          url: 'https://ganjoor.net/ferdousi/shahname/anooshirvan/sh32',
          lines: ['نگویم من این گفت جز پیش شاه', 'بدانگه که بنشاندم پیش گاه'],
        },
      ],
    },
    {
      id: 'an-chess',
      label: 'شطرنج هند',
      title: 'آوردن شطرنج به بارگاه',
      summary:
        'فرستادهٔ رای هند با پیل و چتر به بارگاه کسری آمد و تخت شطرنج را پیش شاه نهاد. رای هند پیمان کرده بود که اگر دانایان ایران راه این بازی را بیابند، باژ و ساو بفرستد.',
      setting: 'بارگاه کسری در تیسفون',
      characters: ['انوشیروان', 'فرستادهٔ رای هند', 'بزرگان'],
      images: [
        {
          id: '04',
          caption: 'فرستادهٔ هند و تخت شطرنج',
          alt: 'فرستادهٔ هندی با جامهٔ زربفت و دستار، تخت شطرنج و مهره‌های عاج و آبنوس را پیش تخت انوشیروان می‌نهد؛ پیلان آراسته و صندوق‌های هدیه در ایوان دیده می‌شوند.',
        },
      ],
      verses: [
        {
          section: 63,
          n: 19,
          url: 'https://ganjoor.net/ferdousi/shahname/anooshirvan/sh63',
          lines: ['یکی تخت شطرنج کرده به رنج', 'تهی کرده از رنج شطرنج گنج'],
        },
        {
          section: 63,
          n: 31,
          url: 'https://ganjoor.net/ferdousi/shahname/anooshirvan/sh63',
          lines: ['نهادند شطرنج نزدیک شاه', 'به مهره درون کرد چندی نگاه'],
        },
      ],
      moreVerses: [
        {
          section: 63,
          n: 5,
          url: 'https://ganjoor.net/ferdousi/shahname/anooshirvan/sh63',
          lines: ['که آمد فرستادهٔ شاه هند', 'ابا پیل و چتر و سواران سند'],
        },
        {
          section: 63,
          n: 24,
          url: 'https://ganjoor.net/ferdousi/shahname/anooshirvan/sh63',
          lines: ['پیاده بدانند و پیل و سپاه', 'رخ واسب و رفتار فرزین و شاه'],
        },
      ],
    },
    {
      id: 'an-chess-solved',
      label: 'گشودن شطرنج',
      title: 'بزرگمهر راه بازی را می‌نماید',
      summary:
        'بزرگمهر یک روز و یک شب اندیشید و راه بازی شطرنج را یافت. چون سپاه شطرنج را پیش شاه و فرستاده بیاراست، همهٔ انجمن در شگفتی ماندند و فرستادهٔ هند اندوهگین شد.',
      setting: 'بارگاه کسری',
      characters: ['بزرگمهر', 'انوشیروان', 'فرستادهٔ رای هند', 'موبدان'],
      images: [
        {
          id: '05',
          caption: 'بزرگمهر و شطرنج',
          alt: 'بزرگمهر کنار تخت شطرنج نشسته و مهره‌ای را جابه‌جا می‌کند؛ انوشیروان از تخت می‌نگرد و فرستادهٔ هند با دست بر چانه شگفت‌زده ایستاده است.',
        },
      ],
      verses: [
        {
          section: 63,
          n: 72,
          url: 'https://ganjoor.net/ferdousi/shahname/anooshirvan/sh63',
          lines: ['بیاراست دانا یکی رزمگاه', 'به قلب اندرون ساخته جای شاه'],
        },
        {
          section: 63,
          n: 77,
          url: 'https://ganjoor.net/ferdousi/shahname/anooshirvan/sh63',
          lines: ['چو بوزرجمهر آن سپه را براند', 'همه انجمن درشگفتی بماند'],
        },
      ],
      moreVerses: [
        {
          section: 63,
          n: 51,
          url: 'https://ganjoor.net/ferdousi/shahname/anooshirvan/sh63',
          lines: [
            'به یک روز و یک شب چو بازیش یافت',
            'از ایوان سوی شاه ایران شتافت',
          ],
        },
        {
          section: 63,
          n: 78,
          url: 'https://ganjoor.net/ferdousi/shahname/anooshirvan/sh63',
          lines: ['غمی شد فرستادهٔ هند سخت', 'بماند اندر آن کار هشیار بخت'],
        },
      ],
    },
    {
      id: 'an-nard',
      label: 'نهادن نرد',
      title: 'نرد بزرگمهر و پاسخ به هند',
      summary:
        'بزرگمهر به اندیشه نرد را بر تخت نهاد و دو مهره از عاج ساخت. کسری نرد را به جای شطرنج نهاد و با کاروان و نامه به نزد رای هند فرستاد تا دانایان هند آن را بگشایند.',
      setting: 'ایوان کسری و کاروان',
      characters: ['بزرگمهر', 'انوشیروان', 'ساروانان'],
      images: [
        {
          id: '06',
          caption: 'بزرگمهر و ساختن نرد',
          alt: 'بزرگمهر با کلاه بلند کنار تختهٔ نرد چوبی و مهره‌ها و تاس‌ها نشسته است؛ انوشیروان بر تخت نشسته و شتران بارکش در ایوان برای رفتن به هند آماده‌اند.',
        },
      ],
      verses: [
        {
          section: 63,
          n: 87,
          url: 'https://ganjoor.net/ferdousi/shahname/anooshirvan/sh63',
          lines: ['خرد بادل روشن انباز کرد', 'به اندیشه بنهاد برتخت نرد'],
        },
        {
          section: 63,
          n: 117,
          url: 'https://ganjoor.net/ferdousi/shahname/anooshirvan/sh63',
          lines: ['نهادیم برجای شطرنج نرد', 'کنون تا به بازی که آرد نبرد'],
        },
      ],
      moreVerses: [
        {
          section: 63,
          n: 88,
          url: 'https://ganjoor.net/ferdousi/shahname/anooshirvan/sh63',
          lines: ['دومهره بفرمود کردن ز عاج', 'همه پیکر عاج همرنگ ساج'],
        },
        {
          section: 63,
          n: 125,
          url: 'https://ganjoor.net/ferdousi/shahname/anooshirvan/sh63',
          lines: ['ابا بار با نامه وتخت نرد', 'دلش پر ز بازار ننگ ونبرد'],
        },
      ],
    },
  ],
}
