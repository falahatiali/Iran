/**
 * Plain story and the site's own reading for Artaxerxes III. Every sentence rests on a source the
 * dossier already cites (ids into artaxerxesIII.sources). Most of the account is Diodorus, and the text says so.
 */
import type { Lens, Story } from '../featured/types'

const B = (fa: string, en: string) => ({ fa, en })

export const artaxerxesIIIStory: Story = {
  title: B('داستان اردشیر سوم، ساده و کوتاه', 'The story of Artaxerxes III, short and plain'),
  note: B('پنج بخش کوتاه، حدود سه دقیقه. بیشتر روایت از دیودوروس یونانی است و تاریخ‌هایش گاه جابه‌جاست.', 'Five short parts, about three minutes. Most of the account is from the Greek Diodorus, and his dates are sometimes shifted.'),
  chapters: [
    {
      id: 'throne',
      title: B('به تخت رسیدن', 'Taking the throne'),
      paras: {
        fa: [
          'اخوس پسر اردشیر دوم و استاتیرا بود. حدود ۳۶۱ پ.م. در لشکرکشی به مصر بود و تسلیم فرعون تاخوس را گرفت. بابلیان سال پادشاهی‌اش را از نوامبر ۳۵۹ می‌شمارند. پولیاینوس می‌گوید ده ماه مرگ پدر را پنهان کرد. به گفتهٔ یوستینوس، برادران و خواهران و دیگر رقیبان را کشت.',
          'نخست با کادوسیان شورشی جنگید. در آن جنگ مردی به نام کودومانوس، داریوش سوم آینده، در نبرد تن‌به‌تن نام آور شد.',
        ],
        en: [
          'Ochus was a son of Artaxerxes II and Stateira. About 361 BCE he took part in the Egyptian campaign and received the surrender of the pharaoh Tachos. The Babylonians count his reign from November 359. Polyaenus says he hid his father’s death for ten months. Justin says he killed his brothers, sisters and other rivals.',
          'First he fought the rebellious Cadusians. In that war a man named Codomannus, the future Darius III, made his name in single combat.',
        ],
      },
      sources: ['justin', 'diodorus', 'ir-a3'],
    },
    {
      id: 'satraps',
      title: B('رام کردن ساتراپ‌ها', 'Taming the satraps'),
      paras: {
        fa: [
          'شاه به ساتراپ‌های غرب فرمان داد مزدوران یونانی خود را مرخص کنند. این حمله‌ای به پایهٔ قدرت ساتراپ‌ها بود: سپاه خصوصی. اورونتس رام شد؛ ارتباز، که خارس آتنی یاری‌اش کرده بود، شکست خورد و نزد فیلیپ مقدونی پناه برد.',
          'اما خود شاه هم با سرداران و مزدوران یونانی پیروز شد. کار نظم‌دادن را بیشتر سرداران، به‌ویژه منتور رودسی، انجام دادند.',
        ],
        en: [
          'The king ordered the western satraps to dismiss their Greek mercenaries. This struck at the base of the satraps’ power: a private army. Orontes was tamed; Artabazus, whom the Athenian Chares had first helped, was beaten and took refuge with Philip of Macedon.',
          'But the king himself also won with Greek generals and mercenaries. The work of setting things in order was done mostly by generals, above all Mentor of Rhodes.',
        ],
      },
      sources: ['diodorus', 'ir-a3', 'briant'],
    },
    {
      id: 'sidon',
      title: B('سوختن صیدا', 'The burning of Sidon'),
      paras: {
        fa: [
          'حدود ۳۵۱ پ.م. سوریه، فنیقیه و قبرس به رهبری تنس، شاه صیدا، و با پشتیبانی نکتانبو فرعون مصر شوریدند. به گفتهٔ دیودوروس، سبب شورش ستم ساتراپ‌ها و فرماندهان ایرانی بود. ساتراپ‌های همسایه کاری از پیش نبردند و شاه خود از بابل آمد.',
          'تنس شهر را تسلیم کرد. صیداییان، که کشتی‌هایشان را پیش‌تر سوزانده بودند تا کسی نگریزد، شهر را با خود آتش زدند. دیودوروس ۴۰٬۰۰۰ کشته می‌گوید، اما این رقم را تنها او آورده و تاریخ دقیق رویداد بین ۳۴۷ و ۳۴۵ محل بحث است.',
        ],
        en: [
          'About 351 BCE Syria, Phoenicia and Cyprus revolted under Tennes, king of Sidon, with the support of the pharaoh Nectanebo. According to Diodorus, the cause was the harshness of the Persian satraps and commanders. The neighbouring satraps achieved nothing, and the king came himself from Babylon.',
          'Tennes surrendered the city. The Sidonians, who had earlier burned their ships so that no one could flee, set the city on fire with themselves inside. Diodorus gives 40,000 dead, but only he gives that figure, and the exact date, somewhere between 347 and 345, is debated.',
        ],
      },
      sources: ['diodorus', 'ir-a3'],
    },
    {
      id: 'egypt',
      title: B('بازگشت مصر', 'Egypt taken back'),
      paras: {
        fa: [
          'پس از شکستی پیشین، شاه خود با سپاهی بزرگ به مصر لشکر کشید. منتور رودسی و بگوآس با وعدهٔ امان شهرهای دلتا را یکی پس از دیگری گرفتند. پلوسیون و بوباستیس گرفته شد و مصر، پس از حدود شصت سال، دوباره ساتراپی شد. نکتانبو دوم، واپسین فرعون بومی، به جنوب گریخت.',
          'دیودوروس می‌گوید ایرانیان بسیار غارت کردند و بگوآس اسناد کهن پرستشگاه‌ها را برداشت و به کاهنان به بهای گزاف بازفروخت. داستان‌هایی مصری که شاه گاو آپیس را کشت روایتی خصمانه است و سند نیست. زمان لشکرکشی را ایرانیکا ۳۴۶/۳۴۵ تا ۳۴۳ می‌داند، بسیاری ۳۴۳/۳۴۲.',
        ],
        en: [
          'After an earlier failure, the king himself marched on Egypt with a great army. Mentor of Rhodes and Bagoas took the cities of the Delta one after another with promises of safety. Pelusium and Bubastis fell and Egypt, after about sixty years, was a satrapy again. Nectanebo II, the last native pharaoh, fled south.',
          'Diodorus says the Persians plundered much and that Bagoas took the old records of the temples and sold them back to the priests at a high price. The Egyptian tales that the king killed the Apis bull are a hostile account, not a document. Iranica dates the campaign 346/345 to 343; many accept 343/342.',
        ],
      },
      sources: ['diodorus', 'ir-a3', 'briant'],
    },
    {
      id: 'end',
      title: B('فیلیپ و بگوآس', 'Philip and Bagoas'),
      paras: {
        fa: [
          'اردشیر با فیلیپ دوم پیمان دوستی بست، اما جزئیاتش ناشناخته است. وقتی فیلیپ در ۳۴۰ پرینتوس را محاصره کرد، شاه به ساتراپ‌های ساحل فرمان داد مزدور و پول بفرستند. اسکندر بعدها همین را بهانهٔ جنگ خواند، هرچند نامه‌هایی که منابع یونانی نقل می‌کنند بیشتر تبلیغات‌اند.',
          'در ۳۳۸ پ.م. بگوآس، هزاربد مصری‌تبار، به روایت دیودوروس شاه را مسموم کرد و بیشتر پسرانش را کشت و کوچک‌ترین، ارشک (ارسس)، را بر تخت نشاند. این روایت تنها از منابع یونانی است. ایرانیکا مرگ زودهنگام او را بدبختی بزرگی می‌داند: چهار سال بعد اسکندر به آسیا آمد.',
        ],
        en: [
          'Artaxerxes made a treaty of friendship with Philip II, but its details are unknown. When Philip besieged Perinthus in 340, the king ordered the coastal satraps to send mercenaries and money. Alexander later called this a ground for war, though the letters the Greek sources quote are mostly propaganda.',
          'In 338 BCE Bagoas, the Egyptian-born chiliarch, according to Diodorus poisoned the king and killed most of his sons, and put the youngest, Arses, on the throne. This account is from Greek sources alone. Iranica sees his early death as a great misfortune: four years later Alexander crossed into Asia.',
        ],
      },
      sources: ['diodorus', 'arrian', 'ir-a3', 'briant'],
    },
  ],
}

export const artaxerxesIIILens: Lens = {
  title: B('اردشیر سوم از عینک مالکیت و آزادی', 'Artaxerxes III through the lens of property and liberty'),
  paras: {
    fa: [
      'ما در این سایت تاریخ ایران را با یک پرسش می‌خوانیم: جان، خانه و دسترنج مردم چقدر از دست‌درازی قدرت در امان بود؟',
      'اردشیر سوم امپراتوری را که در زمان پدرش از هم می‌پاشید دوباره یکپارچه کرد: ساتراپ‌ها رام شدند، فنیقیه تسلیم شد و مصر بازگشت. اما ابزار او زور، کشتار و غارت بود. صیدا ویران شد و در مصر حتی اسناد پرستشگاه‌ها گروگان گرفته شد و به صاحبانش فروخته شد.',
      'برداشت ما این است: وقتی فاتح اسناد مالکیت و حافظهٔ یک جامعه را گروگان می‌گیرد، فرمانروایی به باج‌گیری بدل شده است. امپراتوری‌ای که بر ترس بنا شود، نه بر امنیت جان و مال مردم، با مرگ یک تن به دست درباری‌اش می‌لرزد. این تصویر برداشت ماست، نه گزارش سند؛ و بیشتر گزارش‌هایش از دیودوروس یونانی است.',
    ],
    en: [
      'On this site we read the history of Iran with one question: how safe were people’s lives, homes and earnings from the reach of power?',
      'Artaxerxes III made the empire whole again after it had been falling apart under his father: the satraps were tamed, Phoenicia submitted and Egypt returned. But his tools were force, killing and plunder. Sidon was destroyed, and in Egypt even the records of the temples were held hostage and sold back to their owners.',
      'Our reading is this: when a conqueror takes a society’s records of ownership and memory hostage, rule has turned into extortion. An empire built on fear, not on the safety of people’s lives and goods, shakes when one man dies at the hand of a courtier. This picture is our reading, not a report of the evidence; and most of the reports come from the Greek Diodorus.',
    ],
  },
  sources: ['diodorus', 'ir-a3', 'briant'],
  link: { href: B('/property', '/en/property'), label: B('حقوق مالکیت در تاریخ ایران', 'Property rights in the history of Iran') },
}
