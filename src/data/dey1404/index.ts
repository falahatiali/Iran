/** /event/dey-1404: the memorial page for the killings of 18 and 19 Dey 1404 (8 and 9 January 2026).
 * Facts (story, figures) cite the bibliography below. The manifesto is the site's own view («نگاه ما»)
 * and is kept apart from the factual narrative. Names live in names.json, one row per person, copied
 * from the annexes of Iran Human Rights' report; the row's last field says which annex (= source) it is. */

export interface DeySource { id: string; title: string; url: string; note?: string }

export const deySources: DeySource[] = [
  { id: 'ihr-fa', title: 'سازمان حقوق بشر ایران (IHRNGO)، «کشتار معترضان در دی‌ماه ۱۴۰۴: گزارش مستند و فهرست بیش از ۴۲۰۰ جان‌باخته»، شهریور ۱۴۰۵', url: 'https://iranhr.net/media/files/IHRNGO_Farsi_Report-The_January_2026_Protest_Killings_in_Iran-V2.pdf' },
  { id: 'ihr-page', title: 'سازمان حقوق بشر ایران، صفحهٔ گزارش «کشتار معترضان در دی‌ماه ۱۴۰۴» (۱۷ سپتامبر ۲۰۲۶)', url: 'https://www.iranhr.net/fa/reports/46/' },
  { id: 'ihr-en', title: 'Iran Human Rights (IHRNGO), The January 2026 Protest Killings in Iran: A report and list of more than 4,200 people killed, September 2026', url: 'https://www.iranhr.net/media/files/EN-The_January_2026_Protest_Killings_in_Iran-.pdf' },
  { id: 'wiki', title: 'Wikipedia, “2025–2026 Iranian protests” (خوانده‌شده در آبان ۱۴۰۵)', url: 'https://en.wikipedia.org/wiki/2025%E2%80%932026_Iranian_protests' },
  { id: 'hrana-d19', title: 'HRANA (خبرگزاری فعالان حقوق بشر)، «روز نوزدهم اعتراضات»، ۲۵ دی ۱۴۰۴', url: 'https://www.en-hrana.org/day-nineteen-of-protests-emergency-un-security-council-meeting-and-continued-nationwide-internet-shutdown/' },
  { id: 'hrana-6000', title: 'HRANA به نقل از فرانس ۲۴، «شمار تأییدشدهٔ کشته‌ها از ۶۰۰۰ گذشت»', url: 'https://www.hra-iran.org/rights-group-says-confirmed-iran-protest-toll-over-6000/' },
  { id: 'iranintl-toll', title: 'ایران اینترنشنال، «شورای عالی امنیت ملی به رسانه‌ها دستور داد فقط آمار رسمی را نقل کنند»، ژانویهٔ ۲۰۲۶', url: 'https://www.iranintl.news/en/202601239901' },
  { id: 'ihr-exec', title: 'سازمان حقوق بشر ایران، «علیرضا سپاهی و علیرضا رئیسی، معترضان دی‌ماه، در اصفهان اعدام شدند»، ۱۳ مهر ۱۴۰۵ (فهرست ۳۴ معترض اعدام‌شده)', url: 'https://www.iranhr.net/fa/articles/9083/' },
  { id: 'ihr-oct', title: 'سازمان حقوق بشر ایران، گزارش اعدام‌های مهر ۱۴۰۵ (اکتبر ۲۰۲۶)، ۱۲ آبان ۱۴۰۵', url: 'https://www.iranhr.net/fa/articles/9175/' },
  { id: 'rferl', title: 'رادیو اروپای آزاد / رادیو فردا، «چهره‌های پشت اعداد: کشته‌شدگان اعتراضات ایران» (نقشهٔ تعاملی)', url: 'https://www.rferl.org/a/iran-protesters-killed-interactive-map/33666098.html' },
  { id: 'rp-call', title: 'شاهزاده رضا پهلوی، «تأکید بر فراخوان ۸ شب پنج‌شنبه و جمعه: قطع احتمالی اینترنت فراخوان دیگری برای تسخیر خیابان است»، ۱۸ دی ۱۴۰۴ (۸ ژانویهٔ ۲۰۲۶)', url: 'https://www.rezapahlavi.org/fa/statements/prince-reza-pahlavi-emphasizes-the-8-pm-call-on-thursday-and-friday-potential-internet-cutoff-is-another-call-to-seize-the-streets' },
  { id: 'amnesty-massacre', title: 'Amnesty International, “Iran: Authorities unleash heavily militarized clampdown to hide protest massacres” (ژانویهٔ ۲۰۲۶)', url: 'https://www.amnesty.org/en/latest/news/2026/01/iran-authorities-unleash-heavily-militarized-clampdown-to-hide-protest-massacres/' },
  { id: 'amnesty-what', title: 'Amnesty International, “What happened at the protests in Iran?” (ژانویهٔ ۲۰۲۶)؛ از جمله نقل سخن مای ساتو، گزارشگر ویژهٔ سازمان ملل', url: 'https://www.amnesty.org/en/latest/campaigns/2026/01/what-happened-at-the-protests-in-iran/' },
]

/** Which source each names.json row comes from: the row's fifth field is the annex number. */
export type NameGroup = 1 | 2 | 3
export const NAME_SOURCES: Record<NameGroup, { source: string; label: string; title: string; note: string; confidence: string }> = {
  1: { source: 'ihr-fa', title: 'جان‌باختگان خیابان', label: 'پیوست ۱ گزارش سازمان حقوق بشر ایران', note: 'هویت با دست‌کم دو منبع مستقل تأیید شده است.', confidence: 'تأییدشده با دست‌کم دو منبع مستقل' },
  2: { source: 'ihr-fa', title: 'نام‌هایی که هنوز مستند می‌شوند', label: 'پیوست ۲ گزارش سازمان حقوق بشر ایران', note: 'هویت تنها از یک منبع مستند شده یا اطلاعات کامل نیست؛ نیازمند مستندسازی بیشتر.', confidence: 'یک منبع؛ نیازمند مستندسازی بیشتر' },
  3: { source: 'ihr-exec', title: 'اعدام‌شدگان خیزش دی', label: 'سازمان حقوق بشر ایران، فهرست معترضان اعدام‌شده (۱۳ مهر ۱۴۰۵)', note: 'بازداشت‌شدگان اعتراضات دی‌ماه که از ۲۸ اسفند ۱۴۰۴ تا پایان مهر ۱۴۰۵ اعدام شدند؛ به ترتیب زمان اعدام. گزارش آبان همین سازمان شمار آنان را تا پایان اکتبر همچنان ۳۴ نفر می‌داند.', confidence: 'اعدام؛ ثبت‌شده در گزارش سازمان حقوق بشر ایران' },
}

/** [id, name, age, province, date, group, city?, note?]; null where the source has «؟» or only «دی ماه».
 * Group 1 and 2 are the two annexes of the IHRNGO report; group 3 is IHRNGO's list of executed protesters.
 * The id is stable and cites the source row: «a1-123» is row 123 of annex 1, «a2-7» row 7 of annex 2,
 * «x5» the fifth name on the executed list. New sources get a new prefix; ids are never reused or renumbered.
 * City and note are filled only where an IHRNGO table gives them (Afghan and dual-national victims, the Alikhani case). */
export type NameRow = [string, string, string | null, string | null, string | null, NameGroup, (string | null)?, (string | null)?]

/** Killed per province (groups 1 and 2), as the annexes record it; the test checks it against names.json. */
export const PROVINCE_COUNTS: Record<string, number> = {
  'تهران': 1278, 'اصفهان': 555, 'خراسان رضوی': 441, 'البرز': 422, 'گیلان': 258, 'فارس': 143, 'مازندران': 117, 'کرمانشاه': 115, 'مرکزی': 93, 'خوزستان': 80, 'قزوین': 69, 'گلستان': 58, 'لرستان': 52, 'هرمزگان': 48, 'کرمان': 46, 'خراسان شمالی': 41, 'چهارمحال و بختیاری': 41, 'همدان': 26, 'ایلام': 24, 'بوشهر': 21, 'زنجان': 21, 'سمنان': 15, 'اردبیل': 13, 'یزد': 9, 'سیستان و بلوچستان': 8, 'آذربایجان شرقی': 7, 'قم': 6, 'کردستان': 5, 'کهگیلویه و بویراحمد': 5, 'آذربایجان غربی': 4, 'خراسان جنوبی': 0,
}
export const UNKNOWN_PROVINCE = 198

/** URL slug of each province page, /event/dey-1404/<slug>. */
export const PROVINCE_SLUGS: Record<string, string> = {
  'تهران': 'tehran', 'اصفهان': 'isfahan', 'خراسان رضوی': 'razavi-khorasan', 'البرز': 'alborz', 'گیلان': 'gilan', 'فارس': 'fars', 'مازندران': 'mazandaran', 'کرمانشاه': 'kermanshah', 'مرکزی': 'markazi', 'خوزستان': 'khuzestan', 'قزوین': 'qazvin', 'گلستان': 'golestan', 'لرستان': 'lorestan', 'هرمزگان': 'hormozgan', 'کرمان': 'kerman', 'خراسان شمالی': 'north-khorasan', 'چهارمحال و بختیاری': 'chaharmahal-bakhtiari', 'همدان': 'hamadan', 'ایلام': 'ilam', 'بوشهر': 'bushehr', 'زنجان': 'zanjan', 'سمنان': 'semnan', 'اردبیل': 'ardabil', 'یزد': 'yazd', 'سیستان و بلوچستان': 'sistan-baluchestan', 'آذربایجان شرقی': 'east-azerbaijan', 'قم': 'qom', 'کردستان': 'kurdistan', 'کهگیلویه و بویراحمد': 'kohgiluyeh-boyerahmad', 'آذربایجان غربی': 'west-azerbaijan', 'خراسان جنوبی': 'south-khorasan',
}
/** Provinces with at least one recorded name, most first: the ones that get a section and a page. */
export const NAMED_PROVINCES = Object.entries(PROVINCE_COUNTS).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).map(([p]) => p)
export const provinceBySlug = (slug: string) => NAMED_PROVINCES.find((p) => PROVINCE_SLUGS[p] === slug)

export const hero = {
  kicker: 'به یاد جاویدنامان',
  title: 'هجده و نوزده دی',
  year: '۱۴۰۴',
  sub: 'یادنامهٔ ملت ایران و جوانانی که در شب‌های ۱۸ و ۱۹ دی‌ماه ۱۴۰۴ (۸ و ۹ ژانویهٔ ۲۰۲۶) برای آزادی به خیابان آمدند و جان دادند.',
  description: 'یادنامهٔ جاویدنامان ۱۸ و ۱۹ دی ۱۴۰۴: روایت مستند خیزش دی‌ماه، شمار کشته‌شدگان، فهرست ۴۲۱۹ جان‌باخته و ۳۴ معترض اعدام‌شده از گزارش‌های سازمان حقوق بشر ایران.',
}

export const stats: { value: string; label: string; source: string }[] = [
  { value: '۴٬۲۱۹', label: 'جان‌باختهٔ ثبت‌شده با مشخصات، کمترینِ قابل‌سند', source: 'ihr-fa' },
  { value: '۳٬۳۵۶', label: 'تنها در دو روز ۱۸ و ۱۹ دی', source: 'ihr-fa' },
  { value: '۲۸۱', label: 'کودک زیر هجده سال', source: 'ihr-fa' },
  { value: '۳۰ از ۳۱', label: 'استان، در همین دو روز', source: 'ihr-fa' },
  { value: '۳۴', label: 'معترض اعدام‌شده تا مهر ۱۴۰۵', source: 'ihr-exec' },
]

/** The site's view. Ali's own sentences are kept, word for word in substance, and opened out. */
export const manifesto: { title: string; paras: string[] } = {
  title: 'در ستایش آزادی',
  paras: [
    'از ملت ایران و از جوانان ایرانی به بزرگی یاد می‌کنیم؛ از کسانی که برای آزادی، آن هم در بالاترین سطح آزادی، جان دادند. این صفحه سوگ‌نامه است، اما پیش از سوگ، ستایش است: ستایش آزادی، و ستایش مردمی که آزادی را از جان خود گران‌تر نشمردند.',
    'ایران یعنی سرزمینی که مردمش برای حفظ مالکیت خصوصی خود و بقیه جان می‌دادند. یعنی در طول تاریخ از حقوق مالکیت خود و بقیه محافظت می‌کردند؛ و این در دی‌ان‌ای ایرانی‌هاست. ایرانی کسی بود که حقوق مالکیت خود و همسایه‌اش را محترم می‌شمرد: خانهٔ همسایه را خانهٔ او می‌دانست، کشتزار او را کشتزار او، و دسترنج او را حق او.',
    'به خاطر همین است که در ایران رازی به بزرگی تاریخ وجود دارد. سرزمینی که مردمش فارغ از رنگ و نژاد و قومیت خاصی دور هم جمع شدند و یک ملت شدند؛ کرد و لر و ترک و فارس و بلوچ و عرب و گیلک و ترکمن، در کوه و کویر و کرانهٔ دریا. یک ملت یکپارچه، که نخ تسبیحِ این دور هم بودن، حقوق مالکیت فردی بوده است؛ حقی که همه از آن مراقبت می‌کردند، چون هر کس می‌دانست اگر مال همسایه امن نباشد، مال او هم امن نیست.',
    'این امانت دست‌به‌دست گشت و امروز به نسل جدید و جوانان ایرانی رسید. و همهٔ آنان، در ۱۸ و ۱۹ دی پارسال، برای دفاع از حقوق مالکیت فردیِ لگدمال‌شده‌شان به خیابان رفتند و جان عزیزشان را برای این سرزمین دادند: حق بر دسترنجی که تورم از دستشان می‌ربود، حق بر جانی که گلوله نشانه‌اش می‌گرفت، حق بر صدایی که با قطع اینترنت خاموشش می‌کردند، و حق بر آینده‌ای که از آنِ خودشان باشد.',
    'آزادی در زبان ما تنها یک شعار نیست. آزادی یعنی آنچه از آنِ توست از آنِ تو بماند: جانت، تنت، خانه‌ات، کارت، باورت و فردایت. هر جا که این حق را لگدمال کردند، ایرانیان برخاستند؛ و برای همین است که ایرانی‌ها در طول تاریخ همیشه از آزادی دفاع کرده‌اند، و باز هم خواهند کرد.',
    'میلیون‌ها ایرانی در آن دو شب به فراخوان شاهزاده رضا پهلوی از خانه و کوچه به خیابان آمدند؛ نه برای جنگ، که برای رساندن صدای حق‌خواهی و آزادی‌خواهی‌شان به جهان، و برای زندگی بهتر. مردم آزادی‌خواه و صلح‌خواه ایران در شب‌های هجدهم و نوزدهم دی هدف گلوله قرار گرفتند و قتل‌عام شدند.',
    'آنان که در آن دو شب افتادند، نمرده‌اند؛ جاویدنام‌اند. لاله‌ای که از خون آنان رویید، نشانِ کهن شهیدان ایران است، و نام‌هایشان، یکایک، در این صفحه می‌ماند تا هیچ‌کدام شمارهٔ بی‌نامی در یک آمار نباشد.',
  ],
}

/** Factual anchors for the manifesto's claim, each pointing at a sourced section of /property. */
export const pillars: { title: string; text: string; href: string }[] = [
  { title: 'بیستون: بازگرداندن مالِ ستانده', text: 'داریوش در کتیبهٔ بیستون (بند ۱۴) می‌گوید کشتزارها، گله‌ها و خانه‌هایی را که گئومات از مردم گرفته بود به صاحبانشان بازگرداند؛ مشروعیت شاه بر اعادهٔ مالِ گرفته‌شده بنا شد.', href: '/property#achaemenid' },
  { title: 'کتاب هزار داوری ساسانی', text: 'در ایران ساسانی مالکیت موضوع دادگاه بود: «مال من»، ارث، رهن، اجاره، بیع و شراکت، با پرونده‌هایی که فرخ‌مرد پسر بهرام گرد آورد.', href: '/property#sasanian' },
  { title: 'متمم قانون اساسی مشروطه', text: 'اصل نهم: «افراد مردم از حیث جان و مال و مسکن و شرف محفوظ و مصون از هر نوع تعرض هستند»؛ و اصل‌های پانزدهم تا هفدهم مصادره را جز به حکم قانون ممنوع کردند.', href: '/property#constitution' },
]

export interface StoryStep { id: string; date: string; title: string; text: string; sources: string[] }

export const story: StoryStep[] = [
  { id: 'bazaar', date: '۷ دی ۱۴۰۴ · ۲۸ دسامبر ۲۰۲۵', title: 'بازار بست', text: 'کسبهٔ بازار موبایل و الکترونیک تهران در پاساژ علاءالدین و چارسو در اعتراض به سقوط ریال، که به حدود یک میلیون و چهارصد و پنجاه هزار ریال برای هر دلار رسیده بود، مغازه‌ها را بستند. فردای آن روز بازار بزرگ تهران به آنان پیوست و در کنار شعارهای اقتصادی، فریاد «آزادی» شنیده شد. تورم سالانه در دسامبر ۲۰۲۵ به ۴۲ درصد رسیده بود.', sources: ['wiki', 'ihr-fa'] },
  { id: 'spread', date: '۹ تا ۱۷ دی', title: 'از بازار به دانشگاه و شهرها', text: 'دانشجویان دانشگاه‌های امیرکبیر، شریف، بهشتی و خواجه‌نصیر و شهرهای کرمانشاه، شیراز، یزد، اصفهان، فسا، ازنا، لردگان و کوهدشت به اعتراض پیوستند. از همان روزهای نخست نیروهای امنیتی با گلوله‌های جنگی شلیک کردند. تا ۱۷ دی، به شمارش هرانا، اعتراض در ۳۴۸ نقطه از ۱۱۱ شهر در همهٔ ۳۱ استان ثبت شده بود.', sources: ['wiki'] },
  { id: 'call', date: '۱۶ دی ۱۴۰۴ · ۶ ژانویهٔ ۲۰۲۶', title: 'فراخوان شاهزاده رضا پهلوی', text: 'شاهزاده رضا پهلوی مردم را فراخواند که پنج‌شنبه و جمعه، ۱۸ و ۱۹ دی، درست در ساعت ۲۰، هرجا که هستند — در خیابان یا از خانه — یکصدا شعار دهند. هدف را منضبط و هرچه گسترده‌تر نگاه داشتنِ اجتماع‌ها خواند و گفت بر پایهٔ پاسخ مردم، فراخوان‌های بعد را اعلام خواهد کرد. در آستانهٔ شب هجدهم، بر همین فراخوان پای فشرد و هشدار داد که اگر حکومت اینترنت را قطع کند، خودِ این قطع ارتباط فراخوانی دیگر برای حضور در خیابان خواهد بود.', sources: ['wiki', 'rp-call'] },
  { id: 'dey18', date: '۱۸ دی ۱۴۰۴ · ۸ ژانویهٔ ۲۰۲۶', title: 'شب هجدهم: ساعت هشت', text: 'شاهزاده رضا پهلوی مردم را فراخوانده بود که شب‌های ۱۸ و ۱۹ دی، ساعت ۲۰، از خانه‌ها و در خیابان‌ها شعار دهند. سر ساعت، به دنبال همان فراخوان، شعار در سراسر تهران برخاست و خیابان‌ها پر شد. هم‌زمان، تلفن و اینترنت در شهرها قطع شد؛ خاموشی‌ای که ماه‌ها ادامه یافت. به ثبت سازمان حقوق بشر ایران، تنها در همین روز دست‌کم ۲٬۰۱۷ نفر کشته شدند.', sources: ['wiki', 'ihr-fa', 'rp-call'] },
  { id: 'dey19', date: '۱۹ دی ۱۴۰۴ · ۹ ژانویهٔ ۲۰۲۶', title: 'شب نوزدهم: همهٔ ایران', text: 'مردم در هر ۳۱ استان به فراخوان شاهزاده رضا پهلوی به خیابان آمدند. به روایت دانشنامهٔ ویکی‌پدیا، اعتراض در این شب سراسر کشور را فراگرفت و میلیون‌ها تن به خیابان آمدند. بیمارستان‌های تهران و شیراز از مجروحانی که بیشترشان از سر و چشم گلوله خورده بودند پر شدند؛ پزشکی در نیشابور از کشته‌شدن دست‌کم سی تن، از جمله کودکان، خبر داد. سازمان حقوق بشر ایران گزارش می‌دهد که در رشت نیروهای امنیتی معترضان را در بازار محاصره کردند و بازار به آتش کشیده شد. دست‌کم ۱٬۳۳۴ نفر در این روز کشته شدند.', sources: ['wiki', 'ihr-fa'] },
  { id: 'massacre', date: 'دو روز، سی استان', title: 'بزرگ‌ترین کشتار معترضان در تاریخ معاصر', text: 'به یافتهٔ سازمان حقوق بشر ایران، دست‌کم ۳٬۳۵۶ نفر، یعنی حدود ۹۱ درصد جان‌باختگانی که تاریخ مرگشان روشن است، در همین دو روز و در ۳۰ استان از ۳۱ استان کشته شدند؛ بیشترشان با شلیک مستقیم سلاح جنگی. دست‌کم ۶۰ نفر دیگر در روزها و هفته‌های بعد بر اثر زخم‌های همان دو شب درگذشتند. عفو بین‌الملل نیز این دو شب را کشتار غیرقانونی گسترده در مقیاسی بی‌سابقه خوانده و از آن با عنوان قتل‌عام معترضان یاد کرده است.', sources: ['ihr-fa', 'ihr-en', 'amnesty-massacre'] },
  { id: 'after', date: 'از ۲۰ دی به بعد', title: 'خاموشی، پیکرها، خانواده‌ها', text: 'در روزهای بعد خانواده‌ها در محوطهٔ پزشکی قانونی کهریزک در میان انبوه پیکرها عزیزانشان را می‌جستند. سازمان حقوق بشر ایران و گزارش‌های رسانه‌ای از فشار بر خانواده‌ها خبر می‌دهند: تحویل پیکر را به این شرط می‌گذاشتند که کشته را بسیجی معرفی کنند، و گاه بهای گلوله را از خانواده می‌خواستند. تا ۲۶ دی اعتراض خیابانی زیر حکومت نظامی و بازداشت‌های گسترده فرو نشانده شد.', sources: ['ihr-fa', 'wiki'] },
  { id: 'executions', date: 'از ۲۸ اسفند ۱۴۰۴ تا مهر ۱۴۰۵', title: 'کشتار، این بار با طناب', text: 'کشتن معترضان با خیابان پایان نیافت. به ثبت سازمان حقوق بشر ایران، از ۲۸ اسفند ۱۴۰۴ تا پایان مهر ۱۴۰۵ دست‌کم ۳۴ نفر از بازداشت‌شدگان اعتراضات دی‌ماه اعدام شدند؛ دو نفر از آنان در میدان علیخانی اصفهان در ملأعام. این سازمان از شکنجه برای گرفتن اعتراف در همین پرونده‌ها خبر داده و می‌گوید صدها نفر دیگر به اعدام محکوم شده‌اند یا با اتهام‌هایی روبه‌رویند که مجازاتش اعدام است. نام اعدام‌شدگان نیز در دیوار نام‌ها آمده است.', sources: ['ihr-exec', 'ihr-oct'] },
  { id: 'chehelom', date: '۲ اسفند ۱۴۰۴ · ۲۱ فوریهٔ ۲۰۲۶', title: 'چهلم', text: 'در آغاز نیم‌سال تازه و هم‌زمان با چهلم جان‌باختگان، دانشجویان در دانشگاه‌های بهشتی، امیرکبیر، شریف و علوم پزشکی مشهد به یاد آنان گرد آمدند. شعار از پنجره‌ها و بام‌ها در شب‌ها ادامه یافت.', sources: ['wiki'] },
]

/** The death toll is disputed; every figure is given with who says it. */
export const tolls: { who: string; figure: string; note: string; sources: string[] }[] = [
  { who: 'سازمان حقوق بشر ایران', figure: '۴٬۲۱۹', note: 'نام و مشخصات راستی‌آزمایی‌شده تا شهریور ۱۴۰۵؛ کمترینِ قابل‌سند، نه شمار نهایی. ۴۲۰ زن و ۲۸۱ کودک؛ کم‌سن‌ترین ۴٫۵ ماهه، مسن‌ترین ۷۸ ساله.', sources: ['ihr-fa'] },
  { who: 'هرانا', figure: '۷٬۰۱۵', note: 'کشتهٔ تأییدشده تا ۱۶ بهمن ۱۴۰۴ (۵ فوریه)، از جمله دست‌کم ۶٬۵۰۸ معترض، و ۱۱٬۷۴۴ مورد دیگر در دست بررسی.', sources: ['wiki'] },
  { who: 'حکومت ایران', figure: '۳٬۱۱۷', note: 'آمار رسمی برای ۱۸ و ۱۹ دی که تنها ۶۹۰ نفر را «معترض» شمرد؛ سازمان حقوق بشر ایران نشان می‌دهد فهرست رسمی حتی نام‌های فهرست‌های برخی فرمانداری‌ها را ندارد.', sources: ['iranintl-toll', 'ihr-fa'] },
  { who: 'برآوردهای بالاتر', figure: '۲۰٬۰۰۰ تا ۳۶٬۵۰۰', note: 'گزارشگر ویژهٔ سازمان ملل، مای ساتو، در ۱۶ ژانویهٔ ۲۰۲۶ دست‌کم پنج هزار کشته را تأیید کرد و به نقل از منابع پزشکی از احتمال تا ۲۰ هزار کشته گفت؛ عفو بین‌الملل این سخن را نقل کرده است. ایران اینترنشنال به استناد اسناد و منابع از ۳۶٬۵۰۰ کشته در دو روز ۱۸ و ۱۹ دی خبر داد. این ارقام راستی‌آزمایی مستقل نشده‌اند.', sources: ['iranintl-toll', 'wiki', 'amnesty-what'] },
]

export const nameNote = 'نام جان‌باختگان از دو پیوست گزارش سازمان حقوق بشر ایران (شهریور ۱۴۰۵) آمده است، با همان سن، استان و تاریخی که گزارش ثبت کرده؛ هر نام با فهرست انگلیسی همان گزارش تطبیق داده شده است. نام ۳۴ معترض اعدام‌شده از گزارش مهر ۱۴۰۵ همین سازمان است. روی هر نام بزنید تا مشخصات و منبعش را ببینید. این فهرست کامل نیست: قطع اینترنت، تهدید خانواده‌ها و بسته بودن پرونده‌های پزشکی قانونی، مستندسازی را دشوار کرده و کار ثبت نام‌ها ادامه دارد. اگر نامی را می‌شناسید که اینجا نیست، آن را به سازمان‌های حقوق بشری بسپارید.'

/** Closing words: the site's view, like the manifesto. */
export const closing = {
  title: 'نامشان می‌ماند',
  paras: [
    'هر نامی که در این صفحه خواندید، روزی صدایی بود در خانه‌ای: مادری که صدایش می‌زد، دوستی که منتظرش بود، کوچه‌ای که قدم‌هایش را می‌شناخت. آنان برای این به خیابان آمدند که جان و مال و فردای هر ایرانی از آنِ خودش باشد.',
    'ما این نام‌ها را نگه می‌داریم، چون فراموشی دومین مرگ است. تا روزی که هر نام با سرگذشتش ثبت شود و هر خانواده بتواند آزادانه بر مزار عزیزش بنشیند، این فهرست باز می‌ماند. صدایشان برای آزادی و زندگی بهتر به جهان رسید؛ یادشان گرامی، راهشان روشن، و ایران آزاد.',
  ],
}

export const otherLists: { label: string; href: string }[] = [
  { label: 'گزارش و فهرست سازمان حقوق بشر ایران', href: 'https://www.iranhr.net/fa/reports/46/' },
  { label: 'چهره‌های پشت اعداد (رادیو فردا)', href: 'https://www.rferl.org/a/iran-protesters-killed-interactive-map/33666098.html' },
  { label: 'هرانا، گزارش‌های روزانه', href: 'https://www.en-hrana.org/' },
]
