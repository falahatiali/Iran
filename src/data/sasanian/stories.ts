/**
 * Plain stories and the site's own reading for the Sasanian kings. Every sentence rests on a source
 * the king's dossier already cites (ids into that king's sources). Most accounts of the early
 * Sasanians were written centuries later, and the text says so.
 */
import type { Lens, Story } from '../featured/types'

const B = (fa: string, en: string) => ({ fa, en })
const PROP = { href: B('/property', '/en/property'), label: B('حقوق مالکیت در تاریخ ایران', 'Property rights in the history of Iran') }
const HOW = B('ما در این سایت تاریخ ایران را با یک پرسش می‌خوانیم: جان، خانه و دسترنج مردم چقدر از دست‌درازی قدرت در امان بود؟', 'On this site we read the history of Iran with one question: how safe were people’s lives, homes and earnings from the reach of power?')

export const ardashirIStory: Story = {
  title: B('داستان اردشیر یکم، ساده و کوتاه', 'The story of Ardashir I, short and plain'),
  note: B('شش بخش کوتاه. بیشتر آغاز کار را طبری و دیگران سده‌ها بعد نوشته‌اند؛ داستان کودکی در کارنامه افسانه است.', 'Six short parts. Most of the beginning was written centuries later by Tabari and others; the childhood tale in the Kārnāmag is legend.'),
  chapters: [
    {
      id: 'family',
      title: B('پسر پاپک', 'The son of Papak'),
      paras: {
        fa: ['اردشیر از خاندانی محلی در پارس برخاست. دربارهٔ نیاکانش سه روایت هست. طبری پاپک را پسر ساسان می‌داند. کتیبهٔ شاپور در کعبهٔ زرتشت ساسان را «خداوندگار» می‌نامد، اما پدر پاپک نمی‌خواند. کارنامهٔ اردشیر می‌گوید ساسان از نسل دارا بود. ایرانیکا می‌گوید نسب بردن به دارا بیشتر ادعای مشروعیت است تا خبر.'],
        en: ['Ardashir came from a local family in Fars. There are three accounts of his ancestors. Tabari makes Papak a son of Sasan. Shapur’s inscription on the Ka’ba-ye Zardosht calls Sasan “lord”, but does not call him Papak’s father. The Kārnāmag says Sasan was of the line of Darius. Iranica says tracing descent to Darius is more a claim of legitimacy than news.'],
      },
      sources: ['ir-ardashir', 'skz', 'ir-karnamag'],
    },
    {
      id: 'revolt',
      title: B('برخاستن در پارس', 'Rising in Fars'),
      paras: {
        fa: ['به روایت طبری، پاپک گوچهر شاه استخر را برانداخت و چون شاه اشکانی نپذیرفت که پسرش شاپور شاه استخر شود، شورید. سال ۲۰۵–۲۰۶ م. از کتیبهٔ بیشاپور برداشت می‌شود و معنایش محل بحث است. پس از مرگ پاپک و شاپور، اردشیر رهبری را گرفت و چند شاه محلی را کشت. تا ۲۲۴ م. پارس، خوزستان و کرمان در دست او بود. ایرانیکا می‌گوید شورش کامیاب نمی‌شد اگر بسیاری از مردم از فرمانروایی اشکانی ناخرسند نبودند.'],
        en: ['According to Tabari, Papak overthrew Gochihr, king of Istakhr, and when the Arsacid king would not let his son Shapur become king of Istakhr, he rebelled. The year 205–206 CE is read from the Bishapur inscription and its meaning is debated. After the death of Papak and Shapur, Ardashir took the lead and killed several local kings. By 224 CE Fars, Khuzestan and Kerman were in his hands. Iranica says the revolt would not have succeeded had many people not been discontented with Arsacid rule.'],
      },
      sources: ['ir-ardashir', 'skz'],
    },
    {
      id: 'hormozdgan',
      title: B('هرمزدگان، ۲۲۴ م.', 'Hormozdgan, 224 CE'),
      paras: {
        fa: ['در ۲۸ آوریل ۲۲۴ م. در دشت هرمزدگان در ماد، اردشیر اردوان چهارم، آخرین شاه بزرگ اشکانی، را شکست داد. به گفتهٔ بیشتر روایت‌ها اردوان کشته شد. اردشیر هنوز در میدان خود را «شاهنشاه» خواند و گاه‌شماری تازه‌ای هم از همین سال آغاز کرد. تاریخ روز از نولدکه است و سال را کتیبهٔ بیشاپور تأیید می‌کند. جای دقیق دشت معلوم نیست. روایت ما روایت پیروز است. نامه‌نگاری اردشیر و اردوان در طبری، به گفتهٔ ایرانیکا، بیشتر نمایشی ادبی است.'],
        en: ['On 28 April 224 CE on the plain of Hormozdgan in Media Ardashir defeated Artabanus IV, the last great Arsacid king. According to most accounts Artabanus was killed. Ardashir called himself “king of kings” still on the battlefield and began a new era from that year. The day is from Nöldeke and the year is confirmed by the Bishapur inscription. The exact place of the plain is not known. Our account is the winner’s. The letters between Ardashir and Artabanus in Tabari are, says Iranica, mostly literary drama.'],
      },
      sources: ['ir-ardashir', 'skz'],
    },
    {
      id: 'rome',
      title: B('جنگ با روم', 'War with Rome'),
      paras: {
        fa: ['اردشیر به میان‌رودان روم تاخت و نصیبین را محاصره کرد. هرودیان می‌گوید او همهٔ سرزمین‌هایی را می‌خواست که روزگاری از آنِ پارسیان بود. دیو کاسیوس می‌گوید اردشیر نتوانست هترا را بگیرد، همان‌گونه که ترایانوس و سپتیموس سوروس نتوانسته بودند. امپراتور سوروس الکساندر به شرق آمد. منابع رومی دربارهٔ نتیجه یکسان نیستند: هرودیان از شکست سخت یکی از سپاهیان روم می‌گوید و تاریخ آوگوستی از پیروزی بزرگ. پس از آن چند سال مرز آرام ماند.'],
        en: ['Ardashir raided Roman Mesopotamia and besieged Nisibis. Herodian says he wanted all the lands that once belonged to the Persians. Dio Cassius says Ardashir could not take Hatra, just as Trajan and Septimius Severus had not been able to. The emperor Severus Alexander came east. Roman sources do not agree on the result: Herodian speaks of a heavy defeat of one Roman army and the Augustan History of a great victory. After that the border was quiet for some years.'],
      },
      sources: ['ir-ardashir', 'herodian'],
    },
    {
      id: 'city',
      title: B('شهر، نقش و دین', 'City, relief and religion'),
      paras: {
        fa: ['کمابیش همهٔ منابع ساخت شهر گور (اردشیرخوره، فیروزآباد امروز) را به اردشیر نسبت می‌دهند: دایره‌ای با بیست خیابان شعاعی، دیواری از گل کوبیده و خندقی ۳۵ متری. بعدها عضدالدوله نامش را فیروزآباد کرد. با این حال ایرانیکا (مقالهٔ اردشیر) نسبت دادن این شهرها به زمان اردشیر را «مشکوک» می‌داند.',
          'اردشیر سه نقش دیهیم‌ستانی ساخت: در فیروزآباد، نقش رجب و نقش رستم. در نقش رستم، شاه و اورمزد هر دو سوارند و اورمزد حلقهٔ شاهی را به اردشیر می‌دهد. کتیبه‌ای به پارسی میانه، پارتی و یونانی او را «مزداپرست، شاهنشاه ایران، که نژاد از ایزدان دارد» می‌خواند.'],
        en: ['Nearly all sources attribute the founding of the city of Gor (Ardashir-Khwarrah, today Firuzabad) to Ardashir: a circle with twenty radial streets, a wall of pounded clay and a 35-metre moat. Later Adud al-Dawla renamed it Firuzabad. Iranica’s article on Ardashir, however, calls the dating of such foundations to his reign “dubious”.',
          'Ardashir made three investiture reliefs: at Firuzabad, Naqsh-e Rajab and Naqsh-e Rostam. At Naqsh-e Rostam the king and Ohrmazd are both mounted and Ohrmazd gives Ardashir the ring of kingship. An inscription in Middle Persian, Parthian and Greek calls him “the Mazda-worshipping lord, king of kings of Iran, whose race is from the gods”.'],
      },
      sources: ['ir-firuzabad', 'ir-ardashir', 'anrm'],
    },
    {
      id: 'end',
      title: B('شاپور و پایان', 'Shapur and the end'),
      paras: {
        fa: ['کدکس مانی کلن می‌گوید در ۲۴۰ م. اردشیر هترا را گشود. همان منبع می‌گوید شاپور «دیهیم بزرگ شاهی» را بر سر گذاشت؛ ایرانیکا روز تاج‌گذاری را یکشنبه ۱۲ آوریل ۲۴۰ م. می‌داند. سال مرگ اردشیر روشن نیست. مسعودی می‌گوید او پس از تاج‌گذاری شاپور کناره گرفت و یک سال یا بیشتر زیست.',
          'داستان کودکی و گریز اردشیر از دربار اردوان، با قوچی که فرّ شاهی است، در کارنامهٔ اردشیر بابکان افسانه است. دست‌نویس آن از ۱۳۲۲ م. است و متن کنونی پس از ۷۰۶ م. شکل گرفته. نامهٔ تنسر هم، که به او نسبت می‌دهند، تاریخش محل بحث است.'],
        en: ['The Cologne Mani Codex says that in 240 CE Ardashir took Hatra. The same source says Shapur put on the “great crown of kingship”; Iranica dates the coronation to Sunday 12 April 240 CE. The year of Ardashir’s death is unclear. Mas’udi says he withdrew after Shapur’s coronation and lived a year or more.',
          'The tale of Ardashir’s childhood and flight from the court of Artabanus, with the ram that is the royal glory, in the Kārnāmag-ī Ardashīr is legend. Its manuscript is from 1322 CE and the present text took shape after 706 CE. The Letter of Tansar, ascribed to him, is also of debated date.'],
      },
      sources: ['cmc', 'ir-shapur1', 'ir-karnamag', 'tansar'],
    },
  ],
}

export const ardashirILens: Lens = {
  title: B('اردشیر یکم از عینک مالکیت و آزادی', 'Ardashir I through the lens of property and liberty'),
  paras: {
    fa: [
      HOW.fa,
      'قدرت ساسانیان از یک دژ و یک شهر محلی آغاز شد، نه از یک حق کهن. دودمانی که بعدها خود را برگزیدهٔ ایزدان خواند، خود با شورش بر فرمانروای قانونی‌اش به تخت رسید. یک نبرد در یک روز فرمانروایی بر ایران را از خاندانی به خاندانی دیگر داد؛ برای کشاورز و بازرگان پرسش اصلی این بود که فرمانروای تازه چه اندازه از دسترنج او خواهد گرفت.',
      'برداشت ما این است: شهری که از روی نقشه و به فرمان یک تن ساخته می‌شود نشان قدرت است نه بازار. ایرانیکا یادآوری می‌کند که شاهان تنها بر زمین‌های شاهی می‌توانستند شهر بسازند؛ پس شهرسازی با مالکیت شاه بر زمین پیوند داشت. و وقتی قدرت هدیهٔ خدا خوانده شود، پرسیدن از آن دشوار می‌شود. این برداشت ماست، نه گزارش سند.',
    ],
    en: [
      HOW.en,
      'Sasanian power began from a fort and a local city, not from an ancient right. A dynasty that later called itself chosen by the gods itself came to the throne by revolt against its lawful ruler. One battle in one day gave rule over Iran from one house to another; for the farmer and the merchant the main question was how much of their earnings the new ruler would take.',
      'Our reading is this: a city built from a plan on one man’s order is a sign of power, not of a market. Iranica notes that kings could build cities only on royal land; so city-building was tied to the king’s ownership of land. And when power is called a gift of god, it becomes hard to question. This is our reading, not a report of the evidence.',
    ],
  },
  sources: ['ir-ardashir', 'ir-firuzabad', 'anrm'],
  link: PROP,
}

export const shapurIStory: Story = {
  title: B('داستان شاپور یکم، ساده و کوتاه', 'The story of Shapur I, short and plain'),
  note: B('شش بخش کوتاه. بیشتر روایت از کتیبهٔ خود شاپور است، که تبلیغ رسمی است، در کنار نوشتهٔ رومیان.', 'Six short parts. Most of the story is from Shapur’s own inscription, which is official propaganda, beside what the Romans wrote.'),
  chapters: [
    {
      id: 'crown',
      title: B('شاه در زمان پدر', 'King in his father’s lifetime'),
      paras: {
        fa: ['به گفتهٔ کدکس مانی کلن، در ۲۴۰ م. اردشیر هترا را گشود و شاپور دیهیم بزرگ شاهی را بر سر گذاشت. ایرانیکا روز را یکشنبه ۱۲ آوریل ۲۴۰ می‌داند. چند سالی پدر و پسر با هم شاه بودند. جای تاج‌گذاری معلوم نیست. شاپور حدود سی سال پادشاهی کرد.'],
        en: ['According to the Cologne Mani Codex, in 240 CE Ardashir took Hatra and Shapur put on the great crown of kingship. Iranica dates the day to Sunday 12 April 240. For some years father and son were kings together. The place of the coronation is unknown. Shapur reigned about thirty years.'],
      },
      sources: ['cmc', 'ir-shapur1'],
    },
    {
      id: 'mani',
      title: B('مانی', 'Mani'),
      paras: {
        fa: ['مانی از ۲۴۰ م. دین خود را آشکارا تبلیغ کرد. کتابی به نام شاپور نوشت و زیر پشتیبانی شاه مبلغانش در شاهنشاهی پراکنده شدند. منابع مانوی از «گرویدن» شاه سخن می‌گویند؛ ایرانیکا می‌گوید مانی نتوانست او را به دین خود درآورد. سال نخستین دیدارشان روشن نیست.'],
        en: ['From 240 CE Mani preached his religion openly. He wrote a book called Shābuhragān, and under the king’s protection his missionaries spread through the empire. Manichaean sources speak of the king’s “conversion”; Iranica says Mani could not win him over. The year of their first meeting is unclear.'],
      },
      sources: ['ir-mani', 'cmc', 'ir-shapur1'],
    },
    {
      id: 'misiche',
      title: B('مسیخه و گوردیانوس', 'Misiche and Gordian'),
      paras: {
        fa: ['به گفتهٔ شاپور، گوردیانوس سوم «از سراسر امپراتوری روم» سپاه گرد آورد و به آسورستان تاخت. در مسیخه، در مرز بابل، نبردی بزرگ شد؛ گوردیانوس کشته شد و فیلیپ، امپراتور تازه، ۵۰۰٬۰۰۰ دینار داد و باج‌گزار شد. شاپور مسیخه را «پیروز شاپور» نامید.',
          'روایت رومی دیگر است. زوسیموس می‌گوید گوردیانوس در دل سرزمین دشمن کشته شد؛ زوناراس می‌گوید از اسب افتاد. برخی منابع رومی فیلیپ را در مرگ او دست‌اندرکار می‌دانند. آنچه هر دو سو می‌پذیرند این است که فیلیپ پول داد و صلح کرد.'],
        en: ['According to Shapur, Gordian III gathered an army “from all the Roman empire” and marched on Asōristān. At Misiche, on the border of Babylonia, a great battle was fought; Gordian was killed, and Philip, the new emperor, gave 500,000 denarii and became tributary. Shapur called Misiche “Peroz-Shapur”, Victorious Shapur.',
          'The Roman account differs. Zosimus says Gordian was killed deep in enemy land; Zonaras says he fell from his horse. Some Roman sources make Philip a party to his death. What both sides accept is that Philip paid money and made peace.'],
      },
      sources: ['skz', 'ir-shapur1'],
    },
    {
      id: 'antioch',
      title: B('بربالیسوس و انطاکیه', 'Barbalissos and Antioch'),
      paras: {
        fa: ['شاپور می‌گوید قیصر «باز دروغ گفت و به ارمنستان بد کرد»؛ پس او به امپراتوری روم تاخت و در بربالیسوس، کنار فرات، سپاهی ۶۰٬۰۰۰ نفری را نابود کرد. شمار از خود شاپور است. سپس ۳۷ شهر و دژ را نام می‌برد، از جمله انطاکیه، پایتخت ثروتمند شرق روم. سال بربالیسوس (۲۵۲ یا ۲۵۳) و سال گرفتن انطاکیه محل بحث است. پسرش هرمزد-اردشیر ارمنستان را گرفت و «شاه بزرگ ارمنیان» شد.'],
        en: ['Shapur says Caesar “lied again and did wrong to Armenia”; so he marched into the Roman empire and at Barbalissos, on the Euphrates, destroyed an army of 60,000. The figure is Shapur’s own. Then he names 37 cities and forts, among them Antioch, the rich capital of the Roman east. The year of Barbalissos (252 or 253) and of the taking of Antioch is debated. His son Hormizd-Ardashir took Armenia and became “great king of the Armenians”.'],
      },
      sources: ['skz', 'ir-shapur1'],
    },
    {
      id: 'valerian',
      title: B('والرین، ۲۶۰ م.', 'Valerian, 260 CE'),
      paras: {
        fa: ['در لشکرکشی سوم شاپور حران و ادسا را محاصره کرد. والرین با ۷۰٬۰۰۰ تن آمد؛ این شمار ادعای شاپور است. «آن سوی حران و ادسا» نبردی بزرگ شد و شاپور می‌گوید والرین و فرماندهان را «با دست خود» اسیر کرد و به پارس برد. نویسندگان رومی شکست را به بیماری و خیانت هم‌پیمانان نسبت دادند و گفتند امپراتور پیر در گفت‌وگوی آتش‌بس فریب خورد. جای نبرد را دقیق نمی‌دانیم. شاپور سوریه، کیلیکیه و کاپادوکیه را سوزاند و غارت کرد و ۳۶ شهر دیگر را نام می‌برد.'],
        en: ['In his third campaign Shapur besieged Harran and Edessa. Valerian came with 70,000 men; the figure is Shapur’s claim. “Beyond Harran and Edessa” a great battle was fought and Shapur says he took Valerian and the commanders prisoner “with his own hand” and led them to Persis. Roman writers put the defeat down to sickness and the treachery of allies and said the old emperor was tricked in a truce parley. We do not know the exact place. Shapur burned and plundered Syria, Cilicia and Cappadocia and names 36 more cities.'],
      },
      sources: ['skz', 'ir-edessa', 'ir-shapur1'],
    },
    {
      id: 'cities',
      title: B('اسیران، شهرها و پایان', 'Captives, cities and the end'),
      paras: {
        fa: ['شاپور می‌گوید مردان امپراتوری روم را کوچاند و در پارس، پارت، خوزستان و آسورستان نشاند. ایرانیکا می‌گوید گندی‌شاپور برای جای دادن اسیران انطاکیه «بنیاد» شد. شاپور شهر بیشاپور را ساخت و در تنگ چوگان نزدیک آن نقش‌های پیروزی خود را کند. به روایت رومیان، در بازگشت عربان پالمیر به رهبری اذینه بخشی از بار و بنهٔ او را زدند؛ ایرانیکا آن را رویدادی کوچک با تاریخ نامعلوم می‌داند.',
          'شاپور حدود مه ۲۷۰ م.، در سی و یکمین سال پادشاهی، در بیشاپور درگذشت. پسرش هرمزد جانشین او شد. شاپور گزارش جنگ‌ها را به سه زبان پارسی میانه، پارتی و یونانی بر کعبهٔ زرتشت نوشت تا «هر که پس از ما آید نام و قدرت ما را بداند».'],
        en: ['Shapur says he deported the men of the Roman empire and settled them in Persis, Parthia, Khuzestan and Asōristān. Iranica says Gundeshapur was “founded” to house the captives of Antioch. Shapur built the city of Bishapur and cut his victory reliefs in the Chogan gorge near it. According to the Romans, on his way back the Arabs of Palmyra under Odaenathus struck part of his baggage; Iranica calls it a small event of unknown date.',
          'Shapur died about May 270 CE, in the thirty-first year of his reign, at Bishapur. His son Hormizd succeeded him. Shapur wrote the account of his wars in three languages, Middle Persian, Parthian and Greek, on the Ka’ba-ye Zardosht “so that whoever comes after us may know our name and power”.'],
      },
      sources: ['skz', 'ir-shapur1', 'ir-bishapur'],
    },
  ],
}

export const shapurILens: Lens = {
  title: B('شاپور یکم از عینک مالکیت و آزادی', 'Shapur I through the lens of property and liberty'),
  paras: {
    fa: [
      HOW.fa,
      'کتیبهٔ شاپور سندی دست‌اول است، اما تبلیغ رسمی است: شکستی را یاد نمی‌کند و شمار دشمنان را بزرگ نشان می‌دهد. خود شاپور می‌گوید چرا نوشت: تا آیندگان نام و قدرت او را بدانند. در همین کتیبه شاپور با افتخار نوشته که فیلیپ برای جان خود ۵۰۰٬۰۰۰ دینار داد، و می‌گوید مردان روم را از خانه‌هایشان کوچاند.',
      'برداشت ما این است: سنگ‌نوشته‌های شاهان سند قدرت‌اند، نه سند زندگی مردم؛ برای شنیدن صدای شهرهای سوخته و خانواده‌های کوچانده‌شده باید جای دیگری را جست. در جنگ‌های شاهان حتی جان امپراتور هم بها دارد. این برداشت ماست، نه گزارش سند.',
    ],
    en: [
      HOW.en,
      'Shapur’s inscription is a first-hand document, but it is official propaganda: it does not mention a defeat and makes the enemy numbers large. Shapur himself says why he wrote: that later generations may know his name and power. In the same inscription Shapur proudly records that Philip paid 500,000 dinars for his life, and says he deported the men of Rome from their homes.',
      'Our reading is this: the stone inscriptions of kings are records of power, not of people’s lives; to hear the voice of the burned cities and the deported families one must look elsewhere. In the wars of kings even an emperor’s life is priced. This is our reading, not a report of the evidence.',
    ],
  },
  sources: ['skz', 'ir-shapur1', 'ir-bishapur'],
  link: PROP,
}

export const khosrowIStory: Story = {
  title: B('داستان خسرو انوشیروان، ساده و کوتاه', 'The story of Khosrow I Anushirvan, short and plain'),
  note: B('شش بخش کوتاه. جزئیات جنگ با روم بیشتر از پروکوپیوس است که با خسرو دشمنی داشت؛ منابع ایرانی پسین‌اند و از سنت دربار برآمده‌اند.', 'Six short parts. The details of the wars with Rome are mostly from Procopius, who was hostile to Khosrow; the Iranian sources are late and come from the court tradition.'),
  chapters: [
    {
      id: 'throne',
      title: B('تخت و توطئه', 'The throne and the plot'),
      paras: {
        fa: ['پس از مرگ قباد، پسر بزرگ‌ترش کاووس تخت را خواست، اما بزرگان به وصیت قباد پایبند ماندند و خسرو را شاه کردند. او در آغاز با یوستینیانوس صلح بست. ایران دستاوردهایش در لازیکا را پس داد، روم دستاوردهایش در ارمنستان ایران را، و روم پذیرفت ۱۱ هزار پوند زر برای پاسداری از گذرگاه‌های قفقاز بپردازد. این صلح را «بی‌پایان» نامیدند.',
          'گروهی از بزرگان خواستند پسر زامس، برادر خسرو، را به جای او بنشانند. خسرو توطئه را کشف کرد و توطئه‌گران را کشت. شهبازی می‌گوید شاید این رویداد با سرکوب دوبارهٔ مزدکیان پیوند داشت؛ این حدس است.'],
        en: ['After Kavad’s death his eldest son Kawus claimed the throne, but the nobles kept to Kavad’s will and made Khosrow king. At first he made peace with Justinian. Iran gave back its gains in Lazica, Rome gave back its gains in Iranian Armenia, and Rome agreed to pay 11,000 pounds of gold to guard the Caucasus passes. This peace was called “endless”.',
          'A group of nobles wanted to put the son of Zames, Khosrow’s brother, on the throne instead. Khosrow uncovered the plot and killed the plotters. Shahbazi says this may have been tied to a renewed suppression of the Mazdakites; that is a guess.'],
      },
      sources: ['ir-sasdyn', 'ir-byzir', 'ir-mhd'],
    },
    {
      id: 'tax',
      title: B('مالیات تازه بر پایهٔ پیمایش زمین', 'A new tax based on a land survey'),
      paras: {
        fa: ['کار از پایان پادشاهی قباد آغاز شد و خسرو آن را به انجام رساند. همهٔ زمین‌ها پیمایش شد و مالیات زمین به نرخ ثابت پولی درآمد. به گفتهٔ طبری، هر جریب گندم و جو یک درهم، هر جریب تاک هشت درهم و هر جریب یونجه هفت درهم می‌داد. مالیات در سه یا چهار قسط گرفته می‌شد. موبدان داور بخش‌ها می‌توانستند در سال‌های بد مالیات را بکاهند یا ببخشند و هر شکایتی را می‌شد به دیوان شاه برد.',
          'سرانه بر پایهٔ توان مالی پرداخت‌کننده بود و کسانی که زیر بیست یا بالای پنجاه سال بودند از آن معاف بودند؛ اما معافیت طبقه‌های بالا ماند. کشاورزانی که در آشوب مزدکی زمینشان را از دست داده بودند به زمین بازگردانده شدند. سواران سپاه از این درآمد مزد پولی گرفتند.',
          'پژوهشگران هم‌رأی نیستند. گرینیاسکی نرخ ثابت را برای کشاورز ستمگرانه می‌دانست، چون به خشکسالی و کم‌وزیاد شدن محصول نگاه نمی‌کرد. روبین پاسخ می‌دهد که سازوکار بخشودگی را نباید از یاد برد، و میان اصلاح در زمان خسرو و فرسودگی بعدی فرق می‌گذارد. همهٔ منابع ما متن‌های پسین عربی و فارسی‌اند.'],
        en: ['The work began at the end of Kavad’s reign and Khosrow completed it. All land was surveyed and the land tax became a fixed money rate. According to Tabari, each jarib of wheat and barley paid one dirham, of vines eight dirhams, and of alfalfa seven. The tax was collected in three or four instalments. Priest-judges of the districts could reduce or forgive the tax in bad years, and any complaint could be taken to the king’s court.',
          'The poll tax followed the payer’s means, and those under twenty or over fifty were exempt; but the exemption of the upper classes stayed. Farmers who had lost their land in the Mazdakite upheaval were returned to it. Cavalrymen were paid in money from this income.',
          'Scholars do not agree. Grignaschi saw the fixed rate as harsh on the farmer, since it ignored drought and changing harvests. Rubin answers that the mechanism of remission must not be forgotten, and he separates the reform under Khosrow from the later decay. All our sources are late Arabic and Persian texts.'],
      },
      sources: ['ir-reforms', 'ir-inheritance'],
    },
    {
      id: 'antioch',
      title: B('شکستن صلح و گشودن انطاکیه، ۵۴۰ م.', 'Breaking the peace and the taking of Antioch, 540 CE'),
      paras: {
        fa: ['پس از هشت سال خسرو صلح را شکست. شهبازی می‌گوید یوستینیانوس صلح را برای جنگ در ایتالیا و آفریقا به کار برده بود و فرستادگان گوت‌ها و ارمنیان هم خسرو را برانگیختند. از نگاه روم، پول قفقاز «باج» بود؛ از نگاه ایران، سهم روم در دفاع از مرزی مشترک.',
          'در ۵۴۰ م. خسرو به سوریه تاخت و انطاکیه، بزرگ‌ترین شهر روم در شرق، را گرفت. شهر غارت شد و مردمش به ایران برده شدند. جزئیات این گام تنها از پروکوپیوس است. او در انطاکیه نبود و با خسرو دشمنی داشت؛ تنها گشودن و غارت شهر و کوچاندن مردم را ایرانیکا هم تأیید می‌کند.'],
        en: ['After eight years Khosrow broke the peace. Shahbazi says Justinian had used the peace for wars in Italy and Africa, and envoys of the Goths and Armenians also urged Khosrow on. From Rome’s side the Caucasus money was “tribute”; from Iran’s side it was Rome’s share in defending a common frontier.',
          'In 540 CE Khosrow marched into Syria and took Antioch, Rome’s greatest city in the east. The city was plundered and its people taken to Iran. The details of this step are from Procopius alone. He was not at Antioch and was hostile to Khosrow; only the taking, the plunder and the deportation are confirmed by Iranica as well.'],
      },
      sources: ['procopius2', 'ir-byzir'],
    },
    {
      id: 'veh-antiokh',
      title: B('انطاکیهٔ بهتر خسرو', 'Khosrow’s Better Antioch'),
      paras: {
        fa: ['اسیران را نزدیک تیسفون در شهری تازه نشاند: وه‌انتیوخ‌خسرو، «انطاکیهٔ بهتر خسرو»، که «رومگان» هم خوانده می‌شد. پروکوپیوس می‌گوید برایشان گرمابه و میدان اسب‌دوانی ساخت و آنان را «بندگان شاه» خواند تا زیر دست هیچ فرمانداری نباشند. این‌ها را تنها از او می‌دانیم.'],
        en: ['He settled the captives near Ctesiphon in a new city: Veh-Antiokh-Khosrow, “Khosrow’s Better Antioch”, also called Rumagan. Procopius says he built them baths and a hippodrome and called them “the king’s servants”, so that they would be under no governor. We know this from him alone.'],
      },
      sources: ['procopius2', 'ir-byzir'],
    },
    {
      id: 'wars',
      title: B('جنگ‌های دراز با روم', 'The long wars with Rome'),
      paras: {
        fa: ['لازها از روم بریدند و خسرو را فراخواندند؛ او دژ پترا را در کرانهٔ دریای سیاه گرفت. آتش‌بسی پنج‌ساله بسته شد: یوستینیانوس ۲ هزار پوند زر داد و خسرو بسیاری از اسیران رومی را آزاد کرد، اما لازیکا را نگه داشت. در سال چهارم آتش‌بس روم سپاه به لازیکا فرستاد و جنگ از نو درگرفت. به گفتهٔ شهبازی ایرانیان روی هم رفته پیروز بودند و یوستینیانوس سالی ۴۰۰ پوند زر می‌پرداخت.',
          'در ۵۷۲ م. روم پرداخت زر را بس کرد و جنگ تازه آغاز شد. خسرو، با آنکه پیر و ناتوان بود، خود به میدان رفت و دارا را گرفت. روم آتش‌بس یک‌ساله را به ۴۵ هزار سکهٔ زر خرید. داوری دربارهٔ برنده در این جنگ دراز آسان نیست.'],
        en: ['The Lazi broke from Rome and called Khosrow in; he took the fort of Petra on the Black Sea coast. A five-year truce was made: Justinian paid 2,000 pounds of gold and Khosrow freed many Roman captives, but kept Lazica. In the fourth year of the truce Rome sent an army to Lazica and war broke out again. According to Shahbazi the Iranians were on the whole victorious and Justinian paid 400 pounds of gold a year.',
          'In 572 CE Rome stopped the gold payment and a new war began. Khosrow, though old and frail, took the field himself and captured Dara. Rome bought a one-year truce for 45,000 gold coins. Who won this long war is not easy to judge.'],
      },
      sources: ['procopius2', 'agathias2', 'ir-byzir'],
    },
    {
      id: 'east-south',
      title: B('ترکان، هپتالیان و یمن', 'The Turks, the Hephthalites and Yemen'),
      paras: {
        fa: ['خسرو با سنجبو (ایستمی)، خاقان ترکان، هم‌پیمان شد. دو قدرت در نبردی بزرگ نزدیک بخارا هپتالیان را درهم شکستند و سرزمینشان را در امتداد جیحون میان خود بخش کردند. بیوار این را میان ۵۵۸ و ۵۶۱ م. می‌گذارد؛ شهبازی در یک جا آن را پس از پیمان ۵۶۲ م. می‌آورد. جای نبرد هم تنها «نزدیک بخارا» گفته شده است.',
          'سیف پسر ذی‌یزن برای راندن حبشیان از یمن یاری خواست. خسرو با دودلی ۸۰۰ سوار به فرماندهی وهرز با هشت کشتی فرستاد؛ دو کشتی غرق شد. سپاه در حضرموت پیاده شد، مسروق شاه حبشی را کشت و صنعا را گرفت. تاریخ تقریبی است، و در یک روایت این سپاه از زندانیان بود.',
          'خسرو در ۵۷۹ م. از بیماری درگذشت، هنگامی که جنگ در ارمنستان هنوز ادامه داشت. پسرش هرمز چهارم جانشین شد. سنت ایرانی او را «انوشیروان دادگر» نامید؛ داستان‌هایی مانند زنجیر عدل افسانه‌اند و در این داستان نیامده است.'],
        en: ['Khosrow allied with Sinjibu (Istämi), khagan of the Turks. In a great battle near Bukhara the two powers broke the Hephthalites and divided their land along the Oxus. Bivar places this between 558 and 561 CE; Shahbazi in one place puts it after the treaty of 562 CE. The place of the battle is only said to be “near Bukhara”.',
          'Seif son of Dhu Yazan asked for help to drive the Abyssinians out of Yemen. Khosrow, hesitantly, sent 800 horsemen under Wahriz in eight ships; two sank. The force landed in Hadramawt, killed Masruq, the Abyssinian king, and took Sana’a. The date is approximate, and in one account this force was made of prisoners.',
          'Khosrow died in 579 CE of illness, while the war in Armenia was still going on. His son Hormizd IV succeeded him. Iranian tradition called him “Anushirvan the Just”; tales such as the Chain of Justice are legend and are not told here.'],
      },
      sources: ['ir-hephthalites', 'ir-abna', 'ir-hormozd4', 'ir-sasdyn'],
    },
  ],
}

export const khosrowILens: Lens = {
  title: B('خسرو یکم از عینک مالکیت و آزادی', 'Khosrow I through the lens of property and liberty'),
  paras: {
    fa: [
      HOW.fa,
      'مالیات خسرو دو رو دارد. مالیاتی که از پیش دانسته است و به اندازهٔ زمین است، نه به اندازهٔ محصول، کشاورز را تشویق می‌کند بیشتر بکارد، چون آنچه افزون بر نرخ ثابت به دست آورد از آن خود اوست. پیمایش زمین، اگر درست نگه داشته شود، مرز دارایی هر کس را روشن می‌کند و دست مأمور دلبخواه را می‌بندد. بازگرداندن زمین به کشاورزان رانده‌شده بازگرداندن حق آنان بود.',
      'روی دیگر: همان دفتر ثبت ابزار گرفتن بیشتر هم بود. روبین می‌نویسد این نظام به شاه امکان داد درآمد را پیش‌بینی کند و هزینه را بودجه‌بندی کند، پس بیشتر از همه به سود دولت بود. معافیت بزرگان ماند. قاعدهٔ روشن بهتر از زور بی‌قاعده است، اما قاعده‌ای که تنها شاه می‌نویسد و تنها شاه می‌تواند بشکند، حق به معنای امروزی نیست.',
      'در پایان، کتاب «هزار داوری» (مادیان هزار دادستان) از دو نسل پس از او نشان می‌دهد که در ایران ساسانی دارایی موضوع دادگاه بود، نه فقط بخشش روز به روز شاه. این کتاب از خود خسرو نیست. این برداشت ماست.',
    ],
    en: [
      HOW.en,
      'Khosrow’s tax has two faces. A tax known in advance and set by the land, not by the harvest, encourages the farmer to sow more, since what he gains above the fixed rate is his own. A land survey, if kept honestly, makes each person’s boundary clear and ties the hand of an arbitrary official. Returning land to dispossessed farmers was returning their right.',
      'The other face: the same register was also a tool for taking more. Rubin writes that the system let the king forecast income and budget spending, so it served the state most of all. The exemption of the nobles stayed. A clear rule is better than rule-less force, but a rule that only the king writes and only the king may break is not a right in the modern sense.',
      'Finally, the book “A Thousand Judgements” (Mādayān ī Hazār Dādestān), from two generations after him, shows that in Sasanian Iran property was a matter for courts, not only the king’s day-to-day favour. The book is not by Khosrow himself. This is our reading.',
    ],
  },
  sources: ['ir-reforms', 'ir-mhd', 'ir-inheritance'],
  link: PROP,
}

export const yazdegerdIIIStory: Story = {
  title: B('داستان یزدگرد سوم، ساده و کوتاه', 'The story of Yazdegerd III, short and plain'),
  note: B('پنج بخش کوتاه، بر پایهٔ مورونی در ایرانیکا. منابع جنگ‌ها عربی و پسین‌اند و تاریخ بیشتر نبردها محل بحث است.', 'Five short parts, after Morony in Iranica. The sources for the wars are Arabic and late, and the dates of most battles are debated.'),
  chapters: [
    {
      id: 'boy-king',
      title: B('شاهی در کودکی', 'A king in childhood'),
      paras: {
        fa: ['به گفتهٔ طبری، مردم استخر یزدگرد، پسر شهریار و نوهٔ خسرو دوم، را که از کشتار شیرویه به آنجا برده بودند، شاه کردند. در ۶۳۲ م. او تخت را گرفت و بحران جانشینی پایان یافت. سن او را هشت، شانزده یا بیست‌ویک سال گفته‌اند؛ بازورث هشت را محتمل‌تر می‌داند، چون سکه‌هایش تا سال دهم او را بی‌ریش نشان می‌دهد. در همان سال‌ها سپاهیان مسلمان عرب به عراق رسیدند.'],
        en: ['According to Tabari, the people of Istakhr made Yazdegerd, son of Shahriyar and grandson of Khosrow II, king; he had been taken there to escape Shirōy’s massacre. In 632 CE he took the throne and the succession crisis ended. His age is given as eight, sixteen or twenty-one; Bosworth thinks eight more likely, since his coins show him beardless until his tenth year. In those same years Arab Muslim armies reached Iraq.'],
      },
      sources: ['tabari15', 'ir-arab2'],
    },
    {
      id: 'qadisiya',
      title: B('قادسیه', 'Qadisiya'),
      paras: {
        fa: ['پس از یورش خالد بن ولید در ۶۳۳، ایرانیان در نبرد پل (۶۳۴) پیروز شدند اما در بویب (۶۳۵) شکست خوردند. سپس عمر سعد بن ابی‌وقاص را فرستاد. رستم، پسر فرخ‌هرمز، با سپاهی بزرگ و سی فیل در قادسیه رو به او ایستاد. پس از چهار ماه نبردی سه‌روزه درگرفت؛ رستم کشته شد و سپاهش از هم پاشید. حدود ۴۰۰۰ سپاهی ایرانی به مسلمانان پیوستند.',
          'تاریخ روشن نیست: مورونی به احتمال زیاد ژوئن ۶۳۷ می‌گوید، دیگران ۶۳۶ یا ۶۳۷، و پورشریعتی بر پایهٔ سکه‌ها ۶۳۴ یا ۶۳۵. لونتال می‌گوید بیشتر جزئیات را داستان‌گویان ساخته‌اند و قادسیه قطعی نبود؛ ایران پس از آن سال‌ها ایستادگی کرد.'],
        en: ['After Khalid ibn al-Walid’s raid in 633, the Iranians won the battle of the Bridge (634) but lost at Buwayb (635). Then Umar sent Sa’d ibn Abi Waqqas. Rostam, son of Farrokh-Hormizd, faced him at Qadisiya with a large army and thirty elephants. After four months a three-day battle was fought; Rostam was killed and his army scattered. About 4,000 Iranian soldiers joined the Muslims.',
          'The date is unclear: Morony says most probably June 637, others 636 or 637, and Pourshariati, from coins, 634 or 635. Lowenthal says most details were made up by storytellers and that Qadisiya was not decisive; Iran resisted for years afterwards.'],
      },
      sources: ['ir-qadesiya', 'ir-arab2'],
    },
    {
      id: 'ctesiphon',
      title: B('افتادن تیسفون', 'The fall of Ctesiphon'),
      paras: {
        fa: ['پس از قادسیه سعد به مداین رسید. پادگان به‌اردشیر آن را رها کرد و پل را برید، اما مسلمانان از دجله گذشتند. یزدگرد خانواده‌اش را به حلوان فرستاد و گریخت. سعد بیشتر گنج شاهی را گرفت و مردم کاخ سفید با پرداخت باج امان یافتند. پس‌دار ساسانی در جلولاء سخت شکست خورد.',
          'مورونی می‌گوید عراق مهم‌ترین بخش شاهنشاهی بود: پایتخت، رأس دستگاه اداری و حدود یک‌سوم درآمد سالانه. با آن، گنج و بسیاری از سپاهیان و بزرگان هم از دست رفت.'],
        en: ['After Qadisiya Sa’d reached Ctesiphon. The garrison of Veh-Ardashir left it and cut the pontoon bridge, but the Muslims crossed the Tigris. Yazdegerd sent his family to Holwan and fled. Sa’d took most of the royal treasure and the people of the White Palace were spared by paying tribute. The Sasanian rearguard was badly beaten at Jalula.',
          'Morony says Iraq was the most important part of the empire: the capital, the head of the administration and about a third of the yearly revenue. With it went the treasure and many soldiers and nobles.'],
      },
      sources: ['ir-arab2', 'ir-qadesiya'],
    },
    {
      id: 'nahavand',
      title: B('نهاوند', 'Nahavand'),
      paras: {
        fa: ['یزدگرد در جبال سپاهی تازه گرد آورد و به نهاوند فرستاد تا راه پیشروی مسلمانان را ببندد. عمر سپاهیان کوفه و بصره را زیر فرمان نعمان بن مقرن یکی کرد. نبرد چند روز کشید و هر دو سو کشتهٔ بسیار دادند؛ نعمان و فرماندهٔ ایرانی، مردانشاه، کشته شدند. تاریخ محل بحث است: مورونی تابستان ۶۴۲ می‌گوید، منابع عربی میان ۶۳۹ و ۶۴۱. روند نبرد را به دشواری می‌توان بازسازی کرد.',
          'پس از نهاوند شهرها یکی‌یکی با پیمان باج تسلیم شدند. در پیمان ری و آذربایجان، به گفتهٔ مورونی، آتشکده‌ها نباید ویران می‌شدند و مردم نباید کشته یا برده می‌شدند.'],
        en: ['Yazdegerd gathered a fresh army in the Jibal and sent it to Nahavand to block the Muslim advance. Umar united the armies of Kufa and Basra under Nu’man ibn Muqarrin. The battle lasted several days and both sides lost many; Nu’man and the Iranian commander Mardanshah were killed. The date is debated: Morony says summer 642, Arabic sources between 639 and 641. The course of the battle can hardly be reconstructed.',
          'After Nahavand the cities surrendered one by one by tribute treaties. In the treaty of Rayy and Azerbaijan, says Morony, fire temples were not to be destroyed and people were not to be killed or enslaved.'],
      },
      sources: ['ir-nehavand', 'ir-arab2'],
    },
    {
      id: 'flight',
      title: B('گریز و مرگ در مرو', 'Flight and death at Merv'),
      paras: {
        fa: ['یزدگرد از اصفهان به استخر و گور رفت، سپس به کرمان و سیستان و سرانجام به مرو. مورونی می‌گوید او با خواستن مالیات پس‌افتاده پشتیبانی فرماندار سیستان را از دست داد. ماهویه، مرزبان مرو، از خواسته‌های مالی شاه ناخشنود بود، با نیزک طرخان هپتالی هم‌پیمان شد و یاران شاه را شکست داد. یزدگرد در گریز، به روایت طبری، به دست آسیابانی کشته شد؛ روایت‌ها دربارهٔ جزئیات یکسان نیستند. سال مرگ را ۶۵۱ می‌دانند.',
          'پسرش پیروز در سیستان جا گرفت و دربار تانگ او را در ۶۶۲ «شاه پارس» خواند. پیروز حدود ۶۷۹ در چانگ‌آن درگذشت و پسرش نرسه بیست سال در تخارستان با عرب‌ها جنگید.'],
        en: ['Yazdegerd went from Isfahan to Istakhr and Gor, then to Kerman and Sistan and finally to Merv. Morony says that by demanding back taxes he lost the support of the governor of Sistan. Mahoe, the marzban of Merv, was displeased by the king’s money demands, allied with Nizak Tarkhan of the Hephthalites and defeated the king’s men. In flight Yazdegerd was, according to Tabari, killed by a miller; the accounts differ in detail. His death is placed in 651.',
          'His son Peroz settled in Sistan and the Tang court named him “King of Persia” in 662. Peroz died about 679 at Chang’an and his son Narseh fought the Arabs in Tokharistan for twenty years.'],
      },
      sources: ['tabari5', 'tabari15', 'ir-china15', 'ir-arab2'],
    },
  ],
}

export const yazdegerdIIILens: Lens = {
  title: B('یزدگرد سوم از عینک مالکیت و آزادی', 'Yazdegerd III through the lens of property and liberty'),
  paras: {
    fa: [
      HOW.fa,
      'مورونی دلایل شکست را برمی‌شمارد: کشمکش طبقاتی و دینی، نبود پشتیبانی مردمی از دولتی نخبه‌سالار، ستیز بزرگان، بی‌ثباتی خاندانی و هزینهٔ جنگ دراز با روم. حدود ۴۰۰۰ سپاهی ایرانی به پیروزمندان پیوستند.',
      'برداشت ما این است: دولتی که مردم در نگه داشتنش سودی نمی‌بینند، در روز سختی تنها می‌ماند. پیمان‌هایی که جان و دارایی را در برابر باج امان می‌داد، برای بسیاری از مردم از جنگ برای شاهی گریزان سودمندتر بود. این برداشت ماست، نه گزارش سند.',
    ],
    en: [
      HOW.en,
      'Morony lists the reasons for the defeat: class and religious conflict, a lack of popular support for an elite state, strife among the nobles, dynastic instability and the cost of the long war with Rome. About 4,000 Iranian soldiers joined the victors.',
      'Our reading is this: a state in which people see no benefit in keeping it is left alone on the hard day. Treaties that spared life and property for tribute were, for many people, worth more than a war for a fleeing king. This is our reading, not a report of the evidence.',
    ],
  },
  sources: ['ir-arab2', 'ir-nehavand'],
  link: PROP,
}
