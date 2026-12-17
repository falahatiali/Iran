/* The verses a greeting card can carry. Every line is copied, letter for letter, from the texts the site already
 * holds (Hafez and Khayyam from ganjoor-data, the Shahnameh from Ganjoor's Moscow-edition text); verses.test.ts reads
 * those files again and fails if one letter differs, so nothing here can drift into an invented or misquoted verse.
 * `ref` says where the verse sits in that data; `href` is its page on the site and `source` the page on Ganjoor. */
export type Occasion = 'yalda' | 'nowruz'
export type Poet = 'hafez' | 'ferdowsi' | 'khayyam'

export interface GreetingVerse {
  id: string
  poet: Poet
  /** two hemistichs, or the four lines of a quatrain */
  lines: readonly string[]
  /** «غزل ۱۶۶» */
  where: string
  href: string
  source: string
  occasions: readonly Occasion[]
  ref: { ghazal: number; bayt: number } | { story: string; poem: number; couplet: number } | { quatrain: number }
}

export const POET_NAME: Record<Poet, string> = { hafez: 'حافظ', ferdowsi: 'فردوسی', khayyam: 'خیام' }

export const VERSES: readonly GreetingVerse[] = [
  {id: 'hafez-232-3',poet: 'hafez',lines: ['صحبت حُکّام ظلمتِ شبِ یلداست','نور ز خورشید جوی بو که برآید'],where: 'غزل ۲۳۲',href: '/library/hafez/ghazal/232',source: 'https://ganjoor.net/hafez/ghazal/sh232',occasions: ['yalda'],ref: {ghazal: 232,bayt: 3}},
  {id: 'hafez-166-1',poet: 'hafez',lines: ['روزِ هجران و شبِ فُرقَتِ یار آخر شد','زدم این فال و گذشت اختر و کار آخر شد'],where: 'غزل ۱۶۶',href: '/library/hafez/ghazal/166',source: 'https://ganjoor.net/hafez/ghazal/sh166',occasions: ['yalda'],ref: {ghazal: 166,bayt: 1}},
  {id: 'hafez-166-4',poet: 'hafez',lines: ['صبحِ امّید که بُد معتکفِ پردهٔ غیب','گو برون آی که کارِ شبِ تار آخر شد'],where: 'غزل ۱۶۶',href: '/library/hafez/ghazal/166',source: 'https://ganjoor.net/hafez/ghazal/sh166',occasions: ['yalda'],ref: {ghazal: 166,bayt: 4}},
  {id: 'hafez-179-1',poet: 'hafez',lines: ['رسید مژده که ایّامِ غم نخواهد ماند','چنان نماند، چنین نیز هم نخواهد ماند'],where: 'غزل ۱۷۹',href: '/library/hafez/ghazal/179',source: 'https://ganjoor.net/hafez/ghazal/sh179',occasions: ['yalda','nowruz'],ref: {ghazal: 179,bayt: 1}},
  {id: 'hafez-115-1',poet: 'hafez',lines: ['درختِ دوستی بنشان که کامِ دل به بار آرد','نهالِ دشمنی بَرکَن که رنج بی‌شمار آرد'],where: 'غزل ۱۱۵',href: '/library/hafez/ghazal/115',source: 'https://ganjoor.net/hafez/ghazal/sh115',occasions: ['yalda','nowruz'],ref: {ghazal: 115,bayt: 1}},
  {id: 'hafez-115-3',poet: 'hafez',lines: ['شبِ صحبت غنیمت دان که بعد از روزگارِ ما','بسی گردش کُنَد گردون، بسی لیل و نهار آرد'],where: 'غزل ۱۱۵',href: '/library/hafez/ghazal/115',source: 'https://ganjoor.net/hafez/ghazal/sh115',occasions: ['yalda'],ref: {ghazal: 115,bayt: 3}},
  {id: 'hafez-288-5',poet: 'hafez',lines: ['شبِ صحبت غنیمت دان و دادِ خوشدلی بِسْتان','که مهتابی دل افروز است و طَرْفِ لاله زاری خوش'],where: 'غزل ۲۸۸',href: '/library/hafez/ghazal/288',source: 'https://ganjoor.net/hafez/ghazal/sh288',occasions: ['yalda'],ref: {ghazal: 288,bayt: 5}},
  {id: 'hafez-5-6',poet: 'hafez',lines: ['آسایشِ دو گیتی تفسیرِ این دو حرف است','با دوستان مُرُوَّت با دشمنان مُدارا'],where: 'غزل ۵',href: '/library/hafez/ghazal/5',source: 'https://ganjoor.net/hafez/ghazal/sh5',occasions: ['yalda','nowruz'],ref: {ghazal: 5,bayt: 6}},
  {id: 'hafez-11-3',poet: 'hafez',lines: ['هرگز نمیرد آن که دلش زنده شد به عشق','ثبت است بر جَریدهٔ عالم دوامِ ما'],where: 'غزل ۱۱',href: '/library/hafez/ghazal/11',source: 'https://ganjoor.net/hafez/ghazal/sh11',occasions: ['yalda','nowruz'],ref: {ghazal: 11,bayt: 3}},
  {id: 'hafez-331-4',poet: 'hafez',lines: ['برآی ای آفتابِ صبحِ امّید','که در دستِ شبِ هجران اسیرم'],where: 'غزل ۳۳۱',href: '/library/hafez/ghazal/331',source: 'https://ganjoor.net/hafez/ghazal/sh331',occasions: ['yalda'],ref: {ghazal: 331,bayt: 4}},
  {id: 'hafez-374-1',poet: 'hafez',lines: ['بیا تا گل برافشانیم و می در ساغر اندازیم','فلک را سقف بشکافیم و طرحی نو دراندازیم'],where: 'غزل ۳۷۴',href: '/library/hafez/ghazal/374',source: 'https://ganjoor.net/hafez/ghazal/sh374',occasions: ['yalda','nowruz'],ref: {ghazal: 374,bayt: 1}},
  {id: 'hafez-454-1',poet: 'hafez',lines: ['ز کوی یار می‌آید نسیمِ بادِ نوروزی','از این باد ار مدد خواهی، چراغِ دل برافروزی'],where: 'غزل ۴۵۴',href: '/library/hafez/ghazal/454',source: 'https://ganjoor.net/hafez/ghazal/sh454',occasions: ['nowruz'],ref: {ghazal: 454,bayt: 1}},
  {id: 'hafez-164-1',poet: 'hafez',lines: ['نفسِ بادِ صبا مُشک‌فشان خواهد شد','عالَمِ پیر دگرباره جوان خواهد شد'],where: 'غزل ۱۶۴',href: '/library/hafez/ghazal/164',source: 'https://ganjoor.net/hafez/ghazal/sh164',occasions: ['nowruz'],ref: {ghazal: 164,bayt: 1}},
  {id: 'hafez-456-1',poet: 'hafez',lines: ['نوبهار است در آن کوش که خوش‌دل باشی','که بسی گُل بدمد باز و تو در گِل باشی'],where: 'غزل ۴۵۶',href: '/library/hafez/ghazal/456',source: 'https://ganjoor.net/hafez/ghazal/sh456',occasions: ['nowruz'],ref: {ghazal: 456,bayt: 1}},
  {id: 'hafez-174-1',poet: 'hafez',lines: ['مژده ای دل که دگر بادِ صبا بازآمد','هدهد خوش‌خبر از طَرْفِ سبا بازآمد'],where: 'غزل ۱۷۴',href: '/library/hafez/ghazal/174',source: 'https://ganjoor.net/hafez/ghazal/sh174',occasions: ['nowruz'],ref: {ghazal: 174,bayt: 1}},
  {id: 'hafez-175-1',poet: 'hafez',lines: ['صبا به تهنیتِ پیرِ مِی‌فروش آمد','که موسمِ طرب و عیش و ناز و نوش آمد'],where: 'غزل ۱۷۵',href: '/library/hafez/ghazal/175',source: 'https://ganjoor.net/hafez/ghazal/sh175',occasions: ['nowruz'],ref: {ghazal: 175,bayt: 1}},
  {id: 'hafez-112-6',poet: 'hafez',lines: ['بعد از این دستِ من و دامنِ سرو و لبِ جوی','خاصه اکنون که صبا مژده فروردین داد'],where: 'غزل ۱۱۲',href: '/library/hafez/ghazal/112',source: 'https://ganjoor.net/hafez/ghazal/sh112',occasions: ['nowruz'],ref: {ghazal: 112,bayt: 6}},
  {id: 'hafez-239-1',poet: 'hafez',lines: ['رسید مژده که آمد بهار و سبزه دمید','وظیفه گر برسد، مصرفش گُل است و نَبید'],where: 'غزل ۲۳۹',href: '/library/hafez/ghazal/239',source: 'https://ganjoor.net/hafez/ghazal/sh239',occasions: ['nowruz'],ref: {ghazal: 239,bayt: 1}},
  {id: 'hafez-18-1',poet: 'hafez',lines: ['ساقیا آمدنِ عید مبارک بادت','وان مَواعید که کردی مَرَوَد از یادت'],where: 'غزل ۱۸',href: '/library/hafez/ghazal/18',source: 'https://ganjoor.net/hafez/ghazal/sh18',occasions: ['nowruz'],ref: {ghazal: 18,bayt: 1}},
  {id: 'ferdowsi-1586-18',poet: 'ferdowsi',lines: ['همه ساله بخت تو پیروز باد','شبان سیه بر تو نوروز باد'],where: 'شاهنامه، داستان رستم و اسفندیار',href: '/shahnameh/rostam-esfandiar',source: 'https://ganjoor.net/ferdousi/shahname/esfandyar/sh12',occasions: ['yalda','nowruz'],ref: {story: 'rostam-esfandiar',poem: 1586,couplet: 18}},
  {id: 'ferdowsi-1507-26',poet: 'ferdowsi',lines: ['دلم بر همه کام پیروز کرد','که بر من شب تیره نوروز کرد'],where: 'شاهنامه، داستان بیژن و منیژه',href: '/shahnameh/bizhan-manizheh',source: 'https://ganjoor.net/ferdousi/shahname/bizhan/sh1',occasions: ['yalda','nowruz'],ref: {story: 'bizhan-manizheh',poem: 1507,couplet: 26}},
  {id: 'ferdowsi-1342-52',poet: 'ferdowsi',lines: ['به جمشید بر گوهر افشاندند','مر آن روز را روز نو خواندند'],where: 'شاهنامه، جمشید',href: '/shahnameh/jamshid',source: 'https://ganjoor.net/ferdousi/shahname/jamshid/sh1',occasions: ['nowruz'],ref: {story: 'jamshid',poem: 1342,couplet: 52}},
  {id: 'ferdowsi-1342-53',poet: 'ferdowsi',lines: ['سر سال نو هرمز فرودین','بر آسوده از رنج روی زمین'],where: 'شاهنامه، جمشید',href: '/shahnameh/jamshid',source: 'https://ganjoor.net/ferdousi/shahname/jamshid/sh1',occasions: ['nowruz'],ref: {story: 'jamshid',poem: 1342,couplet: 53}},
  {id: 'khayyam-19',poet: 'khayyam',lines: ['بر چهرۀ گل نسیم نوروز خوش است','در صحن چمن روی دل‌افروز خوش است','از دی که گذشت هر چه گویی خوش نیست','خوش باش و ز دی مگو که امروز خوش است'],where: 'رباعی ۱۹ (تصحیح فروغی)',href: '/library/khayyam/foroughi',source: 'https://ganjoor.net/khayyam/robaee/sh19',occasions: ['nowruz'],ref: {quatrain: 19}},
]

export const verseById = (id: string): GreetingVerse | undefined => VERSES.find((v) => v.id === id)
export const versesFor = (o: Occasion): GreetingVerse[] => VERSES.filter((v) => v.occasions.includes(o))
