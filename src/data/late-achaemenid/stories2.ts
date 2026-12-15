/**
 * Plain stories and the site's own reading for Darius II. Every sentence rests on a source the
 * dossier already cites (ids into dariusII.sources). Greek accounts carry the teller's name.
 */
import type { Lens, Story } from '../featured/types'

const B = (fa: string, en: string) => ({ fa, en })

export const dariusIIStory: Story = {
  title: B('داستان داریوش دوم، ساده و کوتاه', 'The story of Darius II, short and plain'),
  note: B('پنج بخش کوتاه، حدود سه دقیقه. بیشتر آنچه می‌دانیم از نوشتهٔ یونانیان است و در متن یادآوری می‌کنیم.', 'Five short parts, about three minutes. Most of what we know comes from Greek writers, and the text reminds you where it matters.'),
  chapters: [
    {
      id: 'rise',
      title: B('شاهزاده‌ای از هیرکانی', 'A prince from Hyrcania'),
      paras: {
        fa: [
          'او اخوس نام داشت، پسر اردشیر یکم از زنی بابلی و ساتراپ هیرکانی. با خواهر ناتنی‌اش پروشات ازدواج کرد (کتسیاس). در زمستان ۴۲۴/۴۲۳ پ.م. پس از مرگ پدر و کشته شدن خشایارشای دوم، با پشتیبانی سواران و ساتراپ‌ها بر سغدیانوس پیروز شد و نام شاهی «داریوش» گرفت.',
          'یونانیان او را «نوتوس» (حرام‌زاده) خواندند، چون مادرش ملکه نبود. این لقب دیر پیدا می‌شود و داوری یونانی است؛ در دربار هخامنشی پسر زنی غیرملکه هم می‌توانست شاه شود.',
        ],
        en: [
          'His name was Ochus, a son of Artaxerxes I by a Babylonian woman, and satrap of Hyrcania. He married his half-sister Parysatis (Ctesias). In the winter of 424/423 BCE, after his father’s death and the killing of Xerxes II, he beat Sogdianus with the support of the horsemen and the satraps and took the royal name Darius.',
          'The Greeks called him Nothos (“the Bastard”), because his mother was not the queen. The nickname appears late and it is a Greek judgement; at the Achaemenid court the son of a non-queen could become king.',
        ],
      },
      sources: ['ctesias', 'ir-d2', 'ir-a2'],
    },
    {
      id: 'revolts',
      title: B('شاهی پر از شورش', 'A reign full of revolts'),
      paras: {
        fa: [
          'کتسیاس از چند شورش می‌گوید: برادر تنی شاه، ارسیتس، با آرتوفیوس شورید و هر دو با قول امان تسلیم و سپس کشته شدند. پیسوثنس، ساتراپ سارد، شورید و تیسافرن مزدوران او را با پول خرید. پسر او آمورگس در کاریه ایستادگی کرد تا در ۴۱۲ اسیر شد. گزنفون شورش ماد را هم می‌آورد.',
          'ایرانیکا می‌گوید بسیاری از این شورش‌ها کار ساتراپ‌هایی بود که خاندانشان نسل‌ها در یک سرزمین حکم رانده بود. در ۴۱۰ در مصر هم نشانه‌هایی از آشوب پیدا شد و پس از مرگ داریوش مصر جدا شد.',
        ],
        en: [
          'Ctesias tells of several revolts: the king’s full brother Arsites revolted with Artyphius, and both surrendered on a promise of safety and were then killed. Pissuthnes, satrap of Sardis, revolted and Tissaphernes bought his mercenaries with money. Pissuthnes’ son Amorges held out in Caria until he was captured in 412. Xenophon also mentions a revolt in Media.',
          'Iranica says many of these revolts were the work of satraps whose families had ruled one land for generations. In 410 signs of unrest appeared in Egypt too, and after Darius’s death Egypt broke away.',
        ],
      },
      sources: ['ctesias', 'xen-hell', 'ir-d2', 'ir-elephantine', 'thuc'],
    },
    {
      id: 'money',
      title: B('جنگ با پول', 'A war won with money'),
      paras: {
        fa: [
          'آتن و اسپارت در جنگ پلوپونز بودند. در ۴۱۲ پ.م. اسپارت و شاه سه پیمان بستند و توکودیدس متن هر سه را آورده است. شاه پول ناوگان اسپارت را می‌داد و اسپارت شهرهای یونانی آسیا را به او وامی‌گذاشت. پیمان سوم می‌گوید سرزمین شاه در آسیا از آنِ شاه است و او هر چه بخواهد با آن می‌کند.',
          'داریوش در ۴۰۸/۴۰۷ پسر کوچک‌ترش کوروش را فرمانده نیروهای غرب کرد. کوروش با لوساندر اسپارتی دوست شد و مزد ملوانان را بالا برد. ناوگانی که با این پول ساخته شد، آتن را در ائگوس‌پوتامی (۴۰۵) شکست داد و آتن در ۴۰۴ تسلیم شد.',
        ],
        en: [
          'Athens and Sparta were at war in the Peloponnesian War. In 412 BCE Sparta and the king made three treaties, and Thucydides gives the text of all three. The king paid the Spartan fleet and Sparta left the Greek cities of Asia to him. The third treaty says the king’s land in Asia is the king’s and he may do with it what he likes.',
          'In 408/407 Darius made his younger son Cyrus commander of the western forces. Cyrus became friends with the Spartan Lysander and raised the sailors’ pay. The fleet built with this money beat Athens at Aegospotami (405), and Athens surrendered in 404.',
        ],
      },
      sources: ['thuc', 'xen-hell', 'ir-d2'],
    },
    {
      id: 'people',
      title: B('دهقانان بابل و سربازان الفانتین', 'Babylonian farmers and the soldiers of Elephantine'),
      paras: {
        fa: [
          'در بایگانی موراشو در نیپور می‌بینیم دارندگان زمین‌های خدمتی (زمین کمان، اسب، گردونه) در سال دوم داریوش بیشتر زمین را گرو می‌گذاشتند. استولپر این را شاید پیامد هزینه‌های جنگی آن سال می‌داند. زمین خدمتی ملک کامل نبود: دارنده نمی‌توانست آن را بفروشد، اما می‌توانست اجاره دهد و گرو بگذارد.',
          'در الفانتین، در مرز جنوبی مصر، پادگانی یهودی و آرامی بایگانی قرارداد، جهیزیه و دعوا برجا گذاشت. در ۴۱۰ کاهنان خنوم با همدستی فرمانده محلی پرستشگاه یهو را ویران کردند، آن هم در غیاب ساتراپ. در ۴۰۷ جامعه به فرماندار یهودا دادخواست داد و پاسخی گرفت که بازسازی را با آرد و بخور سفارش می‌کرد.',
        ],
        en: [
          'In the Murašû archive at Nippur we see that holders of service lands (bow, horse and chariot land) pledged more land in Darius’s second year. Stolper thinks this may have been a result of that year’s war costs. Service land was not full ownership: the holder could not sell it, but could rent it out and pledge it.',
          'At Elephantine, on Egypt’s southern border, a Jewish and Aramaic garrison left an archive of contracts, dowries and lawsuits. In 410 the priests of Khnum, with the help of the local commander, destroyed the temple of Yahu, while the satrap was away. In 407 the community petitioned the governor of Judah and got an answer recommending that it be rebuilt with flour and incense.',
        ],
      },
      sources: ['stolper1985', 'stolper1983', 'cowley', 'porten', 'ir-elephantine'],
    },
    {
      id: 'end',
      title: B('بیماری و جانشینی', 'Illness and succession'),
      paras: {
        fa: [
          'داریوش در لشکرکشی به کادوسیان بیمار شد، دو پسرش را نزد خود خواند و در بابل مرد، در ۴۰۵/۴۰۴ پ.م. (گزنفون، آناباسیس؛ کتسیاس). پسر بزرگ، ارشک، با نام اردشیر دوم شاه شد.',
          'پروشات کوروش را شایسته‌تر می‌دانست. این کشمکش به شورش کوروش و نبرد کوناکسا در ۴۰۱ انجامید. یکی از آرامگاه‌های بی‌کتیبهٔ نقش رستم به داریوش دوم نسبت داده می‌شود.',
        ],
        en: [
          'Darius fell ill on a campaign against the Cadusians, called his two sons to him and died in Babylon, in 405/404 BCE (Xenophon, Anabasis; Ctesias). The elder son, Arsaces, became king as Artaxerxes II.',
          'Parysatis thought Cyrus the more fitting. This quarrel led to the revolt of Cyrus and the battle of Cunaxa in 401. One of the inscription-less tombs at Naqsh-e Rostam is attributed to Darius II.',
        ],
      },
      sources: ['xen-anab', 'ctesias', 'ir-d2', 'xen-hell'],
    },
  ],
}

export const dariusIILens: Lens = {
  title: B('داریوش دوم از عینک مالکیت و آزادی', 'Darius II through the lens of property and liberty'),
  paras: {
    fa: [
      'ما در این سایت تاریخ ایران را با یک پرسش می‌خوانیم: جان، خانه و دسترنج مردم چقدر از دست‌درازی قدرت در امان بود؟',
      'دوران داریوش دوم دو چهره دارد. در پیمان‌ها، کشور ملک شخصی شاه است و شهرهای یونانی میان دو قدرت دست‌به‌دست می‌شوند. اما در بایگانی‌های نیپور و الفانتین مردمان عادی، از دهقان بابلی تا سرباز یهودی، زمین اجاره می‌کنند، وام می‌گیرند، خانه می‌فروشند و دادخواست می‌نویسند.',
      'برداشت ما این است: امنیت این حق‌ها به قاعده‌های محلی و کارگزاران وابسته بود، و هر جا آنان شکستند، حق هم شکست؛ ویرانی پرستشگاه الفانتین نمونهٔ آن است. مالکیتی که تنها به حسن‌نیت مقام محلی بند است ناپایدار می‌ماند. این تصویر برداشت ماست، نه گزارش سند.',
    ],
    en: [
      'On this site we read the history of Iran with one question: how safe were people’s lives, homes and earnings from the reach of power?',
      'The time of Darius II has two faces. In the treaties the land is the king’s personal property, and the Greek cities pass between two powers. But in the archives of Nippur and Elephantine ordinary people, from the Babylonian farmer to the Jewish soldier, rent land, take loans, sell houses and write petitions.',
      'Our reading is this: the safety of these rights depended on local rules and on officials, and where those failed, the rights failed too; the destruction of the temple at Elephantine is an example. Ownership that hangs only on the good will of a local official stays fragile. This picture is our reading, not a report of the evidence.',
    ],
  },
  sources: ['stolper1985', 'cowley', 'thuc', 'ir-elephantine'],
  link: { href: B('/property', '/en/property'), label: B('حقوق مالکیت در تاریخ ایران', 'Property rights in the history of Iran') },
}
