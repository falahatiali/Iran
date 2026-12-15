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

export const mithridatesIIStory: Story = {
  title: B('داستان مهرداد دوم، ساده و کوتاه', 'The story of Mithridates II, short and plain'),
  note: B('پنج بخش کوتاه. روایت از یوستینوس، استرابون، پلوتارک و تاریخ‌نگار چینی سیما چیان است؛ تاریخ‌ها گاه محل بحث‌اند.', 'Five short parts. The story is from Justin, Strabo, Plutarch and the Chinese historian Sima Qian; some dates are debated.'),
  chapters: [
    {
      id: 'rise',
      title: B('شاهی که پارت را از بحران بیرون آورد', 'The king who brought Parthia out of crisis'),
      paras: {
        fa: ['پس از مرگ اردوان یکم در جنگ شرق، مهرداد شاه شد. یوستینوس او را پسر اردوان می‌خواند. اما سفال‌نوشته‌ای از نسا او را «نوهٔ فریاپت» می‌نامد و یک متن بابلی از ۱۱۹ پ.م. از «برادرم اردوان» می‌گوید؛ پس نسب او محل بحث است. یوستینوس می‌گوید کارهایش لقب «بزرگ» را برایش آورد.'],
        en: ['After Artabanus I died in the war in the east, Mithridates became king. Justin calls him a son of Artabanus. But an ostracon from Nisa calls him “grandson of Phriapatius”, and a Babylonian text of 119 BCE speaks of “my brother Artabanus”; so his descent is debated. Justin says his deeds earned him the name “the Great”.'],
      },
      sources: ['justin', 'nisa-ostraca', 'curtis2019', 'olbrycht-m2'],
    },
    {
      id: 'wars',
      title: B('سکاها و خاراکنه', 'The Scythians and Characene'),
      paras: {
        fa: ['مهرداد هیسپائوسینس، شاه خاراکنه، را که بابل را گرفته بود شکست داد و خاراکنه دست‌نشانده شد. یوستینوس می‌گوید چند بار با سکاها پیروزمندانه جنگید و آسیب‌های پدرانش را تلافی کرد. مرو و غرب باختر دوباره پارتی شد و سکاها به سیستان رانده شدند.'],
        en: ['Mithridates beat Hyspaosines, king of Characene, who had taken Babylon, and Characene became a vassal kingdom. Justin says he fought the Scythians several times with success and avenged the harm done to his fathers. Merv and western Bactria became Parthian again and the Scythians were pushed to Sistan.'],
      },
      sources: ['justin', 'ir-arsacids', 'diaries'],
    },
    {
      id: 'king-of-kings',
      title: B('شاه شاهان', 'King of Kings'),
      paras: {
        fa: ['پارتیان دورا اروپوس، دژ یونانی بر کرانهٔ فرات، را گرفتند و فرات مرز غربی پارت شد. سکه‌های مهرداد دوم از حدود ۱۰۹/۱۰۸ عنوان کهن هخامنشی «شاه شاهان» را دارند و شاه با تیارای بلند گوهرنشان آمده. به گفتهٔ ایرانیکا بازگشت به لقب هخامنشی پیامی آگاهانه بود: اشکانیان خود را وارث هخامنشیان می‌نمایاندند.'],
        en: ['The Parthians took Dura-Europos, the Greek fortress on the Euphrates, and the Euphrates became Parthia’s western border. From about 109/108 the coins of Mithridates II carry the old Achaemenid title “King of Kings”, and the king wears a tall jewelled tiara. According to Iranica, the return to the Achaemenid title was a deliberate message: the Arsacids presented themselves as heirs of the Achaemenids.'],
      },
      sources: ['justin', 'ir-arsacids', 'sellwood'],
    },
    {
      id: 'china',
      title: B('فرستادگان چین', 'The envoys from China'),
      paras: {
        fa: ['فرستادگان امپراتور وو از مأموریت دوم ژانگ چیان به «آنشی»، یعنی پارت، رسیدند. به گفتهٔ سیما چیان شاه پارت فرمانده‌ای را با بیست هزار سوار به پیشواز آنان فرستاد و سپس فرستادگانی همراه آنان به چین فرستاد که تخم‌های پرندهٔ بزرگ (شترمرغ) و شعبده‌بازان با خود بردند. تاریخ سفارت محل بحث است (میان ۱۲۰ و ۱۱۵). اینکه پیمانی رسمی «جادهٔ ابریشم» را گشود، تفسیر ایرانیکا است، نه گفتهٔ سند.'],
        en: ['Envoys of the Han emperor Wu, from the second mission of Zhang Qian, reached “Anxi”, that is Parthia. According to Sima Qian the Parthian king sent a commander with twenty thousand horsemen to meet them at the eastern border and then sent envoys with them to China, who took ostrich eggs and jugglers. The date of the embassy is debated (between 120 and 115). That a formal treaty opened the “Silk Road” is Iranica’s interpretation, not a statement of the documents.'],
      },
      sources: ['shiji', 'ir-arsacids', 'isidore'],
    },
    {
      id: 'west',
      title: B('ارمنستان و رومیان', 'Armenia and the Romans'),
      paras: {
        fa: ['یوستینوس می‌گوید مهرداد سرانجام سلاح خود را به سوی شاه ارمنستان گرداند. تیگران، شاهزاده‌ای ارمنی که سال‌ها گروگان پارتیان بود، با یاری آنان شاه شد و در برابر «هفتاد دره» به پارت داد (استرابون ۱۱.۱۴.۱۵). پس از مرگ مهرداد تیگران آن دره‌ها را پس گرفت.',
          'اوروبازوس، فرستادهٔ پارت، در کنار فرات نزد سولا، فرماندار رومی کیلیکیه، آمد و دوستی پیشنهاد کرد. سولا سه صندلی گذاشت و خود در میان نشست؛ شاه پارت بعدها اوروبازوس را برای این خواری کشت (پلوتارک). تاریخ این دیدار ۹۶ یا ۹۲ پ.م. است و نتیجه‌اش نامعلوم.'],
        en: ['Justin says Mithridates finally turned his weapons against the king of Armenia. Tigranes, an Armenian prince who had been a hostage of the Parthians for years, became king with their help and gave Parthia “seventy valleys” in return (Strabo 11.14.15). After Mithridates’s death Tigranes took the valleys back.',
          'Orobazus, the Parthian envoy, came to Sulla, Roman governor of Cilicia, by the Euphrates and offered friendship. Sulla set three chairs and sat in the middle himself; the Parthian king later killed Orobazus for this humiliation (Plutarch). The date of this meeting is 96 or 92 BCE and its outcome unknown.'],
      },
      sources: ['justin', 'strabo', 'plut-sulla', 'ir-arsacids', 'badian'],
    },
  ],
}

export const mithridatesIILens: Lens = {
  title: B('مهرداد دوم از عینک مالکیت و آزادی', 'Mithridates II through the lens of property and liberty'),
  paras: {
    fa: [
      HOW.fa,
      'سیما چیان پارت را سرزمینی با صدها شهر، کشاورزی گندم و تاک و بازرگانانی می‌داند که با گاری و کشتی به سرزمین‌های همسایه می‌روند. ایزیدور خاراکسی ایستگاه‌های این راه را برشمرده. پارتیان واسطه بودند و از عوارض گذر سود می‌بردند.',
      'برداشت ما این است: ثروت از بازرگانی آزاد و راه امن می‌آید، و دولتی که راه را امن نگه دارد و عوارض معقول بگیرد، از جنگ‌افروزی بیشتر سود می‌برد. در برابر، یوستینوس سپاه پارت را «بیشتر از بندگان» می‌خواند که هر کس به اندازهٔ ثروتش سوار به شاه می‌داد؛ یعنی شاه به مال مردم و بردگانشان تکیه داشت. این برداشت ماست، نه گزارش سند.',
    ],
    en: [
      HOW.en,
      'Sima Qian describes Parthia as a land of hundreds of cities, wheat and vines, and merchants who go to neighbouring lands by cart and ship. Isidore of Charax listed the stations of this road. The Parthians were middlemen and gained from transit tolls.',
      'Our reading is this: wealth comes from free trade and a safe road, and a state that keeps the road safe and takes reasonable tolls gains more than one that makes war. Against that, Justin calls the Parthian army “more of slaves than of free men”, each man giving the king horsemen in proportion to his wealth; so the king relied on the property of the people and of their slaves. This is our reading, not a report of the evidence.',
    ],
  },
  sources: ['shiji', 'isidore', 'justin', 'ir-arsacids'],
  link: PROP,
}

export const orodesIIStory: Story = {
  title: B('داستان ارد دوم، ساده و کوتاه', 'The story of Orodes II, short and plain'),
  note: B('شش بخش کوتاه. بیشتر روایت را رومیان نوشته‌اند، به‌ویژه پلوتارک؛ از دید پارتی چیزی نمانده.', 'Six short parts. Most of the story was written by Romans, above all Plutarch; nothing from the Parthian side survives.'),
  chapters: [
    {
      id: 'throne',
      title: B('تخت و جنگ برادران', 'The throne and the war of the brothers'),
      paras: {
        fa: ['ارد و برادرش مهرداد پدرشان فرهاد سوم را کشتند. به گفتهٔ ایرانیکا ارد با خاندان سورن و سکاهای شرق پیوند داشت و آنان او را بر تخت نشاندند. سپس ارد مهرداد را برکنار کرد. مهرداد با یاری رومیان بازگشت و سلوکیه و بابل را گرفت. سورنا سلوکیه را با یورش پس گرفت و «نخستین کسی بود که از دیوارها بالا رفت». بابل از گرسنگی تسلیم شد و مهرداد پیش چشم ارد کشته شد.'],
        en: ['Orodes and his brother Mithridates killed their father Phraates III. According to Iranica, Orodes had ties with the Suren house and the Sakas of the east, and they set him on the throne. Then Orodes deposed Mithridates. Mithridates came back with Roman help and took Seleucia and Babylon. Surena retook Seleucia by assault and “was the first to climb the walls”. Babylon surrendered from hunger, and Mithridates was killed before Orodes’s eyes.'],
      },
      sources: ['justin', 'ir-orodes2', 'plut-crassus'],
    },
    {
      id: 'crassus',
      title: B('کراسوس بر فرات', 'Crassus crosses the Euphrates'),
      paras: {
        fa: ['کراسوس، فرماندار سوریه و یکی از سه‌گانهٔ فرمانروای روم، با هفت لژیون در زئوگما از فرات گذشت. هدفش سلوکیه بود. شاه ارمنستان پیشنهاد کرده بود از راه کوهستانی بیاید؛ کراسوس راه بیابان را برگزید. ارد خودش به ارمنستان رفت تا هم‌پیمان روم نتواند به کراسوس یاری کند. سورنا با سوارانش در میان‌رودان ماند. شمار سپاه کراسوس محل بحث است: ایرانیکا حدود ۴۲ هزار می‌گوید.'],
        en: ['Crassus, governor of Syria and one of Rome’s three rulers, crossed the Euphrates at Zeugma with seven legions. His aim was Seleucia. The king of Armenia had advised him to come by the mountain road; Crassus chose the desert road. Orodes himself went to Armenia so that Rome’s ally could not help Crassus. Surena stayed in Mesopotamia with his horsemen. The size of Crassus’s army is debated: Iranica says about 42,000.'],
      },
      sources: ['plut-crassus', 'ir-carrhae', 'florus'],
    },
    {
      id: 'carrhae',
      title: B('حران، ۵۳ پ.م.', 'Carrhae, 53 BCE'),
      paras: {
        fa: [
          'در دشت جنوب حران ده هزار سوار سورنا، هزار زره‌پوش و نُه هزار کماندار سوار، با شترهایی پر از تیر، سپاه روم را از هر سو زیر تیر گرفتند. کمان مرکب از سپر و زره می‌گذشت. هزار شتر بار تیر در پشت بود و کمانداران می‌رفتند، تیر می‌گرفتند و برمی‌گشتند. پوبلیوس، پسر کراسوس، با گروهی به جنگ تاخت، به دام افتاد و کشته شد. شب رومیان زخمی‌ها را رها کردند و به حران گریختند.',
          'تاریخ ۶ مه را ایرانیکا می‌دهد. شمار سپاه پارت را فقط پلوتارک و منابع رومی می‌گویند.',
        ],
        en: [
          'On the plain south of Carrhae Surena’s ten thousand horsemen, a thousand armoured lancers and nine thousand mounted archers, with camels loaded with arrows, shot at the Roman army from all sides. The composite bow pierced shield and armour. A thousand camels carried arrows behind and the archers went, took arrows and came back. Publius, Crassus’s son, charged with a force, was trapped and killed. At night the Romans left their wounded and fled to Carrhae.',
          'Iranica gives the date 6 May. The size of the Parthian army is given only by Plutarch and Roman sources.',
        ],
      },
      sources: ['plut-crassus', 'ir-carrhae', 'florus'],
    },
    {
      id: 'death',
      title: B('مرگ کراسوس', 'The death of Crassus'),
      paras: {
        fa: ['کراسوس از حران به سوی کوه‌های سیناکا گریخت. سورنا او را به گفت‌وگو خواند. سربازانش او را وادار به رفتن کردند. بر سر اسبی که سورنا پیشکش کرد درگیری شد و کراسوس کشته شد. پلوتارک می‌گوید ۲۰ هزار رومی کشته و ۱۰ هزار اسیر شدند. پلوتارک سورنا را پیمان‌شکن می‌خواند، اما خودش می‌گوید جزئیات مرگ کراسوس «حدس است نه دانش قطعی». ایرانیکا می‌گوید شاید پارتیان قصد کشتن او را نداشتند.',
          'ارد و شاه ارمنستان آشتی کرده بودند. در جشن، بازیگری یونانی «باکخای» اوریپید را می‌خواند که سر کراسوس را آوردند. پلوتارک می‌گوید ارد با زبان و ادب یونانی آشنا بود.'],
        en: ['Crassus fled from Carrhae towards the hills of Sinnaca. Surena invited him to talks. His soldiers forced him to go. A quarrel broke out over a horse Surena offered, and Crassus was killed. Plutarch says 20,000 Romans were killed and 10,000 taken. Plutarch calls Surena a treaty-breaker, but himself says the details of Crassus’s death are “guess, not sure knowledge”. Iranica says the Parthians may not have meant to kill him.',
          'Orodes and the king of Armenia had made peace. At the feast a Greek actor was reciting Euripides’s Bacchae when the head of Crassus was brought in. Plutarch says Orodes knew Greek language and letters.'],
      },
      sources: ['plut-crassus', 'ir-carrhae', 'ir-orodes2'],
    },
    {
      id: 'pacorus',
      title: B('پاکر در سوریه', 'Pacorus in Syria'),
      paras: {
        fa: ['پاکر، پسر ارد و «شاه جوان»، به سوریه تاخت و تا انطاکیه رسید؛ کاسیوس، که از حران جان به در برده بود، سپاه پارت را شکست داد. بعدها پاکر با لابینوس، رومی جمهوری‌خواهی که به پارت پناه آورده بود، به سرزمین‌های روم تاخت. پاکر سوریه و یهودیه را گرفت و آنتیگونوس حشمونی را در اورشلیم بر تخت نشاند. ونتیدیوس باسوس، فرستادهٔ آنتونیوس، پارتیان را شکست داد. در گیندارس پاکر در میان نخستین کشته‌ها بود و رومیان سرش را در شهرهای سوریه گرداندند.'],
        en: ['Pacorus, son of Orodes and “young king”, raided Syria and reached Antioch; Cassius, who had escaped from Carrhae, beat the Parthian army. Later Pacorus raided Roman lands with Labienus, a Roman republican who had taken refuge in Parthia. Pacorus took Syria and Judaea and set Antigonus the Hasmonean on the throne in Jerusalem. Ventidius Bassus, Antony’s envoy, beat the Parthians. At Gindarus Pacorus was among the first killed and the Romans carried his head round the cities of Syria.'],
      },
      sources: ['plut-antony', 'ir-gindaros', 'dio', 'ir-orodes2'],
    },
    {
      id: 'end',
      title: B('سورنا و پایان ارد', 'Surena and the end of Orodes'),
      paras: {
        fa: ['پلوتارک می‌گوید سورنا چندی پس از حران به دست ارد کشته شد، «تنها از رشک به شکوهش». ایرانیکا می‌گوید شاه احتمالاً می‌خواست از دست پشتیبان نیرومندش رها شود.',
          'پس از مرگ پاکر ارد پسرش فرهاد (چهارم) را جانشین کرد. پلوتارک و یوستینوس می‌گویند فرهاد پدر را کشت؛ دیو این را رد می‌کند و می‌گوید ارد از سوگ پاکر و پیری مرد (ایرانیکا). جای مرگ را نمی‌دانیم.'],
        en: ['Plutarch says Surena was killed by Orodes some time after Carrhae, “only from envy of his glory”. Iranica says the king probably wanted to be free of the powerful supporter who had put him on the throne.',
          'After the death of Pacorus Orodes made his son Phraates (IV) his successor. Plutarch and Justin say Phraates killed his father; Dio rejects this and says Orodes died of grief for Pacorus and of old age (Iranica). We do not know where he died.'],
      },
      sources: ['plut-crassus', 'ir-orodes2', 'justin', 'dio'],
    },
  ],
}

export const orodesIILens: Lens = {
  title: B('ارد دوم از عینک مالکیت و آزادی', 'Orodes II through the lens of property and liberty'),
  paras: {
    fa: [
      HOW.fa,
      'سورنا الگوی قهرمانی است که شایستگی‌اش برای قدرت مطلق تهدید بود. پلوتارک می‌گوید او در ثروت و تبار دومین مرد کشور بود و در دلیری نخستین، و ده هزار سوار از وابستگان و بندگانش داشت. در پایان شاه او را کشت.',
      'برداشت ما این است: حکومتی که جان سردار پیروزش به رشک شاه بسته است، از مرزبانان شایستهٔ خود هم می‌ترسد. جایی که حق و جان افراد در برابر خواست فرمانروا ایمن نیست، استعداد یا می‌گریزد یا نابود می‌شود. این برداشت ماست، نه گزارش سند؛ و انگیزهٔ ارد را هیچ منبع پارتی نمی‌گوید.',
    ],
    en: [
      HOW.en,
      'Surena is a pattern of the hero whose fitness for absolute power was itself a threat. Plutarch says he was second in the country in wealth and descent and first in courage, and had ten thousand horsemen from his dependants and slaves. In the end the king killed him.',
      'Our reading is this: a government in which the life of the victorious general hangs on the king’s envy fears even its able border commanders. Where people’s rights and lives are not safe from the ruler’s will, talent either flees or is destroyed. This is our reading, not a report of the evidence; and no Parthian source states Orodes’s motive.',
    ],
  },
  sources: ['plut-crassus', 'ir-orodes2', 'ir-carrhae'],
  link: PROP,
}

export const phraatesIVStory: Story = {
  title: B('داستان فرهاد چهارم، ساده و کوتاه', 'The story of Phraates IV, short and plain'),
  note: B('شش بخش کوتاه. بیشتر روایت رومی است؛ شمارها و انگیزه‌ها گاه فقط از یک نویسنده می‌آیند.', 'Six short parts. Most of the story is Roman; numbers and motives sometimes come from one writer only.'),
  chapters: [
    {
      id: 'brothers',
      title: B('تخت و برادران', 'The throne and the brothers'),
      paras: {
        fa: ['فرهاد پس از مرگ ارد برادرانش را کشت. یوستینوس می‌گوید هر سی برادر و حتی پسر بزرگ خودش را؛ این شمار تنها از یوستینوس است و دیو فقط از کشتن نابرادری‌های کماگنی و آنتیوخوس شاه کماگنه می‌گوید. بسیاری از بزرگان گریختند، از جمله مونایسس که نزد آنتونیوس رفت.'],
        en: ['After Orodes died, Phraates killed his brothers. Justin says all thirty brothers and even his own eldest son; the figure is Justin’s alone, and Dio speaks only of the killing of half-brothers and of Antiochus, king of Commagene. Many nobles fled, among them Monaeses, who went to Antony.'],
      },
      sources: ['justin', 'dio', 'plut-antony'],
    },
    {
      id: 'antony',
      title: B('لشکرکشی آنتونیوس', 'Antony’s campaign'),
      paras: {
        fa: ['مارکوس آنتونیوس درفش‌ها و اسیران حران را خواست؛ فرهاد نپذیرفت. آنتونیوس در ارمنستان سپاهی بزرگ گرد آورد؛ به گفتهٔ پلوتارک ۶۰ هزار پیادهٔ رومی، ۱۰ هزار سوار و ۳۰ هزار از دیگر مردمان. این شمارها شاید بزرگ‌نمایی باشد. او از راه ارمنستان به ماد آتورپاتکان رفت و شتابان به سوی فراسپا رفت و ابزار محاصره را پشت سر گذاشت. فرهاد سواران بسیاری فرستاد، ابزار شکسته شد و آرتاوازد ارمنی با سپاهش بازگشت.'],
        en: ['Mark Antony demanded the standards and prisoners of Carrhae; Phraates refused. Antony gathered a great army in Armenia; according to Plutarch 60,000 Roman foot, 10,000 horse and 30,000 of other peoples. These numbers may be exaggerated. He went by way of Armenia to Media Atropatene and hurried towards Phraaspa, leaving his siege train behind. Phraates sent many horsemen, the equipment was smashed and Artavasdes of Armenia went back with his army.'],
      },
      sources: ['plut-antony', 'ir-antony', 'dio'],
    },
    {
      id: 'retreat',
      title: B('عقب‌نشینی', 'The retreat'),
      paras: {
        fa: ['آنتونیوس با آمدن زمستان محاصره را رها کرد. ۲۷ روز تا رود ارس زیر یورش سواران پارتی، از گرسنگی و بیماری، راه پیمود. به گفتهٔ پلوتارک ۲۰ هزار پیاده و ۴ هزار سوار از دست داد که بیش از نیمی از بیماری مردند. جای فراسپا دانسته نیست؛ شومون (ایرانیکا) آن را احتمالاً نزدیک مراغه می‌داند. پلوتارک از گزارش دلیوس، افسر آنتونیوس، بهره برده و بیشتر گناه را به آرتاوازد می‌دهد.'],
        en: ['With winter coming, Antony gave up the siege. He marched 27 days to the river Araxes under attack from Parthian horsemen, in hunger and sickness. According to Plutarch he lost 20,000 foot and 4,000 horse, over half of them to disease. Where Phraaspa lay is not known; Schippmann (Iranica) thinks probably near Maragheh. Plutarch used the account of Dellius, an officer of Antony’s, and puts most of the blame on Artavasdes.'],
      },
      sources: ['plut-antony', 'ir-antony', 'ir-phraates4'],
    },
    {
      id: 'tiridates',
      title: B('تیرداد و سکاها', 'Tiridates and the Sakas'),
      paras: {
        fa: ['مدعی‌ای به نام تیرداد چند بار فرهاد را بیرون کرد. فرهاد با یاری «سکاها» بازگشت. تیرداد نزد اوگوستوس گریخت و کوچک‌ترین پسر فرهاد را با خود برد. تاریخ‌ها از سکه‌های تیرداد و نوشته‌های پراکنده بازسازی شده‌اند و دقیق نیستند.'],
        en: ['A pretender named Tiridates drove Phraates out several times. Phraates came back with the help of the “Sakas”. Tiridates fled to Augustus and took Phraates’s youngest son with him. The dates are rebuilt from Tiridates’s coins and scattered writings and are not exact.'],
      },
      sources: ['justin', 'ir-phraates4', 'sellwood'],
    },
    {
      id: 'standards',
      title: B('درفش‌ها و صلح', 'The standards and the peace'),
      paras: {
        fa: ['در ۲۰ پ.م. فرهاد درفش‌ها و اسیران بازماندهٔ کراسوس و آنتونیوس را پس داد. اوگوستوس آن را در سنگ‌نبشتهٔ کارهایش آورد و درفش‌ها را در پرستشگاه مارس انتقام‌گیر گذاشت. منابع رومی آن را تسلیم پارت می‌نمایانند. اما در واقع پیمانی میان دو هم‌تراز بود: فرات مرز شد و روم در برابرش از پشتیبانی تیرداد دست کشید. فرهاد نیازی به جنگ نداشت و تختش را امن کرد. روز ۱۲ مه تاریخ تقدیم درفش‌ها به پرستشگاه در روم است، نه لحظهٔ تحویل در فرات.'],
        en: ['In 20 BCE Phraates gave back the standards and surviving prisoners of Crassus and Antony. Augustus put it in the inscription of his deeds and placed the standards in the temple of Mars the Avenger. Roman sources present it as Parthian submission. But in fact it was an arrangement between two equals: the Euphrates became the border and Rome in return dropped its support for Tiridates. Phraates did not need a war and made his throne safe. The date 12 May is that of the dedication of the standards at Rome, not of the handover on the Euphrates.'],
      },
      sources: ['res-gestae', 'ir-phraates4', 'debevoise', 'dio'],
    },
    {
      id: 'end',
      title: B('موسا و پایان', 'Musa and the end'),
      paras: {
        fa: ['یوسفوس می‌گوید کنیزی ایتالیایی به نام ترموسا، که «قیصر» به فرهاد پیشکش کرده بود، دل او را برد، همسر رسمی شد و پسرش فرهادک را زاد. سکه‌ها نامش را «موسا» می‌نویسند. فرهاد چهار پسر بزرگش را با خانواده‌هایشان به روم فرستاد. اوگوستوس آنان را «گروگان» می‌نامد؛ یوسفوس می‌گوید موسا چنین خواست تا راه پسر خودش باز شود. سرانجام موسا و فرهادک او را از میان بردند. برخی پژوهشگران موسا را کارگزار روم می‌دانند، که حدس است.'],
        en: ['Josephus says an Italian slave girl named Thermousa, whom “Caesar” had sent to Phraates as a gift, won his heart, became his lawful wife and bore his son Phraataces. The coins write her name “Musa”. Phraates sent his four eldest sons and their families to Rome. Augustus calls them “hostages”; Josephus says Musa wanted this so that the way would be open for her own son. In the end Musa and Phraataces did away with him. Some scholars think Musa an agent of Rome, which is a guess.'],
      },
      sources: ['josephus', 'res-gestae', 'ir-phraates4', 'ir-phraates5'],
    },
  ],
}

export const phraatesIVLens: Lens = {
  title: B('فرهاد چهارم از عینک مالکیت و آزادی', 'Phraates IV through the lens of property and liberty'),
  paras: {
    fa: [
      HOW.fa,
      'فرهاد با سوار سبک و زدن پشت جبهه، سپاهی سه برابر را بی نبرد بزرگ فرسود. هزینهٔ جاه‌طلبی یک فرمانده را سربازان و روستاییان سر راه پرداختند. و صلح ۲۰ پ.م.، که بازرگانی را از فرات تا چین باز نگه داشت، بیش از هر نبردی به سود مردم دو سو بود.',
      'برداشت ما این است: تبلیغات اوگوستوس یک بده‌بستان دیپلماتیک را «پیروزی» نامید، اما صلح میان دو قدرت بیش از غنیمت به سود مردم است. در برابر، فرستادن شاهزادگان به روم امنیت امروز را با نفوذ بیگانه در فردا خرید. این برداشت ماست، نه گزارش سند.',
    ],
    en: [
      HOW.en,
      'With light cavalry and strikes at the rear, Phraates wore down an army three times his size without a great battle. The cost of one commander’s ambition was paid by the soldiers and villagers on the way. And the peace of 20 BCE, which kept trade open from the Euphrates to China, benefited the people of both sides more than any battle.',
      'Our reading is this: Augustus’s propaganda called a diplomatic bargain a “victory”, but peace between two powers helps the people more than plunder. Against that, sending princes to Rome bought safety today at the price of foreign influence tomorrow. This is our reading, not a report of the evidence.',
    ],
  },
  sources: ['plut-antony', 'ir-phraates4', 'res-gestae'],
  link: PROP,
}

export const vologasesIStory: Story = {
  title: B('داستان بلاش یکم، ساده و کوتاه', 'The story of Vologases I, short and plain'),
  note: B('پنج بخش کوتاه. بیشتر روایت از تاسیتوس رومی است و نسبت گردآوری اوستا به او یک سنت دیرین است، نه واقعیتی ثابت‌شده.', 'Five short parts. Most of the story is from the Roman Tacitus, and the gathering of the Avesta is attributed to him by an old tradition, not a proven fact.'),
  chapters: [
    {
      id: 'brothers',
      title: B('سه برادر، سه تخت', 'Three brothers, three thrones'),
      paras: {
        fa: ['بلاش پسر ونن دوم بود و، به گفتهٔ تاسیتوس، فرزند یک همخوابهٔ یونانی. با کناره‌گیری برادرانش شاه شد. برادرش پاکر را بر ماد آتروپاتن گذاشت و تیرداد را برای ارمنستان در نظر گرفت. بدین‌سان سه پسر ونن دوم سه تخت را در دست گرفتند. تاسیتوس «کناره‌گیری» را بی‌خونریزی وصف می‌کند، که در تاریخ پارت کم‌یاب است. ایرانیکا روشن نمی‌داند که ونن دوم پیش از او شاه بود یا بلاش مستقیماً جانشین گودرز شد.'],
        en: ['Vologases was a son of Vonones II and, according to Tacitus, the child of a Greek concubine. He became king when his brothers stepped aside. He gave his brother Pacorus Media Atropatene and meant Armenia for Tiridates. So three sons of Vonones II held three thrones. Tacitus describes the “stepping aside” as bloodless, which is rare in Parthian history. Iranica does not know whether Vonones II was king before him or Vologases followed Gotarzes directly.'],
      },
      sources: ['tac-ann', 'ir-arsacids'],
    },
    {
      id: 'armenia',
      title: B('ارمنستان', 'Armenia'),
      paras: {
        fa: ['رادامیستوس ایبریایی عمویش مهرداد، شاه ارمنستان، را کشته بود. بلاش به ارمنستان تاخت و آرتاشات و تیگرانوکرت تسلیم شدند. اما زمستانی سخت، کمبود خوراک و بیماری او را به بازگشت واداشت. تاسیتوس می‌گوید بلاش نمی‌گذاشت برادرش تیرداد از پادشاهی‌ای که خود به او داده بود محروم شود یا آن را هدیه‌ای از قدرتی بیگانه بداند. ایرانیکا: در ۵۳ م. تیرداد شاه ارمنستان شد.'],
        en: ['Radamistus of Iberia had killed his uncle Mithridates, king of Armenia. Vologases marched on Armenia and Artaxata and Tigranocerta surrendered. But a hard winter, lack of food and disease forced him to return. Tacitus says Vologases would not let his brother Tiridates be robbed of a kingdom he had himself given him or hold it as a gift from a foreign power. Iranica: in 53 CE Tiridates became king of Armenia.'],
      },
      sources: ['tac-ann', 'ir-arsacids'],
    },
    {
      id: 'rhandeia',
      title: B('رندئیا', 'Rhandeia'),
      paras: {
        fa: ['روم به فرماندهی کوربولو حمله کرد و آرتاشات را گرفت و سوزاند. بلاش سرگرم شورش پسرش وردان و شورش گرگان بود. سپس روم تیگران ششم را شاه ارمنستان کرد و بلاش سرانجام به جنگ آمد. در ۶۲ م. پایتوس، فرمانده رومی، در رندئیا کنار رود ارسانیاس محاصره شد و تسلیم شد. رومیان ارمنستان را ترک کردند. تاسیتوس شایعهٔ گذراندن لژیون‌ها «از زیر یوغ» را می‌آورد، اما آن را تأیید نمی‌کند.'],
        en: ['Rome attacked under Corbulo and took and burned Artaxata. Vologases was busy with the revolt of his son Vardanes and the revolt of Hyrcania. Then Rome made Tigranes VI king of Armenia, and Vologases at last came to war. In 62 CE Paetus, the Roman commander, was besieged at Rhandeia by the river Arsanias and surrendered. The Romans left Armenia. Tacitus reports a rumour that the legions were made to pass “under the yoke”, but does not confirm it.'],
      },
      sources: ['tac-ann', 'ir-arsacids'],
    },
    {
      id: 'crown',
      title: B('تاجی در پای پیکرهٔ نرون', 'A crown at the feet of Nero’s statue'),
      paras: {
        fa: ['سازش پایان یافت: تیرداد پذیرفت که تاج را در برابر پیکرهٔ نرون بر زمین بگذارد و تنها از دست نرون بازپس گیرد. تاسیتوس صحنه را وصف می‌کند: سواران پارتی با درفش‌هایشان در یک سو، لژیون‌های رومی با عقاب‌ها در سوی دیگر، و در میان، پیکرهٔ نرون بر تخت. در ۶۶ م. تیرداد در روم تاج را از دست خود نرون گرفت. رومیان این را تحقیر پارت دیدند، اما نتیجهٔ واقعی این بود که خاندان اشکانی در ارمنستان ماند. هر دو سو پیروزی را به شیوهٔ خود روایت کردند.'],
        en: ['The compromise ended it: Tiridates agreed to lay the crown down before the statue of Nero and receive it again only from Nero’s hand. Tacitus describes the scene: Parthian horsemen with their standards on one side, Roman legions with their eagles on the other, and between them the statue of Nero on a throne. In 66 CE Tiridates received the crown from Nero himself in Rome. The Romans saw this as a humbling of Parthia, but the real result was that the Arsacid house stayed in Armenia. Both sides told the victory in their own way.'],
      },
      sources: ['tac-ann', 'ir-arsacids', 'dabrowa1983'],
    },
    {
      id: 'avesta',
      title: B('اوستا و پایان', 'The Avesta and the end'),
      paras: {
        fa: ['دینکرد، کتاب زرتشتی سدهٔ نهم میلادی، می‌گوید شاهی اشکانی به نام «ولخش» فرمان داد پاره‌های پراکندهٔ اوستا را گرد آورند. متن نمی‌گوید کدام بلاش. یکی‌انگاری او با بلاش یکم گمانی امروزی است و پنج شاه اشکانی این نام را داشتند. برخی پژوهشگران خود این روایت را ساختهٔ ساسانیان می‌دانند.',
          'ایرانیکا تاریخ مرگ بلاش را ۸۰ م. یا، اگر برخی سکه‌ها از او باشد، کمی زودتر می‌داند.'],
        en: ['The Dēnkard, a ninth-century Zoroastrian book, says an Arsacid king called “Valaxš” ordered the scattered parts of the Avesta to be gathered. The text does not say which Vologases. Identifying him with Vologases I is a modern guess, and five Arsacid kings bore the name. Some scholars think the story itself a Sasanian invention.',
          'Iranica puts Vologases’s death at 80 CE or, if some coins are his, a little earlier.'],
      },
      sources: ['ir-avesta', 'ir-arsacids', 'sellwood'],
    },
  ],
}

export const vologasesILens: Lens = {
  title: B('بلاش یکم از عینک مالکیت و آزادی', 'Vologases I through the lens of property and liberty'),
  paras: {
    fa: [
      HOW.fa,
      'تاسیتوس می‌گوید بلاش از جنگ با روم دودل بود و به «پیمانی تاکنون ناشکسته» احترام می‌گذاشت. پس از پیروزی، به جای پافشاری، نرمش نشان داد: خواست فرات مرز بماند و پذیرفت که تیرداد تاج را از روم بگیرد. سازش رندئیا به هر دو سو چیزی داد و حدود پنجاه سال صلح آورد.',
      'برداشت ما این است: صلح یعنی بازرگانی و دارایی ایمن، و سازشی که آبروی هر دو سو را نگه دارد از پیروزی‌ای که یکی را خوار کند پایدارتر است. بخش کردن قدرت میان برادران، به جای کشتن آنان، جانشینی را آرام‌تر کرد؛ هر جا قدرت پخش شود، رقیبان کمتر به جنگ نیاز دارند. این برداشت ماست، نه گزارش سند.',
    ],
    en: [
      HOW.en,
      'Tacitus says Vologases was hesitant about war with Rome and respected a “treaty so far unbroken”. After victory, instead of pressing, he showed flexibility: he asked that the Euphrates stay the border and accepted that Tiridates take the crown from Rome. The compromise of Rhandeia gave something to both sides and brought about fifty years of peace.',
      'Our reading is this: peace means trade and safe property, and a compromise that keeps both sides’ honour is firmer than a victory that humiliates one. Dividing power among brothers instead of killing them made succession calmer; where power is spread, rivals need war less. This is our reading, not a report of the evidence.',
    ],
  },
  sources: ['tac-ann', 'ir-arsacids'],
  link: PROP,
}
