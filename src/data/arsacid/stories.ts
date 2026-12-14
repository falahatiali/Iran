/**
 * Plain stories and the site's own reading for the founders of Parthia: Arsaces I and Mithridates I.
 * Every sentence rests on a source the dossiers already cite (ids into the king's own sources).
 * Parthian history is told by outsiders (Justin, Strabo), and the text says so.
 */
import type { Lens, Story } from '../featured/types'

const B = (fa: string, en: string) => ({ fa, en })
const PROP = { href: B('/property', '/en/property'), label: B('حقوق مالکیت در تاریخ ایران', 'Property rights in the history of Iran') }
const HOW = B('ما در این سایت تاریخ ایران را با یک پرسش می‌خوانیم: جان، خانه و دسترنج مردم چقدر از دست‌درازی قدرت در امان بود؟', 'On this site we read the history of Iran with one question: how safe were people’s lives, homes and earnings from the reach of power?')

export const arsacesIStory: Story = {
  title: B('داستان ارشک یکم، ساده و کوتاه', 'The story of Arsaces I, short and plain'),
  note: B('چهار بخش کوتاه. از ارشک هیچ نوشتهٔ هم‌روزگار نمانده و داستانش را یوستینوس و استرابون سده‌ها بعد نوشته‌اند.', 'Four short parts. Nothing written in his own time survives, and his story was written centuries later by Justin and Strabo.'),
  chapters: [
    {
      id: 'parni',
      title: B('سرکردهٔ پرنی‌ها', 'Chief of the Parni'),
      paras: {
        fa: ['پرنی‌ها یکی از سه تیرهٔ داهه بودند، سوارکاران نیمه‌کوچ‌رو. استرابون می‌گوید به آستاوئنه، درهٔ اترک در شمال خراسان امروز، آمدند. ارشک سرکردهٔ آنان بود. استرابون او را «سکایی» می‌داند، اما روایت دیگری هم می‌آورد که او باختری بود. یوستینوس می‌گوید تبارش نامعلوم بود.'],
        en: ['The Parni were one of the three tribes of the Dahae, half-nomad horsemen. Strabo says they came to Astauene, the Atrek valley in what is now north Khorasan. Arsaces was their chief. Strabo calls him a “Scythian”, but also gives another account in which he was a Bactrian. Justin says his descent was unknown.'],
      },
      sources: ['strabo', 'justin', 'ir-arsacids'],
    },
    {
      id: 'king',
      title: B('شاه شدن در اساک', 'Becoming king at Asaak'),
      paras: {
        fa: ['حدود ۲۴۷ پ.م. در جایی به نام «اساک» ارشک را شاه خواندند. جای اساک دانسته نیست. این سال آغاز «تقویم اشکانی» شد و بعدها اسناد بابلی و پارتی با آن تاریخ می‌خوردند. سال ۲۴۷ قطعی است؛ اینکه همان سال تاج‌گذاری ارشک بود و جای اساک، استنباطی است.'],
        en: ['About 247 BCE Arsaces was proclaimed king at a place called Asaak. Where Asaak was is not known. This year began the “Arsacid era”, by which later Babylonian and Parthian documents were dated. The year 247 is certain; that it was the year of Arsaces’s accession, and the place of Asaak, are inferences.'],
      },
      sources: ['ir-arsacids', 'nisa-ostraca', 'sellwood'],
    },
    {
      id: 'parthia',
      title: B('گرفتن پارت', 'Taking Parthia'),
      paras: {
        fa: [
          'آندراگوراس، ساتراپ سلوکی پارت، خود را مستقل کرده بود. پرنی‌ها به پارت تاختند و او کشته شد؛ سپس هیرکانی را هم گرفتند. نام «پارتی» از همین ساتراپی بر آنان ماند. یوستینوس این را راهزنی می‌خواند.',
          'سلوکوس دوم برای پس‌گرفتن پارت آمد. یوستینوس از پیروزی ارشک می‌گوید و اینکه پارتیان آن روز را «آغاز آزادی» خود جشن می‌گرفتند. ایرانیکا علت عقب‌نشینی سلوکوس را بیشتر آشوب در آسیای کوچک می‌داند. منبعی هم‌روزگار نمانده.',
        ],
        en: [
          'Andragoras, the Seleucid satrap of Parthia, had made himself independent. The Parni attacked Parthia and he was killed; then they took Hyrcania too. They kept the name “Parthians” from this satrapy. Justin calls it banditry.',
          'Seleucus II came to take Parthia back. Justin speaks of a victory of Arsaces and says the Parthians celebrated that day as the “beginning of their freedom”. Iranica thinks Seleucus withdrew rather because of unrest in Asia Minor. No source of the time survives.',
        ],
      },
      sources: ['justin', 'strabo', 'ir-arsacids', 'bivar'],
    },
    {
      id: 'name',
      title: B('نامی که پنج سده ماند', 'A name that lasted five centuries'),
      paras: {
        fa: ['به گفتهٔ یوستینوس ارشک نزد پارتیان همان‌قدر یادماندنی بود که کوروش نزد پارسیان، و از آن پس همهٔ شاهان را «ارشک» خواندند. سکه‌ها هم این را تأیید می‌کنند: تقریباً همهٔ سکه‌های پارتی نام «ارشک» دارند، نه نام شخصی شاه. اشکانیان بعدها نسب خود را به اردشیر دوم هخامنشی رساندند؛ این تبلیغ خود دودمان بود، نه سند.'],
        en: ['Justin says Arsaces was as memorable to the Parthians as Cyrus to the Persians, and that from then on all the kings were called “Arsaces”. The coins agree: nearly all Parthian coins carry the name “Arsaces”, not the king’s own name. The Arsacids later traced their line to Artaxerxes II of the Achaemenids; that was the dynasty’s own propaganda, not a document.'],
      },
      sources: ['justin', 'sellwood', 'ir-arsacids'],
    },
  ],
}

export const arsacesILens: Lens = {
  title: B('ارشک یکم از عینک مالکیت و آزادی', 'Arsaces I through the lens of property and liberty'),
  paras: {
    fa: [
      HOW.fa,
      'از ارشک یکم هیچ قانون یا قراردادی نمانده تا از آن دربارهٔ مالکیت چیزی بگوییم. آنچه هست تصویر دو دشمن اوست: یوستینوس او را راهزن می‌خواند و پارتیان او را آغازگر آزادی خود. هر دو برداشت از یک رویداد است: مردمی دیگر زمین و شهرهایی را گرفتند که سلوکیان بر آن حکم می‌راندند.',
      'برداشت ما این است: «تبار راهزن» دید دشمنان رومی و یونانی است و «نسب هخامنشی» تبلیغ خود دودمان؛ هیچ‌کدام سند بی‌طرف نیست. هر قدرت تازه‌ای افسانهٔ بنیان‌گذار می‌سازد، و خواننده باید روایت رسمی را از سند جدا کند. این برداشت ماست، نه گزارش سند.',
    ],
    en: [
      HOW.en,
      'Nothing of Arsaces I survives, no law or contract, from which we could say anything about ownership. What survives is the picture drawn by two parties: Justin calls him a bandit, and the Parthians the beginner of their freedom. Both are views of one event: another people took land and cities that the Seleucids had ruled.',
      'Our reading is this: the “bandit descent” is the view of Roman and Greek enemies and the “Achaemenid ancestry” is the dynasty’s own propaganda; neither is a neutral document. Every new power makes a founder’s legend, and the reader must keep the official story apart from the documents. This is our reading, not a report of the evidence.',
    ],
  },
  sources: ['justin', 'strabo', 'ir-arsacids'],
  link: PROP,
}

export const mithridatesIStory: Story = {
  title: B('داستان مهرداد یکم، ساده و کوتاه', 'The story of Mithridates I, short and plain'),
  note: B('پنج بخش کوتاه. تاریخ‌های ۱۴۸ و ۱۴۱ پ.م. از اسناد هم‌روزگارند و بقیه از یوستینوس و استرابون.', 'Five short parts. The dates 148 and 141 BCE come from documents of the time, the rest from Justin and Strabo.'),
  chapters: [
    {
      id: 'brother',
      title: B('برادر شاه', 'The king’s brother'),
      paras: {
        fa: ['فرهاد یکم پسران خود را کنار گذاشت و تخت را به برادرش مهرداد داد، «مردی با توانایی شگفت» (یوستینوس ۴۱.۵.۱۰). سنت پادشاهی او را حدود ۱۷۱ تا ۱۳۸ پ.م. می‌گذارد؛ آسار بر پایهٔ لوح‌های بابلی و سکه‌ها ۱۶۵ تا ۱۳۲ می‌گوید.'],
        en: ['Phraates I passed over his sons and gave the throne to his brother Mithridates, “a man of rare ability” (Justin 41.5.10). Tradition puts his reign at about 171 to 138 BCE; Assar, from Babylonian tablets and coins, says 165 to 132.'],
      },
      sources: ['justin', 'ir-arsacids', 'assar'],
    },
    {
      id: 'east',
      title: B('جنگ در خاور', 'War in the east'),
      paras: {
        fa: ['نخستین جنگ‌ها احتمالاً با پادشاهی یونانی‌باختری اوکراتیدس بود. استرابون می‌گوید پارتیان او را «به زور سلاح» از بخشی از باختر محروم کردند. آریا (هرات) و مرگیانه (مرو) پارتی شدند. تاریخ و گستره محل بحث است: ایرانیکا ۱۶۰ تا ۱۵۵ و اولبریشت ۱۶۳ تا ۱۵۵.'],
        en: ['The first wars were probably against the Greco-Bactrian kingdom of Eucratides. Strabo says the Parthians deprived him of part of Bactria “by force of arms”. Aria (Herat) and Margiana (Merv) became Parthian. The date and extent are debated: Iranica 160 to 155, Olbrycht 163 to 155.'],
      },
      sources: ['strabo', 'ir-arsacids', 'olbrycht2010'],
    },
    {
      id: 'media',
      title: B('ماد و بیستون', 'Media and Bisotun'),
      paras: {
        fa: ['پس از جنگی با فراز و نشیب، ماد به دست پارتیان افتاد و مهرداد مردی به نام بغاسیس را بر آن گماشت (یوستینوس). کتیبه‌ای یونانی در بیستون با تاریخ ژوئن ۱۴۸ پ.م. هنوز از فرماندار سلوکی نام می‌برد؛ پس گشایش ماد پس از آن بود. این آخرین گواه فرمانروایی سلوکی در ماد است.'],
        en: ['After a war of ups and downs, Media fell to the Parthians and Mithridates set a man named Bagasis over it (Justin). A Greek inscription at Bisotun dated June 148 BCE still names a Seleucid governor; so the conquest of Media came after that. It is the last evidence of Seleucid rule in Media.'],
      },
      sources: ['justin', 'ir-arsacids', 'bivar'],
    },
    {
      id: 'babylon',
      title: B('بابل و سلوکیه', 'Babylonia and Seleucia'),
      paras: {
        fa: [
          'مهرداد به میان‌رودان آمد و در سلوکیهٔ دجله، بزرگ‌ترین شهر یونانی شرق، شاه شناخته شد. یک متن میخی از اوروک، به تاریخ ۱۲ اکتبر ۱۴۱، با سال پادشاهی ارشک تاریخ خورده است: کاتبان و دادگاه‌های بابل شاه تازه را پذیرفتند.',
          'مهرداد در سکه‌هایش، با ریش و دیهیم یونانی، خود را «دوستدار یونانیان» خواند. ایرانیکا این را بیشتر ابزاری سیاسی برای شهرهای یونانی می‌داند تا دل‌بستگی فرهنگی.',
        ],
        en: [
          'Mithridates came to Mesopotamia and was recognised as king at Seleucia on the Tigris, the greatest Greek city of the east. A cuneiform text from Uruk, dated 12 October 141, is dated by the year of Arsaces’s reign: the scribes and courts of Babylon accepted the new king.',
          'On his coins, with a Greek beard and diadem, Mithridates called himself “Philhellene”, friend of the Greeks. Iranica thinks this a political tool towards the Greek cities rather than a cultural attachment.',
        ],
      },
      sources: ['diaries', 'ir-arsacids', 'sellwood'],
    },
    {
      id: 'end',
      title: B('اسیر کردن دمتریوس و الیمائیس', 'Capturing Demetrius and taking Elymais'),
      paras: {
        fa: ['دمتریوس دوم سلوکی برای پس‌گرفتن شرق آمد، شکست خورد و اسیر شد. مهرداد او را به هیرکانی فرستاد و دخترش رودوگونه را به همسری‌اش داد. یوستینوس می‌گوید با شاه الیمائیان جنگید و آن قوم را هم به قلمرو خود افزود؛ شوش و معابد ثروتمند الیمائیس به دست پارتیان افتاد. یوستینوس می‌گوید پارت را «از کوه قفقاز تا رود فرات» گستراند و «در پیری محترم» درگذشت. پسرش فرهاد دوم جانشین شد.'],
        en: ['Demetrius II of the Seleucids came to retake the east, was beaten and captured. Mithridates sent him to Hyrcania and gave him his daughter Rhodogune in marriage. Justin says he fought the king of the Elymaeans and added that people to his realm; Susa and the rich temples of Elymais fell to the Parthians. Justin says he spread Parthia “from the Caucasus to the Euphrates” and died “respected in old age”. His son Phraates II succeeded him.'],
      },
      sources: ['justin', 'ir-arsacids'],
    },
  ],
}

export const mithridatesILens: Lens = {
  title: B('مهرداد یکم از عینک مالکیت و آزادی', 'Mithridates I through the lens of property and liberty'),
  paras: {
    fa: [
      HOW.fa,
      'مهرداد یکم پارت را از پادشاهی قبیله‌ای به امپراتوری بدل کرد، و مهم‌تر از گستره، شیوهٔ فرمانروایی او بود: شهرهای یونانی، کاتبان بابلی و ساتراپی‌های کهن را نگه داشت و فقط بالای آن‌ها نشست. به نظر می‌رسد سلوکیه زیر پارتیان نهادهای شهری خود را نگه داشت. کاتبان بابل که تقویم قراردادهایشان را به نام شاه تازه زدند، همین پیوستگی را دیدند.',
      'برداشت ما این است: حاکم خردمند به شهرهای خودگردان و بازرگانانشان امان می‌دهد، زیرا مالیات‌دهندگان راضی از شورشیان سودمندترند. این شیوه به نظر ما یکی از دلیل‌های ماندن پارت نزدیک چهار سده بود. این برداشت ماست، نه گزارش سند؛ در سندها از رفتار او با مال مردم تنها همین نشانه‌های پراکنده هست.',
    ],
    en: [
      HOW.en,
      'Mithridates I turned Parthia from a tribal kingdom into an empire, and more important than its extent was his way of ruling: he kept the Greek cities, the Babylonian scribes and the old satrapies, and only sat above them. Seleucia seems to have kept its civic institutions under the Parthians. The Babylonian scribes who dated their contracts by the new king’s name saw the same continuity.',
      'Our reading is this: a wise ruler gives security to self-governing cities and their merchants, since contented taxpayers are more useful than rebels. In our view this way of ruling was one reason Parthia lasted nearly four centuries. This is our reading, not a report of the evidence; in the documents only these scattered signs show how he treated people’s property.',
    ],
  },
  sources: ['diaries', 'ir-arsacids', 'justin'],
  link: PROP,
}
