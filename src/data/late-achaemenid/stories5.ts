/**
 * Plain story and the site's own reading for Darius III. Every sentence rests on a source the dossier
 * already cites (ids into dariusIII.sources). Almost all accounts are by Alexander's historians, and the text says so.
 */
import type { Lens, Story } from '../featured/types'

const B = (fa: string, en: string) => ({ fa, en })

export const dariusIIIStory: Story = {
  title: B('داستان داریوش سوم، ساده و کوتاه', 'The story of Darius III, short and plain'),
  note: B('شش بخش کوتاه، حدود چهار دقیقه. از داریوش سوم کتیبه‌ای نمانده و روایت را مورخان اسکندر نوشته‌اند؛ این را در متن یادآوری می‌کنیم.', 'Six short parts, about four minutes. No inscription of Darius III survives and the story was written by Alexander’s historians; the text says so where it matters.'),
  chapters: [
    {
      id: 'man',
      title: B('مردی از کنار تخت', 'A man from beside the throne'),
      paras: {
        fa: [
          'داریوش سوم نام شاهی بود. در اسناد بابلی نام شخصی‌اش Artašata آمده است، و مورخان یونانی و رومی او را «کودومانوس» می‌نامند. تبارش حتی در روزگار باستان مبهم بود. دیودوروس او را پسر ارشامه و نوهٔ اوستانس، پسر داریوش دوم، می‌خواند. یوستینوس او را «کسی گمنام» می‌خواند.',
          'در جنگ اردشیر سوم با کادوسیان، کودومانوس در نبرد تن‌به‌تن نام آور شد و ساتراپ ارمنستان شد. در ۳۳۶ پ.م. بگوآس او را بر تخت نشاند و داریوش زود بگوآس را از میان برداشت. به گفتهٔ آریان، هنگام مرگ حدود پنجاه سال داشت.',
        ],
        en: [
          'Darius III was a throne name. The Babylonian documents give his personal name as Artašata, and Greek and Roman historians call him Codomannus. His descent was unclear even in antiquity. Diodorus calls him a son of Arsames and a grandson of Ostanes, a son of Darius II. Justin calls him “a man of no account”.',
          'In Artaxerxes III’s war against the Cadusians, Codomannus made his name in single combat and became satrap of Armenia. In 336 BCE Bagoas put him on the throne, and Darius soon removed Bagoas. According to Arrian, he was about fifty when he died.',
        ],
      },
      sources: ['arrian', 'diodorus', 'justin', 'diaries', 'ir-d3'],
    },
    {
      id: 'issus',
      title: B('گرانیکوس و ایسوس', 'Granicus and Issus'),
      paras: {
        fa: [
          'اسکندر از هلسپونت گذشت. ساتراپ‌های آسیای کوچک با نیرویی کوچک و فرماندهی پراکنده در گرانیکوس (۳۳۴) شکست خوردند. داریوش سپاهی را به سرعت گرد آورد و در پاییز ۳۳۳ از کوه‌های توروس گذشت و از پشت سر به اسکندر رسید.',
          'اما در دشت تنگ ساحلی ایسوس جنگید، جایی که سوارهٔ برترش جای گسترش نداشت. اسکندر جناح چپ ایران را شکست. داریوش پیش از پایان نبرد گریخت و مادر، همسر و فرزندانش اسیر شدند.',
        ],
        en: [
          'Alexander crossed the Hellespont. The satraps of Asia Minor, with a small force and scattered command, were beaten at the Granicus (334). Darius raised an army quickly and in autumn 333 crossed the Taurus and came up behind Alexander.',
          'But he fought on the narrow coastal plain of Issus, where his superior cavalry had no room to spread. Alexander broke the Persian left. Darius fled before the battle ended, and his mother, wife and children were captured.',
        ],
      },
      sources: ['arrian', 'curtius', 'diodorus', 'briant-darius'],
    },
    {
      id: 'offers',
      title: B('پیشنهاد صلح', 'The offers of peace'),
      paras: {
        fa: [
          'در حالی که صور مقاومت می‌کرد، داریوش برای صلح پیشنهاد داد: واگذاری سرزمین، فدیهٔ خانواده و پیوند زناشویی. اسکندر همه را رد کرد و خواست داریوش او را برتر بشناسد.',
          'این گزارش از منابع یونانی است و نامه‌هایی که آنان نقل می‌کنند معمولاً ساختگی‌اند. پس جزئیات پیشنهادها بازیافتنی نیست.',
        ],
        en: [
          'While Tyre was resisting, Darius offered peace: ceding land, a ransom for his family and a marriage tie. Alexander rejected all of it and demanded that Darius recognise him as the superior.',
          'This report comes from Greek sources, and the letters they quote are usually invented. So the details of the offers cannot be recovered.',
        ],
      },
      sources: ['arrian', 'curtius', 'diodorus', 'briant-darius'],
    },
    {
      id: 'gaugamela',
      title: B('گوگمل', 'Gaugamela'),
      paras: {
        fa: [
          'داریوش در دشتی هموارشده نزدیک گوگمل، شمال اربیل، با سوارهٔ برتر، گردونه‌های داس‌دار و فیل جنگید. نبرد در ۱ اکتبر ۳۳۱ پ.م. بود. یک گزارش نجومی بابلی تاریخ آن را تأیید می‌کند، و این یکی از اندک جاهایی است که روایت یونانی را با سندی غیر یونانی می‌سنجیم.',
          'سوارهٔ ایران در برابر پارمنیون کامیاب بود. اما اسکندر از شکافی در مرکز به سوی داریوش تاخت، صف شکست و داریوش دوباره گریخت. سپاه بزرگ از هم پاشید و دیگر گرد نیامد. پس از آن بابل و شوش بی‌جنگ تسلیم شدند.',
        ],
        en: [
          'Darius fought on a levelled plain near Gaugamela, north of Erbil, with superior cavalry, scythed chariots and elephants. The battle was on 1 October 331 BCE. A Babylonian astronomical report confirms its date, one of the few places where we can test the Greek account against a non-Greek document.',
          'The Persian cavalry did well against Parmenion. But Alexander charged through a gap towards Darius, the line broke and Darius fled again. The great army scattered and never gathered again. After that Babylon and Susa surrendered without a fight.',
        ],
      },
      sources: ['arrian', 'diaries', 'briant-darius', 'diodorus'],
    },
    {
      id: 'gates',
      title: B('دروازه‌های پارس', 'The Persian Gates'),
      paras: {
        fa: [
          'سر راه پارس، یعنی سرزمین اصلی هخامنشیان، یک نفر ایستاد: اریوبرزن، ساتراپ پارس. او تنگه‌ای را که «دروازه‌های پارس» نامیده می‌شد با دیواری از سنگ بست. مقدونیان بی‌خبر وارد تنگه شدند و از بالای کوه زیر باران سنگ و تیر رفتند. اسکندر عقب نشست. این تنها شکستی است که منابع برای او در برابر ایرانیان ثبت کرده‌اند.',
          'سپس اسیرانی راهی کوهستانی نشان دادند. اسکندر شبانه از میان برف گذرگاه را دور زد و از پشت حمله کرد. اریوبرزن کشته شد یا گریخت: آریان می‌گوید گریخت و کورتیوس می‌گوید جنگید تا کشته شد. جای دقیق گذرگاه هم محل بحث است.',
          'اسکندر چهار ماه در تخت‌جمشید ماند و در مه صفه و کاخ‌ها را سوزاند.',
        ],
        en: [
          'On the road to Persis, the heartland of the Achaemenids, one man stood: Ariobarzanes, satrap of Persis. He closed the pass called the “Persian Gates” with a wall of stone. The Macedonians entered the pass unawares and were driven back under a rain of stones and arrows. Alexander withdrew. This is the only defeat the sources record for him at Persian hands.',
          'Then prisoners showed a mountain path. Alexander went round the pass by night through snow and attacked from behind. Ariobarzanes was killed or escaped: Arrian says he fled, and Curtius says he fought until he was killed. The exact place of the pass is also debated.',
          'Alexander stayed four months at Persepolis and in May burned the terrace and the palaces.',
        ],
      },
      sources: ['arrian', 'curtius', 'diodorus', 'ir-ariobarzanes', 'livius-pg'],
    },
    {
      id: 'end',
      title: B('پایان', 'The end'),
      paras: {
        fa: [
          'داریوش به هگمتانه رفت، به امید آنکه اسکندر را به دنبال خود بکشد یا وقت بخرد. با نزدیک شدن اسکندر به شرق رفت. بسوس، ساتراپ باختر، و نبرزن هزاربد او را با زنجیر زرین بستند و نزدیک هکاتوم‌پولوس، پیش از رسیدن اسکندر، با ضربهٔ خنجر رها کردند. در ژوئیهٔ ۳۳۰ درگذشت. اسکندر پیکرش را برای خاکسپاری «میان آرامگاه‌های شاهی» فرستاد.',
          'از داریوش سوم کتیبه یا بنای شاهی نمانده. روایت از مورخانی است که سده‌ها بعد نوشتند: دیودوروس، آریان، کورتیوس، پلوتارک و یوستینوس. آنان او را بیشتر ضد قهرمانِ اسکندر ساخته‌اند. سخنرانی واپسین او افسانه است.',
        ],
        en: [
          'Darius went to Ecbatana, hoping to draw Alexander after him or to buy time. As Alexander came near, he went east. Bessus, satrap of Bactria, and the chiliarch Nabarzanes bound him with golden chains and left him stabbed near Hecatompylos before Alexander arrived. He died in July 330. Alexander sent his body for burial “among the royal tombs”.',
          'No inscription or royal building of Darius III survives. The story is from historians who wrote centuries later: Diodorus, Arrian, Curtius, Plutarch and Justin. They made him mostly Alexander’s counter-hero. His last speech is legend.',
        ],
      },
      sources: ['arrian', 'curtius', 'justin', 'ir-d3', 'briant-darius'],
    },
  ],
}

export const dariusIIILens: Lens = {
  title: B('داریوش سوم از عینک مالکیت و آزادی', 'Darius III through the lens of property and liberty'),
  paras: {
    fa: [
      'ما در این سایت تاریخ ایران را با یک پرسش می‌خوانیم: جان، خانه و دسترنج مردم چقدر از دست‌درازی قدرت در امان بود؟',
      'پایان هخامنشیان را می‌توان از این زاویه خواند. نظامی که همه چیز را به جان یک تن بسته بود، رهبرش را ناچار می‌کرد میان آبرو و بقای کشور یکی را برگزیند. مشروعیت ضعیف داریوش هم او را از فرماندهان نیرومند دور می‌کرد و فرماندهی یکپارچه‌ای در غرب نبود.',
      'در برابر، اریوبرزن برای دفاع از سرزمین خودش جنگید. فرماندهٔ محلی که خانه و شهرش را می‌شناسد، حتی با نیروی کم، توانست جلوی سپاهی بزرگ را بگیرد. و آریان از قول پارمنیون می‌گوید سوزاندن تخت‌جمشید درست نبود، چون نابود کردن آنچه اکنون دارایی خود اوست خردمندانه نیست.',
      'برداشت ما این است: جنگ دارایی مردم را نابود می‌کند، حتی وقتی پیروز آن را از آنِ خود می‌داند. این تصویر برداشت ماست، نه گزارش سند؛ و روایت‌ها را پیروز نوشته است، پس باید پرسید شکست‌خورده چه می‌گفت.',
    ],
    en: [
      'On this site we read the history of Iran with one question: how safe were people’s lives, homes and earnings from the reach of power?',
      'The end of the Achaemenids can be read from this side. A system that tied everything to one man’s life forced its leader to choose between his honour and the survival of the realm. Darius’s weak legitimacy also kept him away from strong commanders, and there was no single command in the west.',
      'Against that, Ariobarzanes fought to defend his own land. A local commander who knows his home and city could, even with a small force, hold up a great army. And Arrian, speaking for Parmenion, says that burning Persepolis was wrong, since destroying what is now his own property is not wise.',
      'Our reading is this: war destroys people’s property, even when the winner counts it as his own. This picture is our reading, not a report of the evidence; and the winners wrote the accounts, so we must ask what the defeated would have said.',
    ],
  },
  sources: ['arrian', 'ir-ariobarzanes', 'briant-darius'],
  link: { href: B('/property', '/en/property'), label: B('حقوق مالکیت در تاریخ ایران', 'Property rights in the history of Iran') },
}
