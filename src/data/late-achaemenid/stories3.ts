/**
 * Plain stories and the site's own reading for Artaxerxes II. Every sentence rests on a source the
 * dossier already cites (ids into artaxerxesII.sources). Greek accounts carry the teller's name.
 */
import type { Lens, Story } from '../featured/types'

const B = (fa: string, en: string) => ({ fa, en })

export const artaxerxesIIStory: Story = {
  title: B('داستان اردشیر دوم، ساده و کوتاه', 'The story of Artaxerxes II, short and plain'),
  note: B('شش بخش کوتاه، حدود سه دقیقه. بیشتر آنچه می‌دانیم از نوشتهٔ یونانیان است و در متن یادآوری می‌کنیم.', 'Six short parts, about three minutes. Most of what we know comes from Greek writers, and the text reminds you where it matters.'),
  chapters: [
    {
      id: 'brothers',
      title: B('دو برادر', 'Two brothers'),
      paras: {
        fa: [
          'ارشک پسر بزرگ داریوش دوم و پروشات بود. در ۴۰۵/۴۰۴ پ.م. به خواست پدر شاه شد و نام اردشیر گرفت. برادر کوچک‌ترش کوروش، که مادرشان او را شایسته‌تر می‌دانست، در تاج‌گذاری توطئه کرد. به روایت کتسیاس و پلوتارک، توطئه لو رفت، اما به خواهش پروشات بخشیده شد و به ساتراپی‌اش بازگشت.',
          'در ۴۰۱ کوروش به بهانهٔ جنگ با پیسیدیان سپاه گرد آورد، با ده هزار مزدور یونانی. از سارد تا نزدیک بابل رفت. در کوناکسا یونانیان جناح روبه‌رو را شکستند، اما کوروش در حمله به شاه کشته شد. گزنفون، شاهد عینی، طرفدار کوروش بود و روایت‌ها دربارهٔ اینکه چه کسی او را کشت با هم نمی‌خوانند.',
        ],
        en: [
          'Arsaces was the elder son of Darius II and Parysatis. In 405/404 BCE he became king at his father’s wish and took the name Artaxerxes. His younger brother Cyrus, whom their mother thought more fitting, plotted at the coronation. According to Ctesias and Plutarch, the plot was found out, but at Parysatis’s plea he was pardoned and went back to his satrapy.',
          'In 401 Cyrus gathered an army on the pretext of a war with the Pisidians, with ten thousand Greek mercenaries. He marched from Sardis to near Babylon. At Cunaxa the Greeks broke the opposite wing, but Cyrus was killed charging the king. Xenophon, an eyewitness, favoured Cyrus, and the accounts of who killed him do not agree.',
        ],
      },
      sources: ['ctesias', 'plut-art', 'xen-anab', 'ir-a2'],
    },
    {
      id: 'ten-thousand',
      title: B('بازگشت ده هزار یونانی', 'The march home of the Ten Thousand'),
      paras: {
        fa: [
          'پس از کوناکسا، تیسافرن سرداران یونانی را به گفت‌وگو خواند و دستگیر کرد. یونانیان سرداران تازه برگزیدند، از جمله گزنفون، و از کوه‌های کردوخ و ارمنستان برفی گذشتند تا از کوه تخس دریای سیاه را دیدند. از طرابزون به بیزانتیون رفتند.',
          'برای یونانیان این نشانهٔ ناتوانی امپراتوری بود. اما شاه هدفش را به دست آورده بود: رقیب مرده بود و سپاه بی‌رهبر از قلمرو بیرون رفت.',
        ],
        en: [
          'After Cunaxa, Tissaphernes invited the Greek generals to talks and arrested them. The Greeks chose new generals, Xenophon among them, and crossed the mountains of the Carduchians and snowy Armenia until from Mount Theches they saw the Black Sea. From Trapezus they went on to Byzantium.',
          'To the Greeks this showed the weakness of the empire. But the king had got what he wanted: the rival was dead and the leaderless army left his land.',
        ],
      },
      sources: ['xen-anab', 'ir-a2'],
    },
    {
      id: 'king-peace',
      title: B('صلح شاه', 'The King’s Peace'),
      paras: {
        fa: [
          'اسپارت که از کوروش پشتیبانی کرده بود، از ۴۰۰ در آسیای کوچک جنگید. ایران با پول و ناوگانی به فرماندهی کونون آتنی پاسخ داد؛ در ۳۹۴ ناوگان اسپارت در کنیدوس نابود شد.',
          'در ۳۸۷/۳۸۶ تیریباز در سارد فرمان شاه را برای سفیران یونانی خواند، «صلح شاه». شاه می‌گوید عادلانه می‌داند شهرهای آسیا، با جزیره‌های کلازومنای و قبرس، از آنِ او باشد و دیگر شهرهای یونانی خودمختار بمانند. هر که نپذیرد با او «با کشتی و با پول» می‌جنگد. این بزرگ‌ترین پیروزی سیاسی هخامنشیان در یونان بود و جنگی هم لازم نداشت.',
        ],
        en: [
          'Sparta, which had backed Cyrus, fought in Asia Minor from 400. Persia answered with money and a fleet under the Athenian Conon; in 394 the Spartan fleet was destroyed at Cnidus.',
          'In 387/386 Tiribazus read the king’s order to the Greek envoys at Sardis: the King’s Peace. The king says he thinks it just that the cities of Asia, with the islands of Clazomenae and Cyprus, be his, and that the other Greek cities stay autonomous. Whoever does not accept it, he will fight “with ships and with money”. It was the Achaemenids’ greatest political victory in Greece, and it needed no war.',
        ],
      },
      sources: ['xen-hell', 'diodorus', 'ir-a2'],
    },
    {
      id: 'failures',
      title: B('مصر و شورش ساتراپ‌ها', 'Egypt and the satraps’ revolt'),
      paras: {
        fa: [
          'مصر از آغاز پادشاهی او جدا شده بود. لشکرکشی ۳۸۹–۳۸۷ شکست خورد؛ لشکرکشی بزرگ ۳۷۴–۳۷۳ با مزدوران ایفیکراتس آتنی هم به سبب اختلاف فرماندهان ناکام ماند. شاه خود به کادوسیان لشکر کشید و ناکام بازگشت. در ۳۸۱ جنگ با اواگوراس قبرس با پیروزی پایان یافت.',
          'حدود ۳۶۸ تا ۳۵۸ چند ساتراپ غربی، از جمله داتامس در کاپادوکیه و اریوبرزن در فروگیه، ائتلافی بستند و سکهٔ خود زدند. شورش سرکوب شد و برخی بخشیده شدند و به ساتراپی بازگشتند. پژوهشگران دربارهٔ اینکه این یک «شورش بزرگ» بود یا چند شورش جدا بحث دارند.',
        ],
        en: [
          'Egypt had broken away from the start of his reign. The campaign of 389–387 failed; the great campaign of 374–373 with the mercenaries of the Athenian Iphicrates also failed through quarrels between commanders. The king himself marched against the Cadusians and came back with nothing. In 381 the war with Evagoras of Cyprus ended in victory.',
          'About 368 to 358 several western satraps, among them Datames in Cappadocia and Ariobarzanes in Phrygia, formed a league and struck their own coins. The revolt was put down and some were pardoned and returned to their satrapies. Scholars debate whether it was one “Great Revolt” or several separate ones.',
        ],
      },
      sources: ['diodorus', 'plut-art', 'xen-hell', 'briant', 'ir-a2'],
    },
    {
      id: 'family',
      title: B('خانواده و جانشینی', 'Family and succession'),
      paras: {
        fa: [
          'به روایت کتسیاس و پلوتارک، پروشات و ملکه استاتیرا دشمن بودند و پروشات استاتیرا را مسموم کرد. پسر بزرگ شاه، داریوش، که ولیعهد بود، به جرم توطئه اعدام شد. اخوس دو برادر دیگر را از میان برداشت و با نام اردشیر سوم جانشین شد.',
          'این داستان‌ها از ادبیات درباری یونانی می‌آیند و جزئیاتشان را نمی‌توان سنجید. آخرین سند بابلی او سال ۴۶ پادشاهی است. او ۴۶ سال شاه بود، بلندترین پادشاهی هخامنشی.',
        ],
        en: [
          'According to Ctesias and Plutarch, Parysatis and Queen Stateira were enemies and Parysatis poisoned Stateira. The king’s eldest son Darius, the crown prince, was executed for conspiracy. Ochus did away with two other brothers and succeeded as Artaxerxes III.',
          'These stories come from Greek court literature and their details cannot be checked. His last Babylonian document is from his forty-sixth year. He reigned 46 years, the longest Achaemenid reign.',
        ],
      },
      sources: ['ctesias', 'plut-art', 'ir-a2'],
    },
    {
      id: 'building',
      title: B('بنا و ایزدان', 'Buildings and gods'),
      paras: {
        fa: [
          'کتیبه‌های اردشیر دوم دربارهٔ ساختمان است. در شوش آپادانای داریوش را که در زمان اردشیر یکم سوخته بود بازسازی کرد؛ در هگمتانه هم کتیبه‌هایی گذاشت.',
          'او نخستین شاهی است که در کتیبه، در کنار اهورامزدا، از آناهیتا و میترا یاد می‌کند. این می‌تواند نشانهٔ پذیرش رسمی آیین‌هایی باشد که میان مردم رایج بود.',
        ],
        en: [
          'The inscriptions of Artaxerxes II are about building. At Susa he rebuilt the Apadana of Darius, which had burned in the time of Artaxerxes I; at Ecbatana he also set up inscriptions.',
          'He is the first king to name Anahita and Mithra beside Ahuramazda in an inscription. This may mean the official acceptance of cults that were common among the people.',
        ],
      },
      sources: ['a2sa', 'a2ha', 'ir-a2'],
    },
  ],
}

export const artaxerxesIILens: Lens = {
  title: B('اردشیر دوم از عینک مالکیت و آزادی', 'Artaxerxes II through the lens of property and liberty'),
  paras: {
    fa: [
      'ما در این سایت تاریخ ایران را با یک پرسش می‌خوانیم: جان، خانه و دسترنج مردم چقدر از دست‌درازی قدرت در امان بود؟',
      '«صلح شاه» درس روشنی دارد. شهرهای آسیا مانند ملکی میان قدرت‌ها جابه‌جا شدند و خودمختاری دیگر شهرها، چون بخشش شاه بود، با ارادهٔ او هم پس‌گرفتنی بود. شاه و ساتراپ‌ها با هم معامله می‌کردند؛ مردمان شهرها طرف معامله نبودند.',
      'ده هزار یونانی هم از زاویه‌ای دیگر آموزنده‌اند: گروهی مردم آزاد که خود فرمانده برمی‌گزینند و با هم تصمیم می‌گیرند. گزنفون این را درس اصلی کتابش می‌کند.',
      'برداشت ما این است: امپراتوری‌ای که صلح را با فرمان و پول برقرار می‌کند، آن را بر ارادهٔ یک تن بنا کرده است. این تصویر برداشت ماست، نه گزارش سند.',
    ],
    en: [
      'On this site we read the history of Iran with one question: how safe were people’s lives, homes and earnings from the reach of power?',
      'The King’s Peace has a clear lesson. The cities of Asia were moved between powers like property, and the autonomy of the other cities, being the king’s gift, could be taken back at his will. The king and the satraps made bargains; the people of the cities were not a party to them.',
      'The Ten Thousand teach from another side: a group of free men who chose their own commanders and decided together. Xenophon makes this the main lesson of his book.',
      'Our reading is this: an empire that makes peace by decree and money has built it on one person’s will. This picture is our reading, not a report of the evidence.',
    ],
  },
  sources: ['xen-hell', 'xen-anab', 'ir-a2'],
  link: { href: B('/property', '/en/property'), label: B('حقوق مالکیت در تاریخ ایران', 'Property rights in the history of Iran') },
}
