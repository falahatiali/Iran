/**
 * Cambyses II and Bardiya: two short dossiers. Facts rest on Iranica (Dandamayev), Livius (Lendering)
 * and the Behistun inscription; Herodotus is named wherever the story is his. Every date was read on
 * those pages on 2026-12-14; where they differ the text says so.
 */
import type { FeaturedKing, FeaturedSource, Lens, Story } from '../featured/types'
import type { CommonsPhoto } from '../places/types'
import { ACH, ev, note, related } from '../late-achaemenid/common'

const B = (fa: string, en: string) => ({ fa, en })

export const cambysesSources: FeaturedSource[] = [
  { id: 'ir-cambyses', author: 'M. A. Dandamayev, Encyclopaedia Iranica', title: 'Cambyses ii. Cambyses II', year: '1990 (updated 2013)', url: 'https://www.iranicaonline.org/articles/cambyses-ii' },
  { id: 'liv-cambyses', author: 'J. Lendering, Livius.org', title: 'Cambyses II (two parts)', year: 'online', url: 'https://www.livius.org/articles/person/cambyses-ii/' },
  { id: 'behistun', author: 'Darius I, inscription DB (after R. G. Kent / Livius.org)', title: 'Behistun inscription, §§10–14', year: 'c. 520 BCE', url: 'https://www.livius.org/sources/content/achaemenid-royal-inscriptions/' },
  { id: 'herodotus', author: 'Herodotus', title: 'Histories, book 3', year: 'c. 430 BCE', url: 'https://www.perseus.tufts.edu/hopper/text?doc=Perseus:text:1999.01.0126', note: B('منبع یونانی و دیرتر؛ داستان‌های مصری و ایرانی را از زبان دیگران شنیده است.', 'A later Greek source who heard Egyptian and Persian stories at second hand.') },
  { id: 'wp-bardiya', author: 'Wikipedia, with its cited scholarship (Dandamayev, Briant, Shahbazi)', title: 'Bardiya', year: 'read 2026-12-14', url: 'https://en.wikipedia.org/wiki/Bardiya', note: B('خلاصه‌ای از اختلاف پژوهشگران؛ منبع دست‌دوم.', 'A summary of scholarly disagreement; a second-hand source.') },
  { id: 'wp-udjahorresnet', author: 'Wikipedia', title: 'Udjahorresnet', year: 'read 2026-12-14', url: 'https://en.wikipedia.org/wiki/Udjahorresnet', note: B('منبع دست‌دوم دربارهٔ مجسمهٔ واتیکان.', 'A second-hand source on the Vatican statue.') },
]
const pickS = (...ids: string[]) => ids.map((id) => cambysesSources.find((s) => s.id === id)!)
/** Both photos are the Behistun files already checked for /place/bisotun (licence and author read from Commons). */
const behistunPhotos: Record<string, CommonsPhoto> = {
  'relief-gaumata': { id: 'relief-gaumata', src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/75/Behistun_relief_Darius_and_Gaumata.jpg/960px-Behistun_relief_Darius_and_Gaumata.jpg', page: 'https://commons.wikimedia.org/wiki/File:Behistun_relief_Darius_and_Gaumata.jpg', author: 'Patrick C (dynamosquito)', license: 'CC BY-SA 2.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0', caption: B('نقش بیستون: داریوش پای بر گئوماتا، همان که او را بردیای دروغین می‌خواند', 'The Behistun relief: Darius with his foot on Gaumata, whom he calls the false Bardiya') },
  'darius-closeup': { id: 'darius-closeup', src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c3/Behistun_Darius_the_Great.jpg/960px-Behistun_Darius_the_Great.jpg', page: 'https://commons.wikimedia.org/wiki/File:Behistun_Darius_the_Great.jpg', author: 'Leen van Dorp', license: 'CC0', caption: B('داریوش در نقش بیستون؛ کتیبهٔ او مهم‌ترین سند مرگ کمبوجیه است', 'Darius in the Behistun relief; his inscription is the main document for the death of Cambyses') },
}
const PELUSIUM = [32.55, 31.04] as [number, number]
const SAIS = [30.77, 30.97] as [number, number]
const SAQQARA = [31.21, 29.87] as [number, number]
const MEMPHIS = [31.25, 29.85] as [number, number]
const MEDIA = [48.0, 34.8] as [number, number]
const PERSIS = [53.17, 30.2] as [number, number]

export const cambysesStory: Story = {
  title: B('داستان کمبوجیه دوم، ساده و کوتاه', 'The story of Cambyses II, short and plain'),
  note: B('پنج بخش کوتاه، حدود سه دقیقه. هر بخش منبع خودش را دارد.', 'Five short parts, about three minutes. Each part names its sources.'),
  chapters: [
    {
      id: 'heir',
      title: B('پسر کوروش', 'The son of Cyrus'),
      paras: {
        fa: ['کمبوجیه پسر بزرگ کوروش بود. کوروش او را در ۵۳۸ پ.م. شاه بابل کرد، اما به گفتهٔ داندامایف تنها حدود نُه ماه این عنوان را داشت. در پایان ۵۳۰ پ.م. کوروش و کمبوجیه با هم شاهی می‌کردند، و کمبوجیه پیش از لشکرکشی کوروش به ماساگت‌ها همتاشاه شد. پس از مرگ کوروش در ۵۳۰ شاه شد.'],
        en: ['Cambyses was the eldest son of Cyrus. Cyrus made him king of Babylon in 538 BCE, but according to Dandamayev he held the title for only about nine months. In late 530 BCE Cyrus and Cambyses ruled together, and Cambyses was apparently named co-ruler before Cyrus marched against the Massagetae. He became king when Cyrus died in 530.'],
      },
      sources: ['ir-cambyses', 'liv-cambyses'],
    },
    {
      id: 'egypt',
      title: B('فتح مصر', 'The conquest of Egypt'),
      paras: {
        fa: [
          'فرعون آماسیس حدود نوامبر ۵۲۶ پ.م. مرد و پسامتیک سوم جانشین او شد. بهار ۵۲۵ سپاه ایران در پلوزیوم، دروازهٔ خاوری دلتای نیل، پیروز شد و ممفیس پس از محاصره‌ای دراز افتاد. پسامتیک زنده اسیر شد و با او مهربانی کردند.',
          'کمبوجیه پایان تابستان ۵۲۵ به سائیس رفت و آیین تاج‌گذاری فرعون را به‌جا آورد. نام فرعونی‌اش «مسوتی‌را» بود. دبیر و دریاسالار پیشین مصری، اوجاحورسنت، می‌گوید او را «شاه بزرگ همهٔ سرزمین‌های بیگانه» خواند و کمبوجیه نیت (Neith) خدای سائیس را ارج نهاد و بیگانگانی را که در پرستشگاه جا گرفته بودند بیرون کرد.',
        ],
        en: [
          'The pharaoh Amasis died about November 526 BCE and Psammetichus III followed him. In spring 525 the Persian army won at Pelusium, the eastern gate of the Nile Delta, and Memphis fell after a long siege. Psammetichus was taken alive and treated kindly.',
          'At the end of summer 525 Cambyses went to Sais and took the pharaoh’s coronation rites. His pharaoh name was Mesuti-Re. The former Egyptian scribe and admiral Udjahorresnet calls him “great king of all foreign lands” and says Cambyses honoured Neith, the god of Sais, and drove out foreigners who had settled in the temple.',
        ],
      },
      sources: ['liv-cambyses', 'ir-cambyses', 'wp-udjahorresnet'],
    },
    {
      id: 'apis',
      title: B('داستان گاو آپیس', 'The tale of the Apis bull'),
      paras: {
        fa: [
          'هرودوت می‌نویسد کمبوجیه در مصر دیوانه شد، گاو مقدس آپیس را با خنجر زد و کشت، و کاهنان پنهانی آن را به خاک سپردند. مصرشناسان این را نمی‌پذیرند. آپیسی در سپتامبر ۵۲۴ مرد و آیین‌دار به خاک رفت، و سنگ‌گور او به فرمان کمبوجیه ساخته شده بود. هیچ سند مصری از بی‌حرمتی او به پرستشگاه‌ها نیست.',
          'داندامایف می‌گوید چهرهٔ «ستمگر نیمه‌دیوانه» در هرودوت بازتاب تبلیغات ایرانی و مصری است. کاهنان مصری، که کمبوجیه درآمد پرستشگاه‌ها را کم کرده بود، انگیزه داشتند او را بد نشان دهند. پس باید گفت آنچه میان ۵۲۵ و ۵۲۲ در مصر گذشت، از روی سندها روشن نیست.',
        ],
        en: [
          'Herodotus writes that Cambyses went mad in Egypt, stabbed the sacred Apis bull with a dagger and killed it, and the priests buried it in secret. Egyptologists do not accept this. An Apis died in September 524 and was buried with the proper rites, in a sarcophagus made at Cambyses’ order. No Egyptian document records any desecration of temples by him.',
          'Dandamayev says Herodotus’s portrait of a “half-mad despot” reflects Persian and Egyptian propaganda. Egyptian priests, whose temple income Cambyses had cut, had a motive to paint him badly. So what happened in Egypt between 525 and 522 is not clear from the documents.',
        ],
      },
      sources: ['liv-cambyses', 'ir-cambyses', 'herodotus'],
    },
    {
      id: 'south',
      title: B('جنوب و بازگشت', 'The south and the return'),
      paras: {
        fa: ['کمبوجیه به واحهٔ آمون و نوبه هم لشکر کشید و به گفتهٔ داندامایف ناکام ماند. پایان ۵۲۴ به ممفیس بازگشت تا شورشی را بخواباند. لیوئوس می‌گوید تا کاتاراکت دوم پیش رفت و بازاری به نام «بازار کمبوجیه» بنا کرد.'],
        en: ['Cambyses also marched against the Ammon oasis and Nubia and, according to Dandamayev, failed. At the end of 524 he returned to Memphis to put down a revolt. Livius says he reached the second cataract and founded a trading post called “the market of Cambyses”.'],
      },
      sources: ['ir-cambyses', 'liv-cambyses'],
    },
    {
      id: 'end',
      title: B('بردیا و مرگ', 'Bardiya and the death'),
      paras: {
        fa: [
          'داریوش در بیستون می‌گوید کمبوجیه پیش از رفتن به مصر برادرش بردیا را پنهانی کشت. هرودوت می‌گوید این در مصر روی داد. لیوئوس بیستون را محتمل‌تر می‌داند.',
          'در ۱۱ مارس ۵۲۲ مردی به نام گئوماتا شورید و گفت من بردیا هستم. کمبوجیه پس از ۱ ژوئیهٔ ۵۲۲ مرد. بیستون فقط می‌گوید «به مرگ خود مُرد»، یعنی مرگ طبیعی، خودکشی یا حادثه. هرودوت می‌گوید با شمشیر خود زخمی شد؛ لیوئوس این را افسانه می‌خواند. کتسیاس می‌گوید در بابل مرد.',
        ],
        en: [
          'In Behistun Darius says Cambyses killed his brother Bardiya in secret before going to Egypt. Herodotus says it happened in Egypt. Livius thinks Behistun the likelier.',
          'On 11 March 522 a man called Gaumata revolted and said, “I am Bardiya.” Cambyses died after 1 July 522. Behistun says only that he “died his own death”, which may mean natural death, suicide or accident. Herodotus says he wounded himself with his own sword; Livius calls this a fairy tale. Ctesias says he died in Babylon.',
        ],
      },
      sources: ['behistun', 'herodotus', 'liv-cambyses', 'ir-cambyses'],
    },
  ],
}

export const cambysesLens: Lens = {
  title: B('کمبوجیه از عینک مالکیت و آزادی', 'Cambyses through the lens of property and liberty'),
  paras: {
    fa: [
      'ما در این سایت تاریخ ایران را با یک پرسش می‌خوانیم: جان، خانه و دسترنج مردم چقدر از دست‌درازی قدرت در امان بود؟',
      'دربارهٔ کمبوجیه سندها دو چیز می‌گویند. یکم، او در مصر به شیوهٔ فرعونان رفتار کرد: پرستشگاه نیت را ارج نهاد، آپیس را ارج نهاد و کارگزاری مصری را نگه داشت. دوم، درآمد پرستشگاه‌ها را کم کرد، و همین کاهنان را دشمن او کرد.',
      'برداشت ما این است: وقتی شاه بر درآمد و دارایی نهادی دست می‌گذارد، از آن نهاد تاریخ‌نویس دشمن می‌سازد، و ما امروز باید داوری مردمان زیان‌دیده را با سند بسنجیم. این تصویر برداشت ماست، نه گزارش سند.',
    ],
    en: [
      'On this site we read the history of Iran with one question: how safe were people’s lives, homes and earnings from the reach of power?',
      'On Cambyses the documents say two things. First, in Egypt he acted in the way of the pharaohs: he honoured the temple of Neith, honoured the Apis and kept an Egyptian official. Second, he cut the income of the temples, and this made the priests his enemies.',
      'Our reading is this: when a king lays hands on the income and property of an institution, he makes an enemy of its historians, and today we must weigh the account of the injured against the documents. This picture is our reading, not a report of the evidence.',
    ],
  },
  sources: ['ir-cambyses', 'liv-cambyses', 'wp-udjahorresnet'],
  link: { href: B('/property', '/en/property'), label: B('حقوق مالکیت در تاریخ ایران', 'Property rights in the history of Iran') },
}

export const cambyses: FeaturedKing = {
  slug: 'cambyses-ii', name: B('کمبوجیه دوم', 'Cambyses II'), dynastyName: ACH,
  reign: B('۵۳۰–۵۲۲ پ.م.', '530–522 BCE'),
  title: B('کمبوجیه دوم؛ شاهی که مصر را گرفت و تاریخ‌نویسان بدنامش کردند', 'Cambyses II: the king who took Egypt and was blackened by historians'),
  lede: {
    fa: 'پسر بزرگ کوروش، که مصر را گرفت و فرعون شد. هرودوت او را دیوانه‌ای می‌نمایاند که گاو آپیس را کشت؛ سندهای مصری چنین نمی‌گویند. چگونگی مرگ او را هم هیچ سند روشن نمی‌کند.',
    en: 'The eldest son of Cyrus, who took Egypt and became pharaoh. Herodotus shows him as a madman who killed the Apis bull; the Egyptian documents do not say so. No document makes clear how he died either.',
  },
  stats: [{ n: B('۸', '8'), l: B('سال پادشاهی', 'years of reign') }, { n: B('۵۲۵', '525'), l: B('سال گرفتن مصر (پ.م.)', 'the year Egypt was taken (BCE)') }],
  mapTitle: B('نقشه: مصر ۵۲۵–۵۲۴ پ.م.', 'Map: Egypt, 525–524 BCE'),
  span: [-530, -522],
  events: [
    ev('pelusium', -525, B('بهار ۵۲۵ پ.م.', 'spring 525 BCE'), 'battle', PELUSIUM, B('نبرد پلوزیوم', 'The battle of Pelusium'), B('سپاه ایران در پلوزیوم، دروازهٔ خاوری دلتا، پیروز شد و ممفیس پس از محاصره افتاد. پسامتیک سوم زنده اسیر شد (لیوئوس؛ داندامایف).', 'The Persian army won at Pelusium, the eastern gate of the Delta, and Memphis fell after a siege. Psammetichus III was taken alive (Livius; Dandamayev).'), 'secure', ['liv-cambyses', 'ir-cambyses']),
    ev('sais', -525, B('پایان اوت ۵۲۵ پ.م.', 'end of August 525 BCE'), 'admin', SAIS, B('تاج‌گذاری در سائیس', 'Coronation at Sais'), B('کمبوجیه آیین فرعونی را در سائیس به‌جا آورد (داندامایف). اوجاحورسنت ارجنهادن او به نیت را می‌گوید.', 'Cambyses took the pharaoh’s rites at Sais (Dandamayev). Udjahorresnet tells of his honouring Neith.'), 'probable', ['ir-cambyses', 'wp-udjahorresnet'], note('تاریخ از داندامایف است؛ اوجاحورسنت خود نیز گزارشگری سودمند اما سودجوست.', 'The date is Dandamayev’s; Udjahorresnet himself is a useful but interested witness.')),
    ev('apis', -524, B('سپتامبر ۵۲۴ پ.م.', 'September 524 BCE'), 'religion', SAQQARA, B('خاکسپاری آپیس', 'The burial of an Apis'), B('آپیسی مرد و آیین‌دار در سرپئوم سقاره به خاک رفت، با سنگ‌گوری که به فرمان کمبوجیه ساخته بودند. روایت هرودوت از کشتن گاو با این سندها نمی‌خواند.', 'An Apis died and was buried with the proper rites at the Serapeum of Saqqara, in a sarcophagus made at Cambyses’ order. Herodotus’s tale of the killing does not fit these documents.'), 'secure', ['liv-cambyses', 'ir-cambyses', 'herodotus']),
    ev('south', -524, B('۵۲۴–۵۲۳ پ.م.', '524–523 BCE'), 'campaign', MEMPHIS, B('لشکرکشی به جنوب و بازگشت', 'The southern campaign and the return'), B('لشکرکشی به واحهٔ آمون و نوبه ناکام ماند؛ پایان ۵۲۴ کمبوجیه برای فرونشاندن شورشی به ممفیس بازگشت (داندامایف).', 'The campaigns against the Ammon oasis and Nubia failed; at the end of 524 Cambyses returned to Memphis to put down a revolt (Dandamayev).'), 'probable', ['ir-cambyses', 'liv-cambyses'], note('لیوئوس لشکرکشی به جنوب را ۵۲۴/۵۲۳ و شورش را پاییز ۵۲۳ می‌داند؛ دو منبع در جزئیات نمی‌خوانند.', 'Livius dates the southern campaign 524/523 and the revolt autumn 523; the two sources differ in detail.')),
    ev('death', -522, B('پس از ۱ ژوئیهٔ ۵۲۲ پ.م.', 'after 1 July 522 BCE'), 'admin', PERSIS, B('مرگ کمبوجیه', 'The death of Cambyses'), B('کمبوجیه پس از ۱ ژوئیهٔ ۵۲۲ مرد. بیستون می‌گوید «به مرگ خود مُرد». هرودوت و کتسیاس از دو جای متفاوت می‌گویند.', 'Cambyses died after 1 July 522. Behistun says he “died his own death”. Herodotus and Ctesias tell of two different places.'), 'disputed', ['behistun', 'ir-cambyses', 'liv-cambyses', 'herodotus'], note('جای مرگ و چگونگی آن روشن نیست.', 'The place and manner of his death are not clear.')),
  ],
  dossier: [
    {
      id: 'greek-tradition', title: B('چهرهٔ هرودوتی و سندهای مصری', 'Herodotus’s portrait and the Egyptian documents'),
      historical: {
        fa: ['هرودوت می‌گوید کمبوجیه جسد آماسیس را بی‌حرمت کرد، آپیس را کشت و در پایان دیوانه شد. در برابر، اوجاحورسنت او را یکی از فرعونان درست‌کار می‌نمایاند، آپیسی در ۵۲۴ آیین‌دار به خاک رفته است، و داندامایف می‌گوید سندی از بی‌حرمتی او نیست.'],
        en: ['Herodotus says Cambyses abused the corpse of Amasis, killed the Apis and went mad at the end. Against this, Udjahorresnet shows him as a proper pharaoh, an Apis was buried with rites in 524, and Dandamayev says no document records any desecration by him.'],
      },
      interpretation: {
        fa: ['منبعی که از کاهنان مصری شنیده شده، داوری آنان را دربارهٔ شاهی که درآمدشان را کم کرد بازمی‌گوید. این را باید با سند سنجید.'],
        en: ['A source heard from Egyptian priests repeats their judgement of a king who cut their income. It must be weighed against the documents.'],
      },
      modern: {
        fa: ['نام بد یک فرمانروا ممکن است بیشتر از دشمنان او مانده باشد تا از کارهای او.'],
        en: ['A ruler’s bad name may owe more to his enemies than to his deeds.'],
      },
      sources: ['herodotus', 'liv-cambyses', 'ir-cambyses', 'wp-udjahorresnet'],
    },
    {
      id: 'death', title: B('مرگی که هیچ سندی روشن نمی‌کند', 'A death no document explains'),
      historical: {
        fa: ['بیستون می‌گوید «به مرگ خود مُرد». هرودوت می‌گوید در سوریه با شمشیر خود زخمی شد، در همان جا که آپیس را زده بود؛ لیوئوس این را افسانه می‌داند. کتسیاس می‌گوید در بابل مرد. لوح بابلی ۱۸ آوریل ۵۲۲ نشان می‌دهد گئوماتا شناخته شده بود، اما ثابت نمی‌کند کمبوجیه مرده بود. لیوئوس گمان می‌کند ژوئیه.'],
        en: ['Behistun says he “died his own death”. Herodotus says he wounded himself with his sword in Syria, in the same spot where he had stabbed the Apis; Livius calls this a fairy tale. Ctesias says he died in Babylon. A Babylonian letter of 18 April 522 shows Gaumata was recognised, but does not prove Cambyses was already dead. Livius suggests July.'],
      },
      interpretation: {
        fa: ['وقتی چند روایت همه از دورهٔ پس از او و از دشمنان یا سودجویان می‌آیند، شایسته است بگوییم نمی‌دانیم.'],
        en: ['When several accounts all come from later times and from enemies or interested parties, the honest thing is to say we do not know.'],
      },
      modern: { fa: ['نبود پاسخ هم بخشی از تاریخ است.'], en: ['A missing answer is also part of history.'] },
      sources: ['behistun', 'herodotus', 'liv-cambyses', 'ir-cambyses'],
    },
  ],
  synthesis: {
    title: B('جمع‌بندی', 'Synthesis'),
    paras: {
      fa: ['کمبوجیه کار بزرگی کرد: مصر را به شاهنشاهی افزود و در برابر مردم آن به شیوهٔ فرعونی رفتار کرد. بدنامی‌اش بیشتر از نوشتهٔ دیگران است تا از سند. داوری درست آن است که سند را از داستان جدا نگه داریم.'],
      en: ['Cambyses did something large: he added Egypt to the empire and behaved towards its people in the pharaonic way. His bad name comes more from others’ writing than from documents. The right judgement is to keep document and tale apart.'],
    },
    sources: ['ir-cambyses', 'liv-cambyses'],
  },
  sources: pickS('ir-cambyses', 'liv-cambyses', 'behistun', 'herodotus', 'wp-udjahorresnet'),
  related: related(['cyrus-ii', 'کوروش بزرگ، پدرش', 'Cyrus the Great, his father'], ['bardiya', 'بردیا، برادرش', 'Bardiya, his brother'], ['darius-i', 'داریوش بزرگ، جانشین او', 'Darius I, his successor']),
  wikipedia: 'https://en.wikipedia.org/wiki/Cambyses_II',
  photos: [behistunPhotos['darius-closeup']],
  story: cambysesStory,
  lens: cambysesLens,
}

export const bardiyaStory: Story = {
  title: B('داستان بردیا، ساده و کوتاه', 'The story of Bardiya, short and plain'),
  note: B('سه بخش کوتاه. دربارهٔ بردیا هیچ نوشتهٔ هم‌روزگار ایرانی جز بیستون نیست و پژوهشگران همچنان بحث دارند.', 'Three short parts. There is no contemporary Iranian writing about Bardiya except Behistun, and scholars still debate.'),
  chapters: [
    {
      id: 'brother',
      title: B('برادر شاه', 'The king’s brother'),
      paras: {
        fa: ['بردیا پسر کوروش و برادر کمبوجیه بود. هرودوت او را «سمردیس» و کتسیاس «تانیوکسارکس» می‌خواند. بیستون می‌گوید کمبوجیه او را پیش از رفتن به مصر پنهانی کشت. هرودوت می‌گوید او با کمبوجیه به مصر رفت، از آنجا به شوش برگشت و بعد به فرمان شاه کشته شد.'],
        en: ['Bardiya was a son of Cyrus and the brother of Cambyses. Herodotus calls him Smerdis and Ctesias Tanyoxarces. Behistun says Cambyses killed him in secret before going to Egypt. Herodotus says he went to Egypt with Cambyses, was sent back to Susa and was then killed on the king’s order.'],
      },
      sources: ['behistun', 'herodotus', 'wp-bardiya'],
    },
    {
      id: 'spring',
      title: B('بهار ۵۲۲', 'Spring 522'),
      paras: {
        fa: ['در ۱۱ مارس ۵۲۲ پ.م. مردی شورید و به گفتهٔ بیستون گفت: «من بردیا هستم، پسر کوروش، برادر کمبوجیه». داریوش او را گئوماتای مغ می‌نامد، و می‌گوید در ۱ ژوئیه شاهی را گرفت. در سپتامبر داریوش و شش نجیب‌زاده او را کشتند. از دوران او قراردادهایی در بابل مانده است که نامش را «بردیا» می‌نویسند.'],
        en: ['On 11 March 522 BCE a man revolted and, according to Behistun, said: “I am Bardiya, the son of Cyrus, the brother of Cambyses.” Darius calls him Gaumata the Magus and says he seized the kingship on 1 July. In September Darius and six nobles killed him. Contracts from his time survive in Babylonia that write his name as “Bardiya”.'],
      },
      sources: ['behistun', 'liv-cambyses', 'wp-bardiya'],
    },
    {
      id: 'doubt',
      title: B('آیا او بردیای راستین بود؟', 'Was he the real Bardiya?'),
      paras: {
        fa: ['بیشتر پژوهشگران امروز روایت داریوش را نمی‌پذیرند و گمان می‌کنند خود بردیا شاه بود. شهبازی دیدگاه «دروغین‌بودن» را خیال‌پردازی می‌نامد. داندامایف می‌گوید جعل هویت «باید فرضی بماند». بریان می‌گوید داریوش دلیل داشت گئوماتا را شخصیتی بدنام بسازد. سال بعد مردی دیگر به نام وهیزداته خود را بردیا خواند، در پارس شورید و کشته شد.'],
        en: ['Most scholars today do not accept Darius’s account and think Bardiya himself was king. Shahbazi calls the impostor view a “fantasy”. Dandamayev says the impersonation “must remain hypothetical”. Briant says Darius had reason to make Gaumata a villain. The next year another man, Vahyazdata, called himself Bardiya, revolted in Persis and was killed.'],
      },
      sources: ['wp-bardiya', 'behistun'],
    },
  ],
}

export const bardiyaLens: Lens = {
  title: B('بردیا از عینک مالکیت و آزادی', 'Bardiya through the lens of property and liberty'),
  paras: {
    fa: [
      'ما در این سایت تاریخ ایران را با یک پرسش می‌خوانیم: جان، خانه و دسترنج مردم چقدر از دست‌درازی قدرت در امان بود؟',
      'بیستون می‌گوید گئوماتا کشتزارها، گله‌ها، بردگان و خانه‌هایی را از مردم گرفته بود و داریوش آن‌ها را بازگرداند. این گفتهٔ پیروز است و نمی‌دانیم درست است یا نه.',
      'برداشت ما این است: داریوش مشروعیتش را بر بازگرداندن مال ربوده‌شده بنا کرد، و از همین‌جا پیداست که مالکیت برای مردم آن روزگار معیار داد و بیداد بود. این تصویر برداشت ماست، نه گزارش سند.',
    ],
    en: [
      'On this site we read the history of Iran with one question: how safe were people’s lives, homes and earnings from the reach of power?',
      'Behistun says Gaumata had taken fields, herds, slaves and houses from the people and Darius gave them back. This is the winner’s word and we do not know whether it is true.',
      'Our reading is this: Darius built his legitimacy on returning stolen property, and from this it is clear that ownership was, for people of that time, the measure of justice and injustice. This picture is our reading, not a report of the evidence.',
    ],
  },
  sources: ['behistun', 'wp-bardiya'],
  link: { href: B('/property', '/en/property'), label: B('حقوق مالکیت در تاریخ ایران', 'Property rights in the history of Iran') },
}

export const bardiya: FeaturedKing = {
  slug: 'bardiya', name: B('بردیا', 'Bardiya'), dynastyName: ACH,
  reign: B('۵۲۲ پ.م.', '522 BCE'),
  title: B('بردیا؛ شاهی که شاید دروغین نبود', 'Bardiya: a king who may not have been a fraud'),
  lede: {
    fa: 'برادر کمبوجیه، که به گفتهٔ بیستون پیش از رفتن شاه به مصر کشته شد و مردی مغ به نام او تخت را گرفت. بیشتر پژوهشگران امروز روایت داریوش را نمی‌پذیرند. تنها دو سند هم‌روزگار هست: بیستون و قراردادهای بابلی.',
    en: 'The brother of Cambyses, who according to Behistun was killed before the king went to Egypt and whose name a Magus took to seize the throne. Most scholars today doubt Darius’s account. Only two contemporary documents exist: Behistun and the Babylonian contracts.',
  },
  stats: [{ n: B('۱۱ مارس', '11 March'), l: B('آغاز شورش (۵۲۲ پ.م.)', 'start of the revolt (522 BCE)') }, { n: B('۲', '2'), l: B('سند هم‌روزگار', 'contemporary documents') }],
  mapTitle: B('نقشه: بهار و تابستان ۵۲۲ پ.م.', 'Map: spring and summer 522 BCE'),
  span: [-522, -522],
  events: [
    ev('revolt', -522, B('۱۱ مارس ۵۲۲ پ.م.', '11 March 522 BCE'), 'admin', PERSIS, B('آغاز شورش «بردیا»', 'The revolt of “Bardiya”'), B('به گفتهٔ بیستون در ۱۱ مارس مردی در پیشیاووادا شورید و خود را بردیا خواند (لیوئوس؛ داندامایف). جای دقیق در بیستون «پیشیاووادا» است و ما آن را نمی‌شناسیم؛ نشان نقشه تنها نشانهٔ پارس است.', 'Behistun says that on 11 March a man revolted and called himself Bardiya (Livius; Dandamayev). The exact place in Behistun is “Paishiyauvada”, which we cannot place; the map shows only Persis as a marker.'), 'probable', ['behistun', 'liv-cambyses', 'ir-cambyses'], note('تاریخ از بیستون و منابع دست‌دوم است؛ جای رویداد نامعلوم.', 'The date comes from Behistun and second-hand sources; the place is unknown.')),
    ev('throne', -522, B('۱ ژوئیهٔ ۵۲۲ پ.م.', '1 July 522 BCE'), 'admin', PERSIS, B('گرفتن تخت', 'Taking the throne'), B('به گفتهٔ بیستون در ۱ ژوئیه شاهی را گرفت و بابل و دیگر جاها او را شاه شناختند. لوح ۱۸ آوریل او را شناخته‌شده نشان می‌دهد.', 'Behistun says he took the kingship on 1 July. A Babylonian letter of 18 April shows him already recognised.'), 'probable', ['behistun', 'liv-cambyses'], note('دو تاریخ بابلی و بیستون با هم نمی‌خوانند؛ ترتیب دقیق محل بحث است.', 'The Babylonian date and the Behistun date do not agree; the exact order is debated.')),
    ev('end', -522, B('سپتامبر ۵۲۲ پ.م.', 'September 522 BCE'), 'admin', MEDIA, B('کشته شدن به دست داریوش', 'Killed by Darius'), B('به گفتهٔ بیستون داریوش و شش نجیب‌زاده او را در دژی در ماد کشتند. جای دقیق دژ نامعلوم است و جای روی نقشه تنها نشانهٔ ماد است.', 'Behistun says Darius and six nobles killed him in a fortress in Media. The fortress’s exact place is unknown and the map shows only Media as a marker.'), 'probable', ['behistun', 'wp-bardiya'], note('این ماجرا را فقط داریوش گفته است.', 'Only Darius tells this.')),
  ],
  dossier: [
    {
      id: 'sources', title: B('دو سند و سه داستان', 'Two documents and three stories'),
      historical: {
        fa: ['سند هم‌روزگار دو تاست: کتیبهٔ بیستون، که داریوش نوشته، و قراردادهای بابلی که نام بردیا را دارند. هرودوت، کتسیاس و بیستون سه روایت متفاوت از هویت و مرگ او می‌دهند: هرودوت او را «سمردیس» و جانشین دروغین را برادر همنامش می‌خواند، کتسیاس «تانیوکسارکس» و جانشین دروغین «سفندادات».'],
        en: ['There are two contemporary documents: the Behistun inscription, written by Darius, and the Babylonian contracts that carry Bardiya’s name. Herodotus, Ctesias and Behistun give three different accounts of his identity and death: Herodotus calls him Smerdis and the false king his look-alike brother, Ctesias calls him Tanyoxarces and the false king Sphendadates.'],
      },
      interpretation: {
        fa: ['وقتی تنها گزارش مفصل را پیروزی نوشته که از کشتن او سود برد، باید آن را روایت یک سو خواند.'],
        en: ['When the only full account is written by the winner who gained from killing him, it must be read as one side’s story.'],
      },
      modern: { fa: ['نامی که پیروز می‌دهد همیشه نام راستین نیست.'], en: ['The name the winner gives is not always the true one.'] },
      sources: ['behistun', 'herodotus', 'wp-bardiya'],
    },
    {
      id: 'doubt', title: B('بحث پژوهشگران', 'The scholars’ debate'),
      historical: {
        fa: ['شهبازی نظر «دروغین‌بودن» را خیال‌پردازی می‌داند. داندامایف می‌گوید این «باید فرضی بماند». بریان می‌گوید داریوش دلیل داشت گئوماتا را بسازد. بیشتر پژوهشگران گمان می‌کنند بردیای راستین شاه بود. این‌ها دیدگاه‌اند، نه سند.'],
        en: ['Shahbazi calls the impostor view a fantasy. Dandamayev says it “must remain hypothetical”. Briant says Darius had reason to build up Gaumata. Most scholars think the real Bardiya was king. These are views, not documents.'],
      },
      interpretation: {
        fa: ['چون سند دیگری نیست، پرسش باز می‌ماند و ما آن را بسته نشان نمی‌دهیم.'],
        en: ['Since there is no other document, the question stays open and we do not show it as closed.'],
      },
      modern: { fa: ['گاهی شایسته است بگوییم نمی‌دانیم.'], en: ['Sometimes it is right to say we do not know.'] },
      sources: ['wp-bardiya', 'behistun'],
    },
  ],
  synthesis: {
    title: B('جمع‌بندی', 'Synthesis'),
    paras: {
      fa: ['از بردیا جز چند ماه و دو سند چیزی نیست. روایت داریوش او را فریبکار می‌خواند و بیشتر پژوهشگران امروز آن را نمی‌پذیرند.'],
      en: ['Of Bardiya there is little beyond a few months and two documents. Darius’s account calls him a fraud, and most scholars today do not accept it.'],
    },
    sources: ['behistun', 'wp-bardiya'],
  },
  sources: pickS('behistun', 'herodotus', 'liv-cambyses', 'ir-cambyses', 'wp-bardiya'),
  related: related(['cambyses-ii', 'کمبوجیه دوم، برادرش', 'Cambyses II, his brother'], ['darius-i', 'داریوش بزرگ', 'Darius I'], ['cyrus-ii', 'کوروش بزرگ، پدرش', 'Cyrus the Great, his father']),
  wikipedia: 'https://en.wikipedia.org/wiki/Bardiya',
  photos: [behistunPhotos['relief-gaumata']],
  story: bardiyaStory,
  lens: bardiyaLens,
}
