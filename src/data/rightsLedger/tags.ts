/* «دفتر حق»: the site's reading of rows that already exist in the doors (liberty, law, ownership, taxes,
 * concessions). The date, the sentence, the citations and the link all come from the door entry itself; this file
 * holds only the interpretation: which themes the row touches, whether it widened or narrowed an ordinary owner's or
 * person's rights, and a one-line reason that restates what the entry already says. Rows whose entry gives no
 * direction on its face (a treaty between states, a note on how courts were arranged) are left out on purpose. */
export type Dir = 'open' | 'narrow' | 'mixed'
export type Theme = 'property' | 'tax' | 'justice' | 'person' | 'trade'
export const THEMES: Record<Theme, string> = { property: 'ملک', tax: 'مالیات', justice: 'دادرسی', person: 'تن و جان', trade: 'بازرگانی' }
export const DIRS: Record<Dir, { label: string; sign: 1 | -1 | 0 }> = {
  open: { label: 'گشوده‌تر', sign: 1 },
  narrow: { label: 'تنگ‌تر', sign: -1 },
  mixed: { label: 'دوپهلو', sign: 0 },
}
export interface Tag { door: string; slug: string; dir: Dir; themes: readonly Theme[]; why: string }

export const TAGS: readonly Tag[] = [
  { door: 'liberty', slug: 'cyrus-babylon', dir: 'open', themes: ['property', 'person'], why: 'پرستشگاه‌ها و کوچانده‌شدگان به جایشان بازگشتند.' },
  { door: 'liberty', slug: 'persepolis-wages', dir: 'mixed', themes: ['trade'], why: 'بخشی از کار با دستمزد و جیره انجام می‌شد؛ بخش دیگر را سند روشن نمی‌کند.' },
  { door: 'liberty', slug: 'sasanian-faiths', dir: 'mixed', themes: ['person'], why: 'آزادی دین در یک دوره بود و در دورهٔ دیگر زندان و سرکوب؛ به خواست حاکم بسته بود.' },
  { door: 'liberty', slug: 'tobacco-protest', dir: 'open', themes: ['trade', 'property'], why: 'مردم جلوی امتیاز انحصار ایستادند و آن لغو شد.' },
  { door: 'liberty', slug: 'mashruteh-rights', dir: 'open', themes: ['property', 'person', 'justice'], why: 'ایمنی جان و مال برای نخستین بار در قانون نوشته شد.' },
  { door: 'liberty', slug: 'registration-1310', dir: 'open', themes: ['property'], why: 'مالکیت به سند رسمی ثبت‌شده پیوند خورد.' },
  { door: 'liberty', slug: 'unveiling-1314', dir: 'mixed', themes: ['person'], why: 'آموزش و کار زنان گشایش بود، ولی انتخاب پوشش گرفته شد؛ در ۱۳۲۰ اجبار برداشته شد.' },
  { door: 'liberty', slug: 'open-press-1320s', dir: 'open', themes: ['person'], why: 'پس از برداشته‌شدن بند، روزنامه و حزب پدید آمد.' },
  { door: 'law', slug: 'darius-egyptian-law', dir: 'open', themes: ['justice'], why: 'قانون محلی نوشته و نگه داشته شد.' },
  { door: 'law', slug: 'fundamental-law-1906', dir: 'open', themes: ['justice'], why: 'مجلس و حق وضع قانون در قانون اساسی آمد.' },
  { door: 'law', slug: 'supplement-1907', dir: 'open', themes: ['property', 'person', 'justice'], why: 'برابری شهروندان و حق دارایی و جان نوشته شد.' },
  { door: 'law', slug: 'adliyeh-1928', dir: 'open', themes: ['justice', 'trade'], why: 'دادگاه‌ها و قانون‌ها نو شد و حق قضاوت کنسولی بیگانگان لغو شد.' },
  { door: 'ownership', slug: 'achaemenid-land-and-credit', dir: 'mixed', themes: ['property', 'trade'], why: 'قرارداد و شاهد و مهر در اسناد هست، ولی بخش بزرگی از زمین‌ها «زمین خدمت» بود.' },
  { door: 'ownership', slug: 'sasanian-law-and-tax', dir: 'open', themes: ['property', 'tax', 'justice'], why: 'قرارداد و ارث در رأی‌های دادگاهی نوشته می‌شد و مالیات ثابت شد.' },
  { door: 'ownership', slug: 'dehqans-and-iqta', dir: 'mixed', themes: ['property', 'tax'], why: 'دهقانان زمین‌دار ماندند، ولی اقطاع حق مالیات بود نه مالکیت.' },
  { door: 'ownership', slug: 'waqf-rabe-rashidi', dir: 'mixed', themes: ['property'], why: 'وقف راهی برای دورکردن دارایی از دست حاکم بود، هرچند همیشه امن نبود.' },
  { door: 'ownership', slug: 'qajar-concessions', dir: 'mixed', themes: ['trade', 'property'], why: 'امتیازها به بیگانگان رفت؛ برخی با اعتراض لغو شد.' },
  { door: 'ownership', slug: 'constitution-article-15', dir: 'open', themes: ['property'], why: 'ملک جز با حکم شرع و بهای عادلانه گرفته نمی‌شد؛ اجرا همیشه با مشکل روبه‌رو بود.' },
  { door: 'ownership', slug: 'civil-code-article-30', dir: 'open', themes: ['property'], why: 'حق تصرف مالک در قانون نوشته شد، مگر آنجا که قانون استثنا کند.' },
  { door: 'ownership', slug: 'land-reform-1962', dir: 'mixed', themes: ['property'], why: 'زمین‌های بزرگ میان کشاورزان بخش شد؛ نتیجه‌اش هنوز موضوع بحث است.' },
  { door: 'taxes', slug: 'achaemenid-tribute', dir: 'open', themes: ['tax'], why: 'برای هر ساتراپی میزان معین نوشته می‌شد.' },
  { door: 'taxes', slug: 'khosrow-survey', dir: 'open', themes: ['tax', 'property'], why: 'مالیات ثابت شد، به‌جای برآورد هر سال.' },
  { door: 'taxes', slug: 'kharaj-jizya', dir: 'narrow', themes: ['tax', 'person'], why: 'بر زمین خراج و بر غیرمسلمانان جزیه بسته شد.' },
  { door: 'taxes', slug: 'iqta-nizam', dir: 'narrow', themes: ['tax', 'property'], why: 'حق گرفتن مالیات بدون مالکیت زمین؛ نظام‌الملک از آزار کشاورزان هشدار داد.' },
  { door: 'taxes', slug: 'ghazan-reforms', dir: 'open', themes: ['tax'], why: 'کوشید دریافت‌های خودسرانه را متوقف و مالیات را با دفتر بگیرد.' },
  { door: 'taxes', slug: 'qajar-tax-farming', dir: 'narrow', themes: ['tax'], why: 'هرچه مأمور بیشتر می‌گرفت، سود خودش بود.' },
  { door: 'taxes', slug: 'customs-belgians', dir: 'narrow', themes: ['tax', 'trade'], why: 'درآمد گمرک وثیقهٔ وام‌های روسی شد.' },
  { door: 'concessions', slug: 'reuter-1872', dir: 'mixed', themes: ['trade'], why: 'امتیازی بسیار گسترده به بیگانه داده شد و یک سال بعد لغو شد.' },
  { door: 'concessions', slug: 'tobacco-1890', dir: 'narrow', themes: ['trade'], why: 'انحصار تنباکو به یک بیگانه رسید؛ مردم با تحریم لغوش کردند.' },
  { door: 'concessions', slug: 'darcy-1901', dir: 'mixed', themes: ['trade', 'property'], why: 'امتیاز شصت‌ساله برای بیشتر ایران؛ ساختار شفاف و بازنگری‌پذیر نبود.' },
  { door: 'concessions', slug: 'nationalization-1951', dir: 'mixed', themes: ['property', 'trade'], why: 'مجلس صنعت نفت را ملی کرد؛ حق مالکیت بر منابع و حق قرارداد منصفانه هر دو مطرح بود.' },
  { door: 'concessions', slug: 'capitulations', dir: 'narrow', themes: ['justice', 'trade'], why: 'بیگانگان به محاکم کنسولی خود سپرده شدند؛ در ۱۳۰۷ این حق لغو شد.' },
]
