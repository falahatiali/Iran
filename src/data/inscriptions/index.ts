/* «سنگ‌نبشته‌ها»: سندهای نوشتهٔ بزرگ ایران باستان. اینجا فقط معرفی و چکیده است، با نام و جا و زمان و زبان؛ متن کامل و
 * برگردان را نمی‌آوریم مگر پروانهٔ آزاد برگردان دیده شده باشد. هر ردیف مرجع علمی دارد که می‌توان متن را از آن خواند.
 * چکیده را با دقت از چاپ‌های علمی نوشته‌ایم و عبارتِ بی‌منبع از زبان شاه نمی‌آوریم. */
export interface Inscription {
  slug: string
  name: string
  /** the siglum scholars use, when there is one */
  siglum?: string
  where: string
  when: string
  who: string
  languages: string
  text: string[]
  /** a point scholars still argue about */
  debate?: string
  /** «نگاه ما»: a short reading of the site's own, kept apart */
  ours?: string
  see: { href: string; label: string }[]
  refs: string[]
}

export const INSCRIPTIONS: readonly Inscription[] = [
  {
    slug: 'bisotun', name: 'سنگ‌نبشتهٔ بیستون', siglum: 'DB', where: 'بیستون، کرمانشاه', when: 'حدود ۵۲۰ پ.م.', who: 'داریوش بزرگ',
    languages: 'پارسی باستان، ایلامی، بابلی',
    text: [
      'داریوش در این سنگ‌نبشته می‌گوید چگونه پس از مرگ کمبوجیه بر تخت نشست: گئوماته را، که به گفتهٔ او خود را بردیا خوانده بود، از میان برداشت و به گفتهٔ خودش در یک سال و در نوزده نبرد نُه پادشاه شورشی را شکست داد.',
      'کتیبه شاه را در برابر اهورامزدا نشان می‌دهد و یادآوری می‌کند شورشیان دروغ‌گو بودند. نگارهٔ بالای متن داریوش را با شورشیان بسته‌شده نشان می‌دهد.',
      'متن پارسی باستان آن در سدهٔ نوزدهم میلادی نخست خوانده شد و کلید خواندن متن ایلامی و بابلی هم شد.',
    ],
    debate: 'پژوهشگران دربارهٔ اینکه بردیا واقعاً برادر کمبوجیه بود یا شاهی دروغین، همداستان نیستند. روایت داریوش تنها روایت کتیبه است.',
    see: [{ href: '/place/bisotun', label: 'صفحهٔ بیستون' }, { href: '/king/darius-i', label: 'داریوش بزرگ' }, { href: '/heritage/bisotun', label: 'بیستون در میراث جهانی' }],
    refs: ['Kent, Old Persian: Grammar, Texts, Lexicon (1953)', 'Schmitt, Die altpersischen Inschriften der Achaimeniden (2009)'],
  },
  {
    slug: 'cyrus-cylinder', name: 'استوانهٔ کوروش', where: 'بابل؛ اکنون در موزهٔ بریتانیا (BM 90920)', when: 'پس از ۵۳۹ پ.م.', who: 'کوروش بزرگ',
    languages: 'بابلی (خط میخی)',
    text: [
      'استوانه‌ای گلین که پس از گشودن بابل نوشته شده است. کوروش خود را شاه بابل می‌خواند و کار پیشین نبونید را نکوهش می‌کند.',
      'از بازگرداندن ایزدان به نیایشگاه‌هایشان و بازگشت مردمان به شهرهای خود سخن می‌گوید و از بازسازی خانه‌ها.',
    ],
    see: [{ href: '/cylinder', label: 'صفحهٔ استوانهٔ کوروش' }, { href: '/king/cyrus-ii', label: 'کوروش بزرگ' }],
    refs: ['موزهٔ بریتانیا، BM 90920', 'Finkel (ed.), The Cyrus Cylinder (2013)'],
  },
  {
    slug: 'pasargadae', name: 'کتیبهٔ «من کوروش‌ام» در پاسارگاد', siglum: 'CMa، CMb، CMc', where: 'پاسارگاد، فارس', when: 'سدهٔ ششم پ.م.', who: 'نام کوروش',
    languages: 'پارسی باستان، ایلامی، بابلی',
    text: [
      'بر چند ستون و جرز کاخ‌های پاسارگاد جمله‌ای کوتاه به سه زبان آمده که شاه را کوروش هخامنشی می‌نامد.',
    ],
    debate: 'پژوهشگران دربارهٔ اینکه این کتیبه‌ها را خود کوروش فرمان داد یا در زمان داریوش افزودند، همداستان نیستند.',
    see: [{ href: '/heritage/pasargadae', label: 'پاسارگاد' }, { href: '/king/cyrus-ii', label: 'کوروش بزرگ' }],
    refs: ['Schmitt, Die altpersischen Inschriften der Achaimeniden (2009)'],
  },
  {
    slug: 'susa-charter', name: 'منشور بنای کاخ شوش', siglum: 'DSf', where: 'شوش، خوزستان', when: 'اواخر سدهٔ ششم پ.م.', who: 'داریوش بزرگ',
    languages: 'پارسی باستان، ایلامی، بابلی',
    text: [
      'داریوش در این منشور ساختن کاخ شوش را شرح می‌دهد: گود کردن زمین، ریختن خاک، ساختن خشت و آوردن مصالح.',
      'مصالح از سرزمین‌های گوناگون شاهنشاهی آمد: سرو از لبنان، زر از ساردیس و باکتریا، لاجورد و عقیق از سغد، فیروزه از خوارزم، نقره و آبنوس از مصر و عاج از حبشه، هند و ارخوزیا.',
      'استادان هم از چند سرزمین بودند: خشت‌زنان بابلی، سنگ‌تراشان ایونی و ساردی، و زرگران ماد و مصری.',
    ],
    ours: 'کتیبه می‌گوید چه آوردند و از کجا، ولی چگونگی پرداخت به کارگران را نمی‌گوید. آن را باید از لوح‌های بایگانی تخت‌جمشید خواند.',
    see: [{ href: '/archives', label: 'بایگانی تخت‌جمشید' }, { href: '/heritage/susa', label: 'شوش' }, { href: '/king/darius-i', label: 'داریوش بزرگ' }],
    refs: ['Schmitt, Die altpersischen Inschriften der Achaimeniden (2009)', 'Kent, Old Persian (1953)'],
  },
  {
    slug: 'naqsh-e-rustam', name: 'کتیبه‌های آرامگاه داریوش در نقش رستم', siglum: 'DNa، DNb', where: 'نقش رستم، فارس', when: 'پیش از ۴۸۶ پ.م.', who: 'داریوش بزرگ',
    languages: 'پارسی باستان، ایلامی، بابلی',
    text: [
      'بر آرامگاه داریوش دو کتیبه هست. در یکی او خود را معرفی می‌کند و فهرست سرزمین‌هایی را می‌آورد که شاهنشاهی را می‌سازند.',
      'در دیگری، توصیفی از خود دارد: آنچه خود را می‌داند، چه می‌تواند و چگونه می‌اندیشد.',
    ],
    see: [{ href: '/king/darius-i', label: 'داریوش بزرگ' }, { href: '/dynasty/achaemenids', label: 'هخامنشیان' }],
    refs: ['Schmitt, Die altpersischen Inschriften der Achaimeniden (2009)'],
  },
  {
    slug: 'ganj-nameh', name: 'گنج‌نامه', where: 'کوه الوند، همدان', when: 'سدهٔ پنجم پ.م.', who: 'داریوش و خشایارشا',
    languages: 'پارسی باستان، ایلامی، بابلی',
    text: [
      'دو لوح سنگی بر دامنهٔ الوند، یکی از داریوش و یکی از خشایارشا. هر کدام اهورامزدا را می‌ستاید و شاه را نام می‌برد.',
    ],
    see: [{ href: '/heritage/hegmataneh', label: 'هگمتانه' }, { href: '/king/xerxes-i', label: 'خشایارشا' }],
    refs: ['Schmitt, Die altpersischen Inschriften der Achaimeniden (2009)'],
  },
  {
    slug: 'xerxes-daiva', name: 'کتیبهٔ دیوان خشایارشا', siglum: 'XPh', where: 'تخت‌جمشید، فارس', when: 'سدهٔ پنجم پ.م.', who: 'خشایارشا',
    languages: 'پارسی باستان، ایلامی، بابلی',
    text: [
      'خشایارشا می‌گوید در یکی از سرزمین‌ها جایگاه پرستش «دیو»ها بود؛ فرمان داد ویرانش کنند و اهورامزدا را بپرستند.',
    ],
    debate: 'کدام سرزمین و چه جایگاهی مقصود بوده و «دیو» در اینجا یعنی چه، میان پژوهشگران بحث است.',
    see: [{ href: '/king/xerxes-i', label: 'خشایارشا' }],
    refs: ['Schmitt, Die altpersischen Inschriften der Achaimeniden (2009)'],
  },
  {
    slug: 'persepolis-tablets', name: 'لوح‌های بایگانی تخت‌جمشید', siglum: 'PF', where: 'تخت‌جمشید، فارس', when: 'حدود ۵۰۹ تا ۴۹۳ پ.م.', who: 'کارگزاران داریوش بزرگ',
    languages: 'ایلامی (بیشتر)، آرامی و دیگر',
    text: [
      'هزاران لوح گلی از دفترهای حساب: جیره‌های جو، شراب و گوسفند، پرداخت به کارگران و فرمان‌های سفر.',
      'این لوح‌ها تاریخ روزمرهٔ کار و مزد در شاهنشاهی هخامنشی را نشان می‌دهند.',
    ],
    see: [{ href: '/archives', label: 'بایگانی تخت‌جمشید' }, { href: '/women/persepolis-women', label: 'زنان کارگر تخت‌جمشید' }],
    refs: ['Hallock, Persepolis Fortification Tablets (1969)', 'Oriental Institute, Persepolis Fortification Archive Project'],
  },
  {
    slug: 'shapur-kaba', name: 'سنگ‌نبشتهٔ شاپور یکم در کعبهٔ زردشت', siglum: 'ŠKZ', where: 'نقش رستم، فارس', when: 'حدود ۲۶۰ میلادی', who: 'شاپور یکم',
    languages: 'پارسی میانه، پارتی، یونانی',
    text: [
      'شاپور یکم در این کتیبه کارنامهٔ خود را می‌نویسد: تبار خود را می‌گوید و جنگ‌هایش را با سه امپراتور روم، گردیان سوم، فیلیپ عرب و والریان، یکی پس از دیگری می‌شمارد. بنا بر کتیبه، والریان اسیر شد.',
      'نامیدن شهرها و سرزمین‌های شاهنشاهی ساسانی هم در آن آمده است.',
    ],
    see: [{ href: '/king/shapur-i', label: 'شاپور یکم' }, { href: '/dynasty/sasanians', label: 'ساسانیان' }],
    refs: ['Huyse, Die dreisprachige Inschrift Šābuhrs I. an der Kaʿba-i Zardušt (1999)'],
  },
  {
    slug: 'kerdir', name: 'کتیبه‌های کرتیر', siglum: 'KKZ، KNRm', where: 'کعبهٔ زردشت و نقش رجب، فارس', when: 'پایان سدهٔ سوم میلادی', who: 'کرتیر، موبد بزرگ',
    languages: 'پارسی میانه',
    text: [
      'کرتیر موبد بزرگ ساسانی بود. در کتیبه‌هایش از جایگاه خود در دورهٔ چند شاه می‌گوید و از کارهایی که برای گسترش آیین زرتشتی و نگه‌داشتن آتشکده‌ها کرد.',
      'از پیروان دین‌های دیگر هم نام می‌برد و می‌گوید با آنان چه کرد.',
    ],
    debate: 'پژوهشگران بر سر اینکه کتیبه‌های کرتیر تا چه اندازه آزار دین‌های دیگر را در عمل نشان می‌دهد یا لاف خود اوست، همداستان نیستند.',
    see: [{ href: '/dynasty/sasanians', label: 'ساسانیان' }],
    refs: ['MacKenzie, Kerdir’s inscription (1989)', 'Gignoux, Les quatre inscriptions du mage Kirdīr (1991)'],
  },
]

export const inscriptionBySlug = (slug: string) => INSCRIPTIONS.find((i) => i.slug === slug)
