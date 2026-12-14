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
        fa: ['در ۲۸ آوریل ۲۲۴ م. در دشت هرمزدگان در ماد، اردشیر اردوان چهارم، آخرین شاه بزرگ اشکانی، را شکست داد. اردوان کشته شد. اردشیر هنوز در میدان خود را «شاهنشاه» خواند و گاه‌شماری تازه‌ای هم از همین سال آغاز کرد. تاریخ روز از نولدکه است و سال را کتیبهٔ بیشاپور تأیید می‌کند. جای دقیق دشت معلوم نیست. روایت ما روایت پیروز است. نامه‌نگاری اردشیر و اردوان در طبری، به گفتهٔ ایرانیکا، بیشتر نمایشی ادبی است.'],
        en: ['On 28 April 224 CE on the plain of Hormozdgan in Media Ardashir defeated Artabanus IV, the last great Arsacid king. Artabanus was killed. Ardashir called himself “king of kings” still on the battlefield and began a new era from that year. The day is from Nöldeke and the year is confirmed by the Bishapur inscription. The exact place of the plain is not known. Our account is the winner’s. The letters between Ardashir and Artabanus in Tabari are, says Iranica, mostly literary drama.'],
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
        fa: ['کمابیش همهٔ منابع ساخت شهر گور (اردشیرخوره، فیروزآباد امروز) را به اردشیر نسبت می‌دهند: دایره‌ای با بیست خیابان شعاعی، دیواری از گل کوبیده و خندقی ۳۵ متری. بعدها عضدالدوله نامش را فیروزآباد کرد.',
          'اردشیر سه نقش دیهیم‌ستانی ساخت: در فیروزآباد، نقش رجب و نقش رستم. در نقش رستم، شاه و اورمزد هر دو سوارند و اورمزد حلقهٔ شاهی را به اردشیر می‌دهد. کتیبه‌ای به پارسی میانه، پارتی و یونانی او را «مزداپرست، شاهنشاه ایران، که نژاد از ایزدان دارد» می‌خواند.'],
        en: ['Nearly all sources attribute the founding of the city of Gor (Ardashir-Khwarrah, today Firuzabad) to Ardashir: a circle with twenty radial streets, a wall of pounded clay and a 35-metre moat. Later Adud al-Dawla renamed it Firuzabad.',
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
