/* «راستش را بگو»: famous sentences attributed to people of Iran's past, each checked against sources we could read.
 * One entry = the sentence as it circulates (with variants), who it is attributed to, one of four verdicts, the
 * earliest source located, what the sources say, the sources, and (for poets) what was searched. Rules in docs/rasti.md:
 *  - «مستند»: the named source has this sentence, or the same words with another spelling or order.
 *  - «تحریف‌شده»: the source has it, but a word or the meaning was changed.
 *  - «انتساب نادرست»: it is by someone else, and a source says so.
 *  - «سند کافی پیدا نشد»: we looked where we say we looked and did not find it. This is not a claim that it is false.
 * A negative verdict about an ancient figure needs a published scholar who says so; searching alone never gives one. */
export type Verdict = 'documented' | 'distorted' | 'misattributed' | 'insufficient'

export const VERDICTS: Record<Verdict, { label: string; means: string }> = {
  documented: { label: 'مستند', means: 'در منبعی که نام برده‌ایم همین جمله یا همین واژه‌ها آمده است.' },
  distorted: { label: 'تحریف‌شده', means: 'اصلش در منبع هست، ولی واژه‌ای یا معنایی را عوض کرده‌اند.' },
  misattributed: { label: 'انتساب نادرست', means: 'از کس دیگری است و منبعی این را می‌گوید.' },
  insufficient: { label: 'سند کافی پیدا نشد', means: 'همان جایی را که نوشته‌ایم گشتیم و نیافتیم. این گفتن نیست که دروغ است.' },
}

export interface Source { title: string; locator?: string; url?: string }
export interface Searched {
  /** what was searched, exactly: the works, the edition and the date */
  scope: string
  found: boolean
  /** where it was found, when it was: pages of this site or of the text's own site */
  where?: readonly { label: string; href: string }[]
  /** how it was searched: by a unit test on files of this site, or by a one-off scan we ran */
  how: 'site-test' | 'scan'
  /** the phrase(s) that were looked for, as normalised text (letters only) */
  probes: readonly string[]
}

export interface Entry {
  id: string
  /** the sentence as people post it, first the commonest form, then the variants */
  circulates: readonly string[]
  person: string
  verdict: Verdict
  /** one or two plain sentences: the result */
  summary: string
  /** the earliest source we located (or the plain statement that we did not locate one) */
  earliest: string
  /** what the evidence says, each paragraph its own line */
  evidence: readonly string[]
  sources: readonly [Source, ...Source[]]
  searched?: Searched
  related?: readonly { href: string; label: string }[]
  /** why the owner should take a second look at this one (docs/rasti.md lists them) */
  review?: string
}

const SHAH_SCAN = 'متن «شاهنامه» در گنجور (ویکی‌درج، بر پایهٔ چاپ مسکو؛ ۸۵۷ بخش) که روز ۱۰ دی ۱۴۰۵ همه‌اش را گرفتیم و جستیم'
const SHAH_SRC: Source = { title: 'گنجور، شاهنامهٔ فردوسی', url: 'https://ganjoor.net/ferdousi/shahname' }
const SHAH_NOTE = 'جست‌وجوی ما فقط در همین یک متن بود. چاپ‌های دیگر شاهنامه بیت‌هایی دارند که در این متن نیست، پس «نیافتیم» دربارهٔ همهٔ چاپ‌ها حرف نمی‌زند.'

export const ENTRIES: readonly Entry[] = [
  {
    id: 'saadi-bani-adam', person: 'سعدی', verdict: 'documented',
    circulates: ['بنی‌آدم اعضای یکدیگرند که در آفرینش ز یک گوهرند', 'چو عضوی به درد آورد روزگار دگر عضوها را نماند قرار'],
    summary: 'هر دو بیت در «گلستان» سعدی، باب نخست، حکایت دهم آمده‌اند.',
    earliest: 'خود «گلستان» (باب نخست، حکایت ۱۰). قدیمی‌تر از آن را نیافتیم.',
    evidence: ['در همین حکایت، پس از ماجرای پادشاه ستمگر و دعای او کنار آرامگاه یحیی، سعدی این بیت‌ها را آورده است.', 'در متن‌های امروز گاهی «یک پیکرند» به‌جای «یک گوهرند» نوشته می‌شود؛ در متنی که ما داریم «گوهرند» است.'],
    sources: [{ title: 'سعدی، گلستان', locator: 'باب نخست، حکایت ۱۰', url: 'https://ganjoor.net/saadi/golestan/gbab1/sh10' }],
    searched: { scope: 'متن «گلستان» و «بوستان» و غزل‌های سعدی در کتابخانهٔ همین سایت', found: true, how: 'site-test', probes: ['بنی آدم اعضای یکدیگرند که در آفرینش ز یک گوهرند', 'چو عضوی به درد آورد روزگار دگر عضوها را نماند قرار'], where: [{ label: 'گلستان، باب نخست، حکایت ۱۰ در کتابخانهٔ سایت', href: '/library/golestan/bab1/10' }] },
  },
  {
    id: 'saadi-do-chiz', person: 'سعدی', verdict: 'documented',
    circulates: ['دو چیز طیرهٔ عقل است: دم فرو بستن به وقت گفتن و گفتن به وقت خاموشی'],
    summary: 'این جمله در دیباچهٔ «گلستان» سعدی است.',
    earliest: 'خود «گلستان» (دیباچه). قدیمی‌تر از آن را نیافتیم.',
    evidence: ['سعدی در دیباچه، دربارهٔ ستایش خدا و سخن گفتن، این را می‌گوید. «طیره» یعنی سرگشته و ناتوان.'],
    sources: [{ title: 'سعدی، گلستان', locator: 'دیباچه', url: 'https://ganjoor.net/saadi/golestan/dibache' }],
    searched: { scope: 'متن «گلستان» و «بوستان» و غزل‌های سعدی در کتابخانهٔ همین سایت', found: true, how: 'site-test', probes: ['دو چیز طیره عقل است دم فرو بستن به وقت گفتن و گفتن به وقت خاموشی'], where: [{ label: 'گلستان، دیباچه در کتابخانهٔ سایت', href: '/library/golestan/dibache/1' }] },
  },
  {
    id: 'ferdowsi-tavana', person: 'فردوسی', verdict: 'documented',
    circulates: ['توانا بود هر که دانا بود', 'توانا بود هر که دانا بود ز دانش دل پیر برنا بود'],
    summary: 'این بیت از آغاز «شاهنامه» است، در بخش «آغاز کتاب».',
    earliest: 'خود «شاهنامه» (آغاز کتاب). قدیمی‌تر از آن را نیافتیم.',
    evidence: ['در متن گنجور هر دو مصرع پشت سر هم، در بخش نخست «آغاز کتاب» آمده‌اند.', SHAH_NOTE],
    sources: [{ title: 'فردوسی، شاهنامه', locator: 'آغاز کتاب، بخش ۱', url: 'https://ganjoor.net/ferdousi/shahname/aghaz/sh1' }],
    searched: { scope: SHAH_SCAN, found: true, how: 'scan', probes: ['توانا بود هر که دانا بود ز دانش دل پیر برنا بود'] },
  },
  {
    id: 'ferdowsi-hame-sar', person: 'فردوسی', verdict: 'documented',
    circulates: ['همه سر به سر تن به کشتن دهیم از آن به که کشور به دشمن دهیم', 'همه سر به سر تن به کشتن دهیم به آید که گیتی به دشمن دهیم'],
    summary: 'مصرع نخست در «شاهنامه» هست. مصرع دوم در متن گنجور «به آید که گیتی به دشمن دهیم» است، نه «از آن به که کشور به دشمن دهیم».',
    earliest: 'خود «شاهنامه»، بخش «داستان خاقان چین». قدیمی‌تر از آن را نیافتیم.',
    evidence: ['در متن گنجور این بیت در بخش ۱۴ «داستان خاقان چین» است و بلافاصله پس از آن می‌خوانیم «چو بشنید افراسیاب این سخن». گوینده را اینجا مشخص نکرده‌ایم.', 'صورت رایج در شبکه‌ها مصرع دوم را جور دیگری می‌نویسد. ممکن است چاپی دیگر چنین بنویسد؛ ما در متنی که خواندیم نیافتیم.', SHAH_NOTE],
    sources: [{ title: 'فردوسی، شاهنامه', locator: 'داستان خاقان چین، بخش ۱۴', url: 'https://ganjoor.net/ferdousi/shahname/khaghan/sh14' }],
    searched: { scope: SHAH_SCAN, found: true, how: 'scan', probes: ['همه سر به سر تن به کشتن دهیم به آید که گیتی به دشمن دهیم'] },
    review: 'حکم «مستند» برای مصرع نخست و تفاوت مصرع دوم؛ اگر چاپ دیگری همان صورت رایج را دارد، باید «مستند» بماند و فقط یادداشت عوض شود.',
  },
  {
    id: 'ferdowsi-iran-nabashad', person: 'فردوسی', verdict: 'insufficient',
    circulates: ['چو ایران نباشد تن من مباد', 'چو ایران نباشد تن من مباد بدین بوم و بر زنده یک تن مباد'],
    summary: 'در متن «شاهنامه» که خواندیم نیامد، و در هیچ‌یک از متن‌های دیگر کتابخانهٔ سایت هم نیست.',
    earliest: 'نیافتیم. نخستین جایی که این بیت را در آن دیده باشند را پیدا نکرده‌ایم.',
    evidence: ['این بیت را بسیار به فردوسی می‌دهند. ما ۸۵۷ بخش «شاهنامه»ٔ گنجور و متن‌های کتابخانهٔ سایت را گشتیم و ندیدیم.', SHAH_NOTE, 'پس اینجا حکم «ساختگی» نمی‌دهیم؛ فقط می‌گوییم سندش را نیافتیم.'],
    sources: [SHAH_SRC],
    searched: { scope: SHAH_SCAN, found: false, how: 'scan', probes: ['چو ایران نباشد تن من مباد'] },
  },
  {
    id: 'ferdowsi-gahvare', person: 'فردوسی', verdict: 'insufficient',
    circulates: ['ز گهواره تا گور دانش بجوی'],
    summary: 'در متن «شاهنامه» که خواندیم نیامد.',
    earliest: 'نیافتیم.',
    evidence: ['این جمله را گاهی به فردوسی می‌دهند. در ۸۵۷ بخش «شاهنامه»ٔ گنجور نیامد.', SHAH_NOTE],
    sources: [SHAH_SRC],
    searched: { scope: SHAH_SCAN, found: false, how: 'scan', probes: ['ز گهواره تا گور دانش بجوی'] },
  },
  {
    id: 'ferdowsi-daregh-iran', person: 'فردوسی', verdict: 'insufficient',
    circulates: ['دریغ است ایران که ویران شود کنام پلنگان و شیران شود'],
    summary: 'در متن «شاهنامه» که خواندیم نیامد.',
    earliest: 'نیافتیم.',
    evidence: ['این بیت را اغلب به فردوسی می‌دهند. در ۸۵۷ بخش «شاهنامه»ٔ گنجور نیامد.', SHAH_NOTE],
    sources: [SHAH_SRC],
    searched: { scope: SHAH_SCAN, found: false, how: 'scan', probes: ['دریغ است ایران که ویران شود'] },
  },
  {
    id: 'rumi-vasl-fasl', person: 'مولوی', verdict: 'insufficient',
    circulates: ['ما برای وصل کردن آمده‌ایم نی برای فصل کردن آمده‌ایم'],
    summary: 'در «مثنوی» و «دیوان شمس» و دیگر متن‌های کتابخانهٔ سایت نیامد.',
    earliest: 'نیافتیم.',
    evidence: ['این جمله را بسیار به مولوی می‌دهند. ما همهٔ ۹۷۲ بخش «مثنوی» و «دیوان شمس» و متن‌های دیگر کتابخانهٔ سایت را گشتیم و نیافتیم.', 'واژه‌های «وصل کردن» و «فصل کردن» جداجدا در جاهایی از «مثنوی» آمده‌اند، ولی نه به این صورت و نه در یک جمله.', 'حکم «ساختگی» نمی‌دهیم: چاپ‌ها و دیوان‌هایی هست که در کتابخانهٔ ما نیست.'],
    sources: [{ title: 'کتابخانهٔ همین سایت: مثنوی و دیوان شمس', url: 'https://iiraan.com/library/masnavi' }],
    searched: { scope: 'همهٔ متن‌های شعر در کتابخانهٔ همین سایت (حافظ، سعدی، مولوی، نظامی، خیام، عطار، شاهنامه به‌صورت بخش‌هایی از آن)', found: false, how: 'site-test', probes: ['ما برای وصل کردن آمده ایم', 'برای وصل کردن آمده ایم نی برای فصل کردن آمده ایم'] },
    related: [{ href: '/library/masnavi', label: 'مثنوی در کتابخانهٔ سایت' }, { href: '/library/shams', label: 'دیوان شمس در کتابخانهٔ سایت' }],
  },
  {
    id: 'cyrus-tomb', person: 'کوروش بزرگ', verdict: 'documented',
    circulates: ['ای مرد، من کوروش پسر کمبوجیه‌ام که شاهنشاهی پارسیان را بنیاد نهادم و شاه آسیا بودم. پس این آرامگاه را از من دریغ مدار'],
    summary: 'نویسندهٔ یونانی آریان این را به‌عنوان نوشتهٔ روی آرامگاه کوروش در پاسارگاد گزارش کرده است. سنگ‌نبشته‌ای با این متن امروز در آنجا نیست.',
    earliest: 'آریان، «آناباسیس اسکندر»، ۶.۲۹ (سدهٔ دوم میلادی)، که از ارسطوبولوس، همراه اسکندر، نقل می‌کند. قدیمی‌تر از آن را ندیده‌ایم.',
    evidence: [
      'آریان می‌نویسد اسکندر آرامگاه کوروش را در پاسارگاد دید و بر آن، به گفتهٔ ارسطوبولوس، نوشته‌ای به خط پارسی بود. آریان خود می‌گوید این «معنای» نوشته است: «ای مرد، من کوروش، پسر کمبوجیه‌ام که شاهنشاهی پارسیان را بنیاد نهادم و شاه آسیا بودم؛ پس این آرامگاه را از من دریغ مدار.»',
      'پس این جمله از یک گزارش کهن است، نه از سنگ‌نبشته‌ای که امروز بخوانیم. نویسندگان کهن دیگر هم آن را با واژه‌هایی کمی متفاوت آورده‌اند؛ ما در اینجا فقط آریان را خوانده‌ایم.',
    ],
    sources: [{ title: 'Arrian, Anabasis of Alexander, ترجمهٔ انگلیسی E. J. Chinnock (۱۸۸۴؛ در مالکیت عمومی)', locator: 'کتاب ۶، بخش ۲۹', url: 'https://www.gutenberg.org/ebooks/46976' }],
    related: [{ href: '/king/cyrus-ii', label: 'کوروش بزرگ' }, { href: '/myths', label: 'افسانه و واقعیت' }],
    review: 'ما حکم «مستند» را به معنای «گزارش کهن موجود است» داده‌ایم. اگر ترجیح می‌دهی چنین موردی حکم دیگری بگیرد، همین یکی را عوض کن.',
  },
  {
    id: 'darius-dpd', person: 'داریوش بزرگ', verdict: 'documented',
    circulates: ['خدایا این کشور را از دشمن، از قحطی و از دروغ نگه دار'],
    summary: 'داریوش در کتیبهٔ تخت‌جمشید (DPd) از اهورامزدا می‌خواهد این کشور را از سپاه (دشمن)، از قحطی و از دروغ نگه دارد.',
    earliest: 'خود کتیبه، به فارسی باستان، در تخت‌جمشید، از زمان داریوش (۵۲۲ تا ۴۸۶ پیش از میلاد).',
    evidence: [
      'در بخش سوم کتیبه داریوش می‌گوید: اهورامزدا مرا یاری کند، و این کشور را از سپاه، از قحطی و از دروغ نگه دارد؛ نه سپاه بر این کشور بیاید، نه قحطی، نه دروغ.',
      'ترجمهٔ فارسی بالا از ماست از روی ترجمهٔ انگلیسی کنت. ترجمهٔ کنت زیر حق نشر است و عیناً نیاورده‌ایم.',
    ],
    sources: [{ title: 'Roland G. Kent, Old Persian: Grammar, Texts, Lexicon, ویرایش دوم (۱۹۵۳)', locator: 'کتیبهٔ DPd، بند ۳' }],
    related: [{ href: '/inscriptions', label: 'سنگ‌نبشته‌ها' }],
  },
  {
    id: 'darius-db-lie', person: 'داریوش بزرگ', verdict: 'documented',
    circulates: ['من دروغگو نبودم و ستمکار نبودم، نه من و نه خاندانم. به راستی رفتار کردم'],
    summary: 'داریوش در ستون چهارم کتیبهٔ بیستون می‌گوید دروغ‌پیرو نبود و ستمکار نبود، نه خودش و نه خانواده‌اش، و بر پایهٔ راستی رفتار کرد.',
    earliest: 'خود کتیبه، فارسی باستان، بیستون، ستون چهارم (زمان داریوش).',
    evidence: ['در همان بند، داریوش می‌گوید نه به ناتوان و نه به توانا ستم نکرد، کسی را که با خاندانش همکاری کرد پاداش داد و کسی را که زیان زد سزا داد.', 'ترجمهٔ فارسی بالا از ماست از روی ترجمهٔ انگلیسی کنت. ترجمهٔ کنت زیر حق نشر است و عیناً نیاورده‌ایم. «دروغ» در فارسی باستان «درَوگ» است و معنایش فقط «دروغ‌گفتن» نیست؛ مفهومی دینی و سیاسی هم دارد.'],
    sources: [{ title: 'Roland G. Kent, Old Persian: Grammar, Texts, Lexicon, ویرایش دوم (۱۹۵۳)', locator: 'کتیبهٔ DB، ستون ۴، بند ۶۳' }],
    related: [{ href: '/inscriptions', label: 'سنگ‌نبشته‌ها' }, { href: '/king/darius-i', label: 'داریوش بزرگ' }],
  },
]
