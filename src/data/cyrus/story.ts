/**
 * Cyrus' life told simply, for a first-time reader of any age, and the site's own reading of it.
 * The story adds no fact of its own: every sentence rests on a source the dossier already cites
 * (ids into cyrusSources). Greek accounts carry the teller's name; legend is called legend.
 */
import type { Lens, Story } from '../featured/types'

const B = (fa: string, en: string) => ({ fa, en })

export const cyrusStory: Story = {
  title: B('داستان کوروش، ساده و کوتاه', 'The story of Cyrus, short and plain'),
  note: B('نه بخش کوتاه، حدود پنج دقیقه. هر بخش منبع خودش را دارد و جزئیات بیشتر در پروندهٔ پایین صفحه آمده است.', 'Nine short parts, about five minutes. Each part names its sources; the dossier further down has the detail.'),
  chapters: [
    {
      id: 'anshan',
      title: B('شاهزاده‌ای از انشان', 'A prince of Anshan'),
      paras: {
        fa: [
          'کوروش حدود سال ۶۰۰ پ.م. به دنیا آمد. سال دقیق را هیچ نوشته‌ای از آن روزگار نمی‌گوید. پدرش کمبوجیه، شاه انشان بود؛ سرزمینی کوچک در فارس امروز. خود کوروش در استوانه‌اش می‌گوید پدر و پدربزرگش شاه انشان بودند و تبارش به چیش‌پیش می‌رسد.',
          'به گفتهٔ هرودوت، تاریخ‌نویس یونانی، مادرش ماندانا دختر آستیاگ، شاه ماد، بود. داستان معروف کودکی او هم از هرودوت است: خواب آستیاگ و نوزادی که به چوپانی سپرده شد. این داستان زیباست، اما افسانه است و هیچ سندی آن را تأیید نمی‌کند.',
        ],
        en: [
          'Cyrus was born about 600 BCE. No writing of his own day gives the exact year. His father Cambyses was king of Anshan, a small land in what is now Fars. In his Cylinder Cyrus himself says that his father and grandfather were kings of Anshan and that his line goes back to Teispes.',
          'According to Herodotus, the Greek historian, his mother was Mandane, daughter of Astyages, king of the Medes. The famous story of his childhood is also from Herodotus: the dream of Astyages and the baby handed to a herdsman. It is a fine story, but it is legend, and no document confirms it.',
        ],
      },
      sources: ['cylinder', 'dandamayev', 'hdt'],
    },
    {
      id: 'media',
      title: B('پایان ماد', 'The end of Media'),
      paras: {
        fa: [
          'کوروش حدود ۵۵۹ پ.م. به جای پدر نشست. انشان در آن زمان زیر فرمان پادشاهی بزرگ ماد بود. چند سال بعد، کوروش از فرمان آستیاگ سر پیچید.',
          'ادامه را تاریخ‌نامهٔ نبونئید می‌گوید، لوحی بابلی که رویدادهای آن سال‌ها را ثبت کرده است: آستیاگ به جنگ کوروش رفت، اما سپاه خودش بر او شورید و او را به کوروش سپرد. کوروش در ۵۵۰ پ.م. هگمتانه (همدان امروز)، پایتخت ماد، را گرفت. از آن پس پارس و ماد یک دولت شدند و بزرگان ماد در دستگاه تازه ماندند.',
        ],
        en: [
          'About 559 BCE Cyrus succeeded his father. Anshan was then subject to the great kingdom of the Medes. A few years later Cyrus threw off his obedience to Astyages.',
          'The Nabonidus Chronicle, a Babylonian tablet that recorded the events of those years, tells the rest: Astyages marched against Cyrus, but his own army rose against him and handed him over. In 550 BCE Cyrus took Ecbatana (today’s Hamadan), the Median capital. From then on Persia and Media were one state, and the Median nobles kept their place in it.',
        ],
      },
      sources: ['dandamayev', 'abc7'],
    },
    {
      id: 'sardis',
      title: B('سارد و کرانهٔ دریای اژه', 'Sardis and the Aegean shore'),
      paras: {
        fa: [
          'کرزوس، شاه ثروتمند لیدی در غرب ترکیهٔ امروز، به سرزمین‌های پیشین ماد لشکر کشید. به روایت هرودوت، دو سپاه در پتریا جنگیدند و هیچ‌کدام پیروز نشد. کرزوس به پایتختش سارد برگشت و می‌خواست بهار با سپاهی بزرگ‌تر بازگردد. اما کوروش درنگ نکرد، دنبالش رفت و پس از چهارده روز محاصره سارد را گرفت.',
          'سال این پیروزی روشن نیست؛ بیشتر ۵۴۷ یا ۵۴۶ پ.م. می‌گویند. پس از آن هارپاگ، سردار مادیِ کوروش، شهرهای یونانی‌نشین کرانهٔ دریای اژه را یکی‌یکی گرفت. از همین‌جا ایرانیان و یونانیان همسایه شدند.',
        ],
        en: [
          'Croesus, the wealthy king of Lydia in the west of today’s Turkey, marched into the former Median lands. According to Herodotus the two armies fought at Pteria and neither won. Croesus went back to his capital Sardis, meaning to return in spring with a larger army. But Cyrus did not wait: he followed, and took Sardis after a siege of fourteen days.',
          'The year of this victory is not certain; 547 or 546 BCE is the usual answer. After it Harpagus, Cyrus’ Median general, took the Greek cities of the Aegean shore one by one. From here on Iranians and Greeks were neighbours.',
        ],
      },
      sources: ['hdt', 'dandamayev', 'abc7'],
    },
    {
      id: 'east',
      title: B('شرق: سرزمین‌هایی که گزارشی از آن‌ها نمانده', 'The east: lands without a report'),
      paras: {
        fa: [
          'از جنگ‌های کوروش در شرق هیچ گزارشی از آن روزگار نمانده است. فقط می‌دانیم که چند سال پس از او، داریوش در کتیبهٔ بیستون بلخ، سغد، خوارزم، هرات و چند سرزمین دیگرِ شرق را جزو کشور می‌شمارد و نمی‌گوید خودش آن‌ها را گرفته است. پژوهشگران از این نتیجه می‌گیرند که کوروش آن‌ها را گرفته بود.',
          'شهری هم در سغد، کنار رود سیحون، به نام او بود: کوروپولیس، یعنی «شهر کوروش».',
        ],
        en: [
          'No report of his own day survives about Cyrus’ wars in the east. We only know that a few years after him Darius, in the Bisotun inscription, counts Bactria, Sogdiana, Chorasmia, Aria and other eastern lands as part of the realm, and does not say he took them himself. Scholars conclude that Cyrus had taken them.',
          'A town in Sogdiana, by the river Jaxartes, also bore his name: Cyropolis, “the city of Cyrus”.',
        ],
      },
      sources: ['bisotun', 'dandamayev'],
    },
    {
      id: 'babylon',
      title: B('بابل، بی‌جنگ', 'Babylon, without a battle'),
      paras: {
        fa: [
          'بابل شهر بزرگ و کهن میان‌رودان بود. در پاییز ۵۳۹ پ.م. کوروش سپاه بابل را در اوپیس، کنار رود دجله، شکست داد. تاریخ‌نامه می‌گوید در این نبرد غنیمت گرفته شد و مردمی کشته شدند. اما پس از آن دیگر جنگی نبود: شهر سیپار بی‌نبرد تسلیم شد و دو روز بعد، در ۱۲ اکتبر، سپاه کوروش بی‌نبرد وارد بابل شد.',
          'خود کوروش هفده روز بعد، در ۲۹ اکتبر، به شهر آمد. به گفتهٔ تاریخ‌نامه، هیچ آیینی در پرستشگاه‌ها از وقتش نگذشت. خدایانی هم که نبونئید، شاه بابل، از شهرهای دیگر به بابل آورده بود، به شهرهای خودشان برگشتند.',
        ],
        en: [
          'Babylon was the great and ancient city of Mesopotamia. In the autumn of 539 BCE Cyrus defeated the Babylonian army at Opis, on the Tigris. The chronicle says that booty was taken and people were killed in this battle. But after it there was no more fighting: the city of Sippar surrendered without a battle, and two days later, on 12 October, Cyrus’ army entered Babylon without a battle.',
          'Cyrus himself came to the city seventeen days later, on 29 October. According to the chronicle no temple rite missed its day. And the gods whom Nabonidus, the king of Babylon, had brought into Babylon from other cities went back to their own cities.',
        ],
      },
      sources: ['abc7', 'dandamayev'],
    },
    {
      id: 'cylinder',
      title: B('استوانه چه می‌گوید', 'What the Cylinder says'),
      paras: {
        fa: [
          'کوروش پس از این پیروزی نوشته‌ای بر استوانه‌ای از گل پخته به یادگار گذاشت. این استوانه در ۱۸۷۹ در بابل پیدا شد و امروز در موزهٔ بریتانیاست. در آن می‌گوید سپاهش آرام وارد شهر شد، «یوغ ننگین» از گردن مردم برداشته شد، خانه‌های فروریخته دوباره ساخته شد، و مردم و خدایانِ شهرهای دیگر به جای خودشان برگشتند.',
          'کتاب عزرا، از کتاب‌های مقدس یهودیان، هم می‌گوید کوروش به یهودیانِ تبعیدی اجازه داد به اورشلیم برگردند و معبدشان را دوباره بسازند. استوانه از یهودیان نام نمی‌برد، اما این کار با همان سیاست می‌خواند.',
          'نام «منشور حقوق بشر» را در سدهٔ بیستم بر این استوانه گذاشتند؛ خود متن چنین نامی ندارد. [متن کامل استوانه را سطر به سطر بخوانید](/cylinder).',
        ],
        en: [
          'After this victory Cyrus left a text on a cylinder of baked clay. It was found in Babylon in 1879 and is now in the British Museum. In it he says that his army entered the city in peace, that the “shameful yoke” was taken from the people, that fallen houses were rebuilt, and that the people and gods of other cities went back to their own places.',
          'The Book of Ezra, one of the Jewish scriptures, also says that Cyrus allowed the exiled Jews to return to Jerusalem and rebuild their temple. The Cylinder does not name the Jews, but the act fits the same policy.',
          'The name “charter of human rights” was given to the Cylinder in the twentieth century; the text itself carries no such name. [Read the whole Cylinder line by line](/en/cylinder).',
        ],
      },
      sources: ['cylinder', 'ir-cyl', 'rogers', 'bible'],
    },
    {
      id: 'family',
      title: B('همسر و فرزندان', 'Wife and children'),
      paras: {
        fa: [
          'همسر کوروش کاساندان بود، دختر فرناسپه و از خاندان هخامنشی. هرودوت می‌گوید کوروش او را بسیار دوست داشت و وقتی کاساندان درگذشت، از همهٔ مردم کشورش خواست برایش سوگواری کنند. تاریخ‌نامهٔ نبونئید هم از مرگ «همسر شاه» و سوگواری همگانی در بابل، از ۲۱ تا ۲۶ مارس ۵۳۸ پ.م.، خبر می‌دهد. داندامایف «بسیار محتمل» می‌داند که این همان سوگ کاساندان باشد.',
          'کوروش دو پسر داشت: کمبوجیه، که جانشین او شد، و بردیا. از دخترانش آتوسا و آرتیستونه را به نام می‌شناسیم. هر دو بعدها همسر داریوش بزرگ شدند و آتوسا مادر خشایارشا شد.',
        ],
        en: [
          'Cyrus’ wife was Cassandane, daughter of Pharnaspes and herself an Achaemenid. Herodotus says Cyrus loved her dearly, and that when she died he asked all his subjects to mourn her. The Nabonidus Chronicle also reports the death of “the king’s wife” and public mourning in Babylonia from 21 to 26 March 538 BCE. Dandamayev thinks it “very probable” that this was the mourning for Cassandane.',
          'Cyrus had two sons: Cambyses, who succeeded him, and Bardiya. Of his daughters we know Atossa and Artystone by name. Both later married Darius the Great, and Atossa became the mother of Xerxes.',
        ],
      },
      sources: ['hdt', 'ir-cassandane', 'abc7', 'dandamayev'], // the two Iranica entries share an author and show as one name
    },
    {
      id: 'death',
      title: B('مرگ در مرز شمال‌شرق', 'Death on the north-eastern frontier'),
      paras: {
        fa: [
          'کوروش در ۵۳۰ پ.م. در جنگی در شمال‌شرق کشورش، نزدیک رود آمودریا، درگذشت. سال مرگ از لوح‌های بابلی روشن است، اما ماه آن نه: برخی تابستان را پیشنهاد کرده‌اند و داندامایف، بر پایهٔ لوحی از شهر کیش به تاریخ ۴ دسامبر، پایان سال را.',
          'چگونگی مرگش را هم نمی‌دانیم. هرودوت می‌گوید در جنگ با ماساگت‌ها و ملکه‌شان تومیریس کشته شد. کتسیاس می‌گوید در جنگ با دربیک‌ها زخمی شد و چند روز بعد درگذشت. گزنفون می‌نویسد آرام در بستر مرد. خود هرودوت هم می‌گوید داستان‌های بسیاری شنیده و باورکردنی‌ترینش را آورده است.',
        ],
        en: [
          'Cyrus died in 530 BCE, at war in the north-east of his realm, near the river Oxus. The year is clear from Babylonian tablets, but not the month: some have proposed the summer, and Dandamayev, from a tablet of the city of Kish dated 4 December, the very end of the year.',
          'How he died we do not know either. Herodotus says he fell fighting the Massagetae and their queen Tomyris. Ctesias says he was wounded fighting the Derbices and died a few days later. Xenophon writes that he died peacefully in bed. Herodotus himself says he heard many stories and gave the most credible one.',
        ],
      },
      sources: ['dandamayev', 'hdt', 'ctesias', 'xen-cyr'],
    },
    {
      id: 'tomb',
      title: B('آرامگاهی ساده در پاسارگاد', 'A plain tomb at Pasargadae'),
      paras: {
        fa: [
          'پیکر کوروش را در پاسارگاد، پایتختی که خودش ساخته بود، به خاک سپردند. آرامگاهش هنوز برپاست: اتاقکی سنگی با بام شیب‌دار بر سکویی شش‌پله، به بلندی حدود یازده متر. در کنار کاخ‌ها و آرامگاه‌های شاهان پس از او، بنایی بسیار ساده است.',
          'دویست سال بعد، اسکندر مقدونی آرامگاه را غارت‌شده یافت و فرمان داد آن را بازسازی کنند. در دورهٔ اسلامی مردم آن را «مشهد مادر سلیمان» می‌نامیدند و شاید همین نام آن را از ویرانی نگه داشت. پاسارگاد از سال ۲۰۰۴ در فهرست میراث جهانی یونسکو است.',
        ],
        en: [
          'Cyrus was buried at Pasargadae, the capital he had built himself. His tomb still stands: a stone chamber with a pitched roof on a platform of six steps, about eleven metres high. Beside the palaces and tombs of the kings after him it is a very plain building.',
          'Two hundred years later Alexander of Macedon found the tomb plundered and ordered it restored. In Islamic times people called it “the shrine of Solomon’s mother”, and that name may have saved it from ruin. Pasargadae has been on the UNESCO World Heritage list since 2004.',
        ],
      },
      sources: ['dandamayev', 'zournatzi', 'arrian', 'unesco'],
    },
  ],
}

export const cyrusLens: Lens = {
  title: B('کوروش از عینک مالکیت و آزادی', 'Cyrus through the lens of property and liberty'),
  paras: {
    fa: [
      'ما در این سایت تاریخ ایران را با یک پرسش می‌خوانیم: جان، خانه و دسترنج مردم چقدر از دست‌درازی قدرت در امان بود؟ به باور ما آزادی از همین‌جا آغاز می‌شود: از اینکه آنچه مال توست، مال تو بماند.',
      'سندهای کوروش سه چیز نشان می‌دهند. یکم، شهری که بی‌جنگ تسلیم شد غارت نشد: استوانه می‌گوید سپاه «آسوده» به بابل آمد و تاریخ‌نامه می‌گوید آیین پرستشگاه‌ها ادامه یافت. دوم، مردمی که از خانه‌هایشان دور افتاده بودند به خانه‌هایشان برگشتند. سوم، به گفتهٔ هرودوت، در روزگار او باج ثابتی در کار نبود و مردم پیشکش می‌دادند؛ پارسیان برای همین او را «پدر» می‌نامیدند.',
      'این هنوز «حق مالکیت» به معنای امروزی نیست. قانونی نبود که دست شاه را ببندد، و همین سندها از غنیمت‌گیری در هگمتانه و اوپیس هم خبر می‌دهند. اما در جهانی که آشور و بابل مردمِ شکست‌خورده را از خانه‌هایشان کوچ می‌دادند، بازگرداندن مردم به خانه و نگه‌داشتن شهرِ تسلیم‌شده گامی بزرگ بود.',
      'برداشت ما این است: نام نیک کوروش در نوشته‌های بابلی، یهودی و یونانی و در یاد ایرانیان، بیش از کشورگشایی، از همین‌جا مانده است؛ از امنیتی که به خانه، پرستشگاه و دارایی مردم داد.',
    ],
    en: [
      'On this site we read the history of Iran with one question: how safe were people’s lives, homes and earnings from the reach of power? In our view liberty begins here: with what is yours remaining yours.',
      'The documents of Cyrus show three things. First, a city that surrendered without a fight was not sacked: the Cylinder says the army entered Babylon “peacefully” and the chronicle says the temple rites went on. Second, people who had been kept far from their homes went back to their homes. Third, according to Herodotus there was no fixed tribute in his day and people gave gifts; that is why the Persians called him “father”.',
      'This is not yet a “right of property” in today’s sense. There was no law to bind the king’s hand, and the same documents report booty taken at Ecbatana and at Opis. But in a world where Assyria and Babylon deported defeated peoples from their homes, sending people home and sparing a surrendered city was a great step.',
      'Our reading is this: the good name of Cyrus in Babylonian, Jewish and Greek writing and in Iranian memory comes less from conquest than from here; from the security he gave to people’s homes, temples and belongings.',
    ],
  },
  sources: ['cylinder', 'abc7', 'hdt', 'bible'],
  link: { href: B('/property', '/en/property'), label: B('حقوق مالکیت در تاریخ ایران', 'Property rights in the history of Iran') },
}
