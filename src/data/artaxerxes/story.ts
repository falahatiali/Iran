/**
 * Artaxerxes I told simply, and the site's own reading of his reign. The story adds no fact of its own:
 * every sentence rests on a source the dossier already cites (ids into artaxerxesSources).
 */
import type { Lens, Story } from '../featured/types'

const B = (fa: string, en: string) => ({ fa, en })

export const artaxerxesStory: Story = {
  title: B('داستان اردشیر یکم، ساده و کوتاه', 'The story of Artaxerxes I, short and plain'),
  note: B('شش بخش کوتاه، حدود سه دقیقه. هر بخش منبع خودش را دارد و جزئیات بیشتر در پروندهٔ پایین صفحه آمده است.', 'Six short parts, about three minutes. Each part names its sources; the dossier further down has the detail.'),
  chapters: [
    {
      id: 'throne',
      title: B('به تخت رسیدن', 'Reaching the throne'),
      paras: {
        fa: [
          'اردشیر پسر خشایارشا و آمستریس و جوان‌ترین برادر بود. سال تولدش ثبت نشده است. در اوت ۴۶۵ پ.م. پدرش کشته شد. لوح بابلی می‌گوید «پسرش» او را کشت، اما نویسندگان یونانی، کتسیاس و دیودور و یوستین، قاتل را اردوان، فرماندهٔ نگهبانان، می‌دانند.',
          'به روایت یونانیان، اردشیر نخست برادرش داریوش را کشت و سپس اردوان را. نخستین سال پادشاهی‌اش در بابل از دسامبر ۴۶۵ شمرده می‌شود. برادرش ویشتاسپ، ساتراپ باختر، شورید و در دو نبرد رام شد.',
        ],
        en: [
          'Artaxerxes was the son of Xerxes and Amestris, and the youngest brother. The year of his birth is not recorded. In August 465 BCE his father was killed. A Babylonian tablet says “his son” killed him, but the Greek writers, Ctesias, Diodorus and Justin, name Artabanus, the commander of the guard.',
          'According to the Greeks, Artaxerxes first killed his brother Darius and then Artabanus. His first regnal year in Babylon is counted from December 465. His brother Hystaspes, satrap of Bactria, revolted and was put down in two battles.',
        ],
      },
      sources: ['bm32234', 'ctesias', 'diodorus', 'justin', 'iranica'],
    },
    {
      id: 'name',
      title: B('چرا «درازدست»؟', 'Why “Long-hand”?'),
      paras: {
        fa: [
          'او را «درازدست» می‌خوانند. این لقب نخستین بار نزد پلوتارک می‌آید، که می‌گوید دست راستش از چپش درازتر بود. خود او این لقب را به کار نبرد. در کتیبه‌اش خود را «شاه بزرگ»، «شاه شاهان» و «شاه سرزمین‌های دارای همه‌گونه مردم» می‌نامد.',
        ],
        en: [
          'He is called “Long-hand”. The name first appears in Plutarch, who says his right hand was longer than his left. He did not use it himself. In his inscription he calls himself “great king”, “king of kings” and “king of lands with all kinds of people”.',
        ],
      },
      sources: ['plutarch', 'a1pa', 'iranica'],
    },
    {
      id: 'egypt',
      title: B('شورش مصر و نبرد با آتن', 'The Egyptian revolt and the war with Athens'),
      paras: {
        fa: [
          'حدود ۴۶۰ پ.م. ایناروس، پسر پسامتیک، بیشتر مصر را شوراند و آتنیان را به یاری خواند. توکودیدس می‌گوید آتنیان دو بخش ممفیس را گرفتند. شاه مگابیز را فرستاد. او یونانیان را در پروسوپیتیس یک سال و نیم محاصره کرد و در ۴۵۴ پ.م. کار را تمام کرد. کشتی‌های کمکی آتنی هم نابود شدند.',
          'سرنوشت ایناروس را دو گونه نوشته‌اند. توکودیدس می‌گوید به چارمیخ کشیده شد. کتسیاس می‌گوید با قول امان تسلیم شد و پنج سال بعد به فرمان مادر شاه، آمستریس، کشته شد.',
        ],
        en: [
          'About 460 BCE Inaros, son of Psammetichus, raised most of Egypt in revolt and called the Athenians to help. Thucydides says the Athenians took two quarters of Memphis. The king sent Megabyzus. He besieged the Greeks on Prosopitis for a year and a half and ended it in 454 BCE. The Athenian relief ships were destroyed too.',
          'The fate of Inaros is told two ways. Thucydides says he was impaled. Ctesias says he surrendered on a promise of safety and, five years later, was killed on the order of the king’s mother Amestris.',
        ],
      },
      sources: ['thuc', 'ctesias', 'briant'],
    },
    {
      id: 'peace',
      title: B('صلحی که شاید بسته نشد', 'A peace that may never have been signed'),
      paras: {
        fa: [
          'حدود ۴۵۰ پ.م. کیمون آتنی در محاصرهٔ کیتیون در قبرس درگذشت. دیودور می‌گوید پس از آن اردشیر صلح خواست و کالیاس از سوی آتن پیمان بست.',
          'توکودیدس از این پیمان چیزی نمی‌گوید و تئوپمپوس در سدهٔ چهارم آن را جعلی خواند. برخی پژوهشگران پیمانی رسمی می‌پذیرند و برخی تنها توافقی عملی. پس این «صلح کالیاس» محل بحث است.',
        ],
        en: [
          'About 450 BCE the Athenian Cimon died during the siege of Citium on Cyprus. Diodorus says that after this Artaxerxes sought peace and Callias made a treaty for Athens.',
          'Thucydides says nothing of this treaty, and Theopompus in the fourth century called it a forgery. Some scholars accept a formal treaty and some only a working understanding. So the “Peace of Callias” is debated.',
        ],
      },
      sources: ['thuc', 'diodorus'],
    },
    {
      id: 'people',
      title: B('پناهنده، کاتب و ساقی', 'A refugee, a scribe and a cupbearer'),
      paras: {
        fa: [
          'تمیستوکلس، پیروز سالامیس، که آتن تبعیدش کرده بود، به اردشیر پناه برد. توکودیدس می‌گوید یک سال پارسی آموخت و شاه سه شهر به او داد: مگنزیا برای نان، لامپساکوس برای شراب و میوس برای گوشت. در مگنزیا درگذشت.',
          'کتاب‌های عزرا و نحمیا از «اردشیر» می‌گویند. نحمیا ساقی شاه بود و در سال بیستم، که اگر اردشیر یکم باشد ۴۴۵ می‌شود، اجازهٔ بازسازی دیوار اورشلیم را گرفت. متن نمی‌گوید کدام اردشیر؛ برای نحمیا بیشتر پژوهشگران اردشیر یکم را می‌پذیرند، و دربارهٔ عزرا بسیاری سال ۳۹۸ و اردشیر دوم را ترجیح می‌دهند.',
        ],
        en: [
          'Themistocles, the victor of Salamis, whom Athens had exiled, took refuge with Artaxerxes. Thucydides says he learned Persian for a year and the king gave him three cities: Magnesia for bread, Lampsacus for wine and Myus for meat. He died in Magnesia.',
          'The books of Ezra and Nehemiah speak of “Artaxerxes”. Nehemiah was the king’s cupbearer and in the twentieth year, 445 if it is Artaxerxes I, he got leave to rebuild the wall of Jerusalem. The text does not say which Artaxerxes; for Nehemiah most scholars accept Artaxerxes I, and for Ezra many prefer 398 and Artaxerxes II.',
        ],
      },
      sources: ['thuc', 'bible', 'iranica'],
    },
    {
      id: 'end',
      title: B('ساختن، زمین و پایان', 'Building, land and the end'),
      paras: {
        fa: [
          'اردشیر تالار صدستون را که خشایارشا آغاز کرده بود در تخت‌جمشید تمام کرد. در شوش پس از آتش‌سوزی آپادانا کاخی کوچک ساخت. آرامگاه او را یکی از چهار آرامگاه صخره‌ای نقش رستم می‌دانند؛ این انتساب استنباطی است.',
          'در نیپور بایگانی خانوادهٔ موراشو، از ۴۵۴ تا ۴۰۴ پ.م.، نشان می‌دهد شاه زمین را به گروه‌هایی می‌داد که باید سرباز می‌فرستادند یا بهایش را می‌پرداختند. موراشوها زمین را اجاره می‌کردند، به کشاورزان اجارهٔ دست‌دوم می‌دادند و وام می‌دادند. آخرین سند بابلی او در اوایل ۴۲۳ پ.م. است.',
          'پس از او، در کمتر از یک سال، خشایارشای دوم، سغدیانوس و سرانجام داریوش دوم بر تخت نشستند.',
        ],
        en: [
          'Artaxerxes finished the Hall of a Hundred Columns at Persepolis, which Xerxes had begun. At Susa he built a small palace after the Apadana burned. His tomb is thought to be one of the four rock tombs at Naqsh-e Rostam; this attribution is an inference.',
          'At Nippur the archive of the Murašû family, from 454 to 404 BCE, shows the king granting land to groups who had to send soldiers or pay for it. The Murašûs rented land, sublet it to farmers and made loans. His last Babylonian document dates to early 423 BCE.',
          'After him, in less than a year, Xerxes II, Sogdianus and finally Darius II took the throne.',
        ],
      },
      sources: ['a1pa', 'stolper1985', 'stolper1983', 'iranica'],
    },
  ],
}

export const artaxerxesLens: Lens = {
  title: B('اردشیر یکم از عینک مالکیت و آزادی', 'Artaxerxes I through the lens of property and liberty'),
  paras: {
    fa: [
      'ما در این سایت تاریخ ایران را با یک پرسش می‌خوانیم: جان، خانه و دسترنج مردم چقدر از دست‌درازی قدرت در امان بود؟',
      'بایگانی موراشو نمونهٔ روشنی است. زمین‌ها در دست دارندگان بود و به ارث می‌رسید و گرو گذاشته و اجاره داده می‌شد، پس بازار زمین و وام زنده بود. اما این زمین‌ها بار خدمت و مالیات داشتند. موراشوها به دارندگانی وام می‌دادند که زیر این بار بودند، و زمین گروی گاه به دست آنان می‌افتاد. در بایگانی سند فروش زمین دیده نمی‌شود.',
      'برداشت ما این است: این نظام نیمی از آنِ شاه بود و نیمی از آنِ دارنده؛ مالکیت بود، اما مالکیتی همیشه زیر سایهٔ دیوان. این تصویر برداشت ماست، نه گزارش سند.',
    ],
    en: [
      'On this site we read the history of Iran with one question: how safe were people’s lives, homes and earnings from the reach of power?',
      'The Murašû archive is a clear example. Lands were held, inherited, pledged and rented, so a market in land and credit was alive. But these lands carried duties of service and tax. The Murašûs lent to holders who were under that burden, and pledged land sometimes passed into their hands. No sale of land appears in the archive.',
      'Our reading is this: this system was half the king’s and half the holder’s; there was ownership, but always under the shadow of the crown. This picture is our reading, not a report of the evidence.',
    ],
  },
  sources: ['stolper1985', 'stolper2001', 'briant'],
  link: { href: B('/property', '/en/property'), label: B('حقوق مالکیت در تاریخ ایران', 'Property rights in the history of Iran') },
}
