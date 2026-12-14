/**
 * Darius I told simply, for a first-time reader of any age, and the site's own reading of his reign.
 * The story adds no fact of its own: every sentence rests on a source the dossier already cites
 * (ids into dariusSources). Greek accounts carry the teller's name; the site's reading is kept apart.
 */
import type { Lens, Story } from '../featured/types'

const B = (fa: string, en: string) => ({ fa, en })

export const dariusStory: Story = {
  title: B('داستان داریوش، ساده و کوتاه', 'The story of Darius, short and plain'),
  note: B('هفت بخش کوتاه، حدود چهار دقیقه. هر بخش منبع خودش را دارد و جزئیات بیشتر در پروندهٔ پایین صفحه آمده است.', 'Seven short parts, about four minutes. Each part names its sources; the dossier further down has the detail.'),
  chapters: [
    {
      id: 'rise',
      title: B('مردی که تاج را گرفت', 'The man who took the crown'),
      paras: {
        fa: [
          'داریوش پسر ویشتاسپ بود و از شاخه‌ای فرعی از خاندان هخامنشی می‌آمد، نه از تبار مستقیم کوروش. در ۵۲۲ پ.م. کمبوجیه، پسر کوروش، درگذشت. داریوش می‌گوید مردی مغ به نام گئوماتا به دروغ خود را بردیا، برادر کمبوجیه، نامیده بود. داریوش با شش نجیب‌زادهٔ پارسی او را کشت و شاه شد.',
          'این ماجرا را خود داریوش در کتیبهٔ بیستون گفته است. پس باید آن را روایت پیروز خواند، نه گزارشی بی‌طرف.',
        ],
        en: [
          'Darius was the son of Vištāspa and came from a side branch of the Achaemenid house, not from the direct line of Cyrus. In 522 BCE Cambyses, the son of Cyrus, died. Darius says a Magus named Gaumata had falsely called himself Bardiya, the brother of Cambyses. Darius and six Persian nobles killed him, and Darius became king.',
          'This story is told by Darius himself in the Behistun inscription. So it should be read as the winner’s account, not a neutral report.',
        ],
      },
      sources: ['kent1953', 'schmitt1991', 'iranica-darius'],
    },
    {
      id: 'year',
      title: B('سال شورش‌ها', 'The year of revolts'),
      paras: {
        fa: [
          'پس از آن، تقریباً همهٔ شاهنشاهی شورید: ایلام، بابل (دو بار)، ماد، ارمنستان، پارت، مرو، سکاها و حتی خود پارس. بیستون می‌گوید داریوش در «یک سال» نوزده نبرد کرد و نُه شاه را گرفت.',
          'برای اینکه مردم او را بپذیرند، سه دلیل آورد: او هم از تبار هخامنش بود، اهورامزدا او را خواسته بود، و راستی را در برابر دروغ ایستاده بود. دختران کوروش، آتوسا و آرتیستونه، را هم به همسری گرفت تا به خاندان کوروش بپیوندد.',
        ],
        en: [
          'After that, almost the whole empire revolted: Elam, Babylon (twice), Media, Armenia, Parthia, Margiana, the Saka and even Persis itself. Behistun says that in “one and the same year” Darius fought nineteen battles and took nine kings.',
          'To win acceptance he gave three reasons: he too was of the line of Achaemenes, Ahuramazda had willed it, and he stood for truth against the Lie. He also married Cyrus’s daughters, Atossa and Artystone, to tie himself to the house of Cyrus.',
        ],
      },
      sources: ['kent1953', 'briant2002', 'iranica-darius'],
    },
    {
      id: 'order',
      title: B('نظمی برای شاهنشاهی', 'An order for the empire'),
      paras: {
        fa: [
          'هرودوت می‌نویسد داریوش شاهنشاهی را به بیست ساتراپی بخش کرد و برای هر یک خراج معین گذاشت. از زمان او سکهٔ زرین «زریک» و سکهٔ سیمین «سیگلوس» با نقش شاه کماندار رواج یافت. هرودوت می‌گوید پارسیان او را «کاسب» می‌خواندند، چون از هر چیز سودی می‌ساخت.',
          'راه شاهی از سارد تا شوش، به گفتهٔ هرودوت صد و یازده منزل داشت. مسافری که سند شاهی داشت در منزل‌ها جیره می‌گرفت. در زمین‌های دور هم شهربانان فرمان می‌راندند، اما دبیران و فرماندهان پادگان جداگانه به شاه گزارش می‌دادند.',
        ],
        en: [
          'Herodotus writes that Darius divided the empire into twenty satrapies and fixed each one’s tribute. In his time the gold daric and the silver siglos, stamped with the archer king, came into use. Herodotus says the Persians called him “the shopkeeper”, because he made a profit from everything.',
          'The Royal Road from Sardis to Susa had, by Herodotus’s count, one hundred and eleven stations. A traveller with a royal document drew rations at the stations. In far lands satraps ruled, but scribes and garrison commanders reported to the king separately.',
        ],
      },
      sources: ['herodotus', 'iranica-daric', 'briant2002', 'hallock1969'],
    },
    {
      id: 'law',
      title: B('قانون شاه و قانون مردم', 'The king’s law and the people’s law'),
      paras: {
        fa: [
          'داریوش در بیستون از «داته» می‌گوید، یعنی قانون: سرزمین‌ها «به داتهٔ من رفتار کردند». ولی این یک قانون‌نامهٔ واحد برای همه نبود. شواهد می‌گویند در مصر به گردآوری قانون‌های مصری فرمان داد و در بابل قراردادها همچنان به شیوهٔ بابلی بسته می‌شد.',
          'بایگانی‌های بابل نشان می‌دهند مردم وام می‌دادند، زمین و خانه اجاره و خرید و فروش می‌کردند و قراردادهایشان با گواه و مهر نوشته می‌شد، با تاریخ سال‌های پادشاهی داریوش.',
        ],
        en: [
          'In Behistun Darius speaks of dāta, law: the lands “walked according to my law”. But this was not one code for everyone. The evidence says that in Egypt he ordered Egyptian laws to be collected, and in Babylon contracts went on being made the Babylonian way.',
          'The Babylonian archives show people lending money, renting, buying and selling land and houses, and writing contracts with witnesses and seals, dated by the years of Darius’s reign.',
        ],
      },
      sources: ['kent1953', 'abraham2004', 'stolper1985', 'lichtheim1980'],
    },
    {
      id: 'build',
      title: B('تخت‌جمشید، شوش و مزدِ کارگران', 'Persepolis, Susa and the workers’ pay'),
      paras: {
        fa: [
          'حدود ۵۱۸ پ.م. داریوش ساخت تخت‌جمشید و کاخ شوش را آغاز کرد. کتیبهٔ بنیاد شوش می‌گوید سدر از لبنان، زر از سارد و باختر، لاجورد و عقیق از سغد، فیروزه از خوارزم و عاج از حبشه، هند و رخج آمد. سنگ‌تراشان ایونی و ساردی، زرگران مادی و مصری و آجرسازان بابلی کار کردند.',
          'لوح‌های گلی تخت‌جمشید نشان می‌دهند کارگران از ملیت‌های گوناگون جیرهٔ ثبت‌شده می‌گرفتند: غله، شراب، آبجو و گاه گوشت. زنان هم جیره داشتند و مادران پس از زایمان جیرهٔ ویژه می‌گرفتند. کارگر ماهر بیشتر می‌برد. در لوح‌های خزانه بخشی از مزد به نقره بود.',
        ],
        en: [
          'About 518 BCE Darius began Persepolis and the palace at Susa. The Susa foundation charter says cedar came from Lebanon, gold from Sardis and Bactria, lapis lazuli and carnelian from Sogdiana, turquoise from Chorasmia, and ivory from Ethiopia, India and Arachosia. Ionian and Lydian stone-carvers, Median and Egyptian goldsmiths and Babylonian brickmakers did the work.',
          'The clay tablets of Persepolis show workers of many peoples receiving recorded rations: grain, wine, beer and sometimes meat. Women received rations too, and mothers got a special ration after childbirth. Skilled workers got more. In the Treasury tablets part of the pay was in silver.',
        ],
      },
      sources: ['kent1953', 'hallock1969', 'cameron1948', 'pfa'],
    },
    {
      id: 'gods',
      title: B('خدایان خود و دیگران', 'His own god and the gods of others'),
      paras: {
        fa: [
          'داریوش در کتیبه‌هایش پیوسته می‌گوید «به خواست اهورامزدا» کار کرده است. او زرتشت را نام نمی‌برد و پژوهشگران دربارهٔ اینکه او «زرتشتی» به معنای امروزی بود هم‌نظر نیستند.',
          'بایگانی تخت‌جمشید نشان می‌دهد دستگاه شاهی برای خدایان ایلامی و ایرانی و حتی بابلی قربانی و جیره می‌داد. در مصر ودجاهورسنت می‌گوید داریوش به او فرمان داد «خانهٔ زندگی» سائیس را بازسازی کند. کتاب عزرا هم از پشتیبانی داریوش از معبد اورشلیم می‌گوید؛ این گزارش از متنی دیرتر است و در آن بحث هست.',
        ],
        en: [
          'In his inscriptions Darius keeps saying he acted “by the will of Ahuramazda”. He never names Zarathustra, and scholars do not agree whether he was a “Zoroastrian” in today’s sense.',
          'The Persepolis archive shows the royal household giving offerings and rations to Elamite, Iranian and even Babylonian gods. In Egypt Udjahorresnet says Darius ordered him to restore the “house of life” at Sais. The book of Ezra also speaks of Darius’s support for the temple in Jerusalem; that is a later text and is debated.',
        ],
      },
      sources: ['kent1953', 'henkelman2008', 'lichtheim1980', 'ezra'],
    },
    {
      id: 'greece',
      title: B('دریای اژه، ماراتن و پایان', 'The Aegean, Marathon and the end'),
      paras: {
        fa: [
          'در ۴۹۹ پ.م. شهرهای یونانی آسیای کوچک شوریدند و سارد سوخت. شورش در ۴۹۴ پ.م. با نبرد دریایی لاده و گرفتن میلتوس پایان یافت. در ۴۹۰ پ.م. سپاه داریوش پس از گرفتن ارتریا در ماراتن از آتنیان شکست خورد؛ گزارش اصلی این نبرد از هرودوت است.',
          'داریوش در ۴۸۶ پ.م. درگذشت و در نقش‌رستم، نزدیک تخت‌جمشید، آرامگاه او را ساختند. بر آن کتیبه‌ای است که او را شاهی دادگر می‌نماید، شاهی که نمی‌خواهد توانا بر ناتوان ستم کند. یونانیان او را هم سازمان‌دهنده‌ای بزرگ و هم دشمن ماراتن به یاد آوردند.',
        ],
        en: [
          'In 499 BCE the Greek cities of Asia Minor revolted and Sardis burned. The revolt ended in 494 BCE with the sea battle of Lade and the taking of Miletus. In 490 BCE, after taking Eretria, Darius’s army was defeated by the Athenians at Marathon; the main account of that battle is Herodotus.',
          'Darius died in 486 BCE, and his tomb was made at Naqsh-e Rostam, near Persepolis. Its inscription pictures him as a just king, one who does not want the strong to wrong the weak. The Greeks remembered him both as a great organiser and as the enemy of Marathon.',
        ],
      },
      sources: ['herodotus', 'livius-dnb', 'briant2002'],
    },
  ],
}

export const dariusLens: Lens = {
  title: B('داریوش از عینک مالکیت و آزادی', 'Darius through the lens of property and liberty'),
  paras: {
    fa: [
      'ما در این سایت تاریخ ایران را با یک پرسش می‌خوانیم: جان، خانه و دسترنج مردم چقدر از دست‌درازی قدرت در امان بود؟',
      'سندهای داریوش دو روی دارند. روی نخست: نظمی که ساخت قابل پیش‌بینی بود. خراج معین بود، پول و وزنه رسمی بود، راه‌ها باز بود و قراردادهای بابلی و قانون‌های محلی مصر به کار خود ادامه می‌دادند. کشاورز بابلی یا بازرگان مصری با قواعد آشنا زندگی می‌کرد. بایگانی‌ها نشان می‌دهند کارگران جیره و مزد ثبت‌شده داشتند و حتی زنان خاندان شاهی املاک و کارگران خود را داشتند.',
      'روی دیگر: این نظم برای پاسخ‌گویی شهربان به شاه ساخته شد، نه به مردم. «چشم شاه» دستگاه نظارت از بالا بود، نه دادگاهی که کسی بتواند شاه را در آن به پرسش بکشد. قانون بر رعایا حاکم بود، نه بر خود شاه. بیستون هم مثله کردن و بر دار کردن شورشیان را با افتخار می‌گوید و بردگی همچنان بود.',
      'این هنوز «حق مالکیت» به معنای امروزی نیست. برداشت ما این است: داریوش نشان داد که شاهنشاهی بزرگ می‌تواند بر قانون‌های محلی و قراردادهای مردم تکیه کند و از آن سود ببرد. اما آزادی یعنی حقِ خود مردم، نه بخششِ شاه.',
    ],
    en: [
      'On this site we read the history of Iran with one question: how safe were people’s lives, homes and earnings from the reach of power?',
      'The documents of Darius show two faces. The first face: the order he built was predictable. Tribute was fixed, money and weights were official, roads were open, and Babylonian contracts and Egyptian local laws kept working. A Babylonian farmer or an Egyptian merchant lived by familiar rules. The archives show workers with recorded rations and pay, and even women of the royal house with estates and workers of their own.',
      'The second face: this order was built to make the satrap answer to the king, not to the people. The “King’s Eye” was surveillance from above, not a court in which anyone could call the king to account. Law ruled the ruled, not the ruler. Behistun also tells of mutilating and impaling rebels with pride, and slavery went on.',
      'This is not yet a “right of property” in today’s sense. Our reading is this: Darius showed that a great empire can rest on local laws and on people’s own contracts, and gain from them. But liberty means the people’s own right, not the king’s gift.',
    ],
  },
  sources: ['kent1953', 'briant2002', 'abraham2004', 'stolper1985', 'hallock1969'],
  link: { href: B('/property', '/en/property'), label: B('حقوق مالکیت در تاریخ ایران', 'Property rights in the history of Iran') },
}
