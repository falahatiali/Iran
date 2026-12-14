/**
 * Xerxes I told simply, and the site's own reading of his reign. The story adds no fact of its own:
 * every sentence rests on a source the dossier already cites (ids into xerxesSources). Almost everything
 * about the war with Greece comes from Greek writers, and the text says so.
 */
import type { Lens, Story } from '../featured/types'

const B = (fa: string, en: string) => ({ fa, en })

export const xerxesStory: Story = {
  title: B('داستان خشایارشا، ساده و کوتاه', 'The story of Xerxes, short and plain'),
  note: B('شش بخش کوتاه، حدود سه دقیقه. جنگ با یونان را فقط یونانیان نوشته‌اند و در متن این را یادآوری می‌کنیم.', 'Six short parts, about three minutes. Only Greeks wrote down the war with Greece, and the text says so where it matters.'),
  chapters: [
    {
      id: 'prince',
      title: B('پسر داریوش', 'The son of Darius'),
      paras: {
        fa: [
          'خشایارشا حدود ۵۱۸ پ.م. زاده شد. مادرش آتوسا، دختر کوروش بزرگ، و پدرش داریوش بود. به گفتهٔ هرودوت، داریوش او را بر برادر بزرگ‌ترش آرتوبرزن برگزید. خود خشایارشا در یک کتیبه می‌گوید پدرش او را «بزرگ‌ترین پس از خود» کرد.',
          'پیش از شاهی ولیعهد بود و در بابل می‌زیست. در نوامبر ۴۸۶ پ.م. به تخت نشست.',
        ],
        en: [
          'Xerxes was born about 518 BCE. His mother Atossa was a daughter of Cyrus the Great and his father was Darius. According to Herodotus, Darius chose him over his older brother Artobazanes. In an inscription Xerxes himself says his father made him “the greatest after himself”.',
          'Before becoming king he was crown prince and lived in Babylon. In November 486 BCE he took the throne.',
        ],
      },
      sources: ['hdt', 'xph', 'iranica'],
    },
    {
      id: 'revolts',
      title: B('شورش در مصر و بابل', 'Revolts in Egypt and Babylon'),
      paras: {
        fa: [
          'در سال‌های ۴۸۶ تا ۴۸۴ پ.م. خشایارشا شورش مصر را خواباند. هرودوت می‌گوید مصر را «بسیار سخت‌تر» از داریوش به بردگی گرفت و برادرش هخامنش را ساتراپ کرد. حدود ۴۸۴ پ.م. در بابل دو نفر، بل‌شیمانی و شمش‌اریبا، خود را شاه خواندند و سرکوب شدند.',
          'در منابع یونانی آمده که خشایارشا تندیس زرین بل را در بابل برد و آیین مردوک را برچید. پژوهشگران نشان داده‌اند شاهدی بر این نیست و این تصویر از خوانش نادرست منابع یونانی آمده است.',
        ],
        en: [
          'In 486 to 484 BCE Xerxes put down the revolt in Egypt. Herodotus says he enslaved Egypt “much more harshly” than Darius had and made his brother Achaemenes satrap. About 484 BCE two men in Babylon, Bel-shimanni and Shamash-eriba, called themselves king and were crushed.',
          'Greek writers say Xerxes carried off the golden statue of Bel in Babylon and ended the cult of Marduk. Scholars have shown there is no evidence for this, and the picture grew from a misreading of the Greek sources.',
        ],
      },
      sources: ['hdt', 'waerzeggers', 'kuhrt'],
    },
    {
      id: 'greece',
      title: B('لشکر به یونان', 'The army to Greece'),
      paras: {
        fa: [
          'ریشهٔ جنگ در شورش یونانیان آسیای کوچک بود که آتن به آن کمک کرده بود، و شکست ماراتن در ۴۹۰ پ.م. آن را کینه‌ای ناتمام کرد. خشایارشا سه سال آماده شد: کانالی در کوه آتوس کند، آذوقه در تراکیه انبار کرد و دو پل کشتی بر تنگهٔ هلسپونت بست.',
          'بهار ۴۸۰ پ.م. از سارد راه افتاد. بنا بر هرودوت، سپاه را از ترموپیل با دور زدن کوهستان گذراند و آتن را گرفت و آکروپلیس را سوزاند. اما ناوگانش در سالامیس شکست خورد. این‌ها همه از نوشتهٔ یونانیان است؛ از سوی ایران هیچ روایتی از این جنگ نمانده.',
        ],
        en: [
          'The war had its root in the revolt of the Greeks of Asia Minor, which Athens had helped, and the defeat at Marathon in 490 BCE made it an unfinished grudge. Xerxes prepared for three years: he had a canal cut at Mount Athos, stored food in Thrace and bridged the Hellespont with two bridges of ships.',
          'He set out from Sardis in spring 480 BCE. According to Herodotus, his army passed Thermopylae by going round the mountains, took Athens and burned the Acropolis. But his fleet was beaten at Salamis. All this comes from Greek writing; from the Iranian side no account of the war survives.',
        ],
      },
      sources: ['hdt', 'aeschylus', 'briant', 'kuhrt'],
    },
    {
      id: 'numbers',
      title: B('چند نفر بودند؟', 'How many were they?'),
      paras: {
        fa: [
          'هرودوت سپاه زمینی را یک میلیون و هفتصد هزار نفر و ناوگان را ۱۲۰۷ کشتی می‌نویسد. هیچ پژوهشگر جدی این رقم را نمی‌پذیرد، چون آب و نان برای میلیون‌ها نفر در یونانِ کوهستانی نبود. برآوردهای امروز بسیار کمترند و با هم یکی نیستند. ما یک رقم «درست» نمی‌گذاریم.',
        ],
        en: [
          'Herodotus writes that the land army was 1,700,000 men and the fleet 1,207 ships. No serious scholar accepts this figure, since there was no water and bread for millions in mountainous Greece. Modern estimates are much lower and do not agree with one another. We do not put down one “correct” figure.',
        ],
      },
      sources: ['hdt', 'rollinger', 'briant'],
    },
    {
      id: 'build',
      title: B('ساختن در تخت‌جمشید', 'Building at Persepolis'),
      paras: {
        fa: [
          'پس از ۴۷۹ پ.م. خشایارشا بیشتر در تخت‌جمشید و شوش ساخت. دروازهٔ همهٔ ملل، کاخ هدیش و آپادانا کار او یا پدرش‌اند و کار تالار صدستون هم از او آغاز شد. لوح‌های تخت‌جمشید نشان می‌دهند دستگاه جیره و پرداخت در دوران او بی‌وقفه کار می‌کرد.',
          'در کتیبه‌اش می‌گوید سرزمینی شورید و او آن را فرو نشاند و جای پرستش دیوان را ویران کرد و دستور داد خدا را درست بپرستند. نام آن سرزمین را نمی‌برد.',
        ],
        en: [
          'After 479 BCE Xerxes built mostly at Persepolis and Susa. The Gate of All Nations, the Hadish palace and the Apadana are his or his father’s work, and the Hall of a Hundred Columns was begun by him. The Persepolis tablets show the system of rations and payments working without a break in his time.',
          'In an inscription he says a land rebelled, he put it down, destroyed a place where the daivas were worshipped and ordered that the right god be worshipped. He does not name the land.',
        ],
      },
      sources: ['xph', 'royal-inscr', 'kuhrt'],
    },
    {
      id: 'end',
      title: B('کشته شدن در دربار', 'Murdered at court'),
      paras: {
        fa: [
          'در اوت ۴۶۵ پ.م. خشایارشا کشته شد. لوحی بابلی می‌گوید «پسرش» او را کشت؛ سال و ماه از همین لوح است. اما نویسندگان یونانی چهار روایت دارند. کتسیاس می‌گوید اردوان، فرماندهٔ نگهبانان، و یک خواجه شاه را کشتند. دیودور و یوستین هم اردوان را نام می‌برند، ارسطو هم. در جزئیات اختلاف دارند و نمی‌دانیم کدام درست است.',
          'پس از او پسر جوانش اردشیر یکم شاه شد. آرامگاهی در نقش رستم به خشایارشا نسبت داده می‌شود.',
        ],
        en: [
          'In August 465 BCE Xerxes was killed. A Babylonian tablet says “his son” killed him; the year and month come from that tablet. But the Greek writers give four accounts. Ctesias says Artabanus, the commander of the guard, and a eunuch killed the king. Diodorus and Justin also name Artabanus, as does Aristotle. They differ in the details, and we do not know which is right.',
          'After him his young son Artaxerxes I became king. A tomb at Naqsh-e Rostam is attributed to Xerxes.',
        ],
      },
      sources: ['bm32234', 'stolper1988', 'ctesias', 'diodorus', 'justin', 'aristotle'],
    },
  ],
}

export const xerxesLens: Lens = {
  title: B('خشایارشا از عینک مالکیت و آزادی', 'Xerxes through the lens of property and liberty'),
  paras: {
    fa: [
      'ما در این سایت تاریخ ایران را با یک پرسش می‌خوانیم: جان، خانه و دسترنج مردم چقدر از دست‌درازی قدرت در امان بود؟',
      'در دوران خشایارشا مالکیت خصوصی، قرارداد و بازار، مثلاً در سندهای بابلی، ادامه داشت و شهرها و جماعت‌ها قانون‌ها و آیین‌های محلی خود را داشتند. در برابر، کار اجباری مثل کندن کانال آتوس، سربازگیری و خراج بود و هر که با شورش همراه می‌شد مال و جانش در خطر بود. منابع از آزادی فرد در برابر شاه سخنی نمی‌گویند.',
      'برداشت ما این است: شاهنشاهی‌ای که خراجش با جنگی بزرگ در کشوری دور خرج می‌شود، بار آن را بر دوش مردم می‌گذارد، و مردم در انتخاب آن جنگ هیچ سهمی ندارند. این تصویر برداشت ماست، نه گزارش سند.',
    ],
    en: [
      'On this site we read the history of Iran with one question: how safe were people’s lives, homes and earnings from the reach of power?',
      'In the time of Xerxes private property, contracts and markets, for example in the Babylonian documents, went on, and cities and communities kept their own laws and customs. Against that stood forced labour such as the cutting of the Athos canal, conscription and tribute, and whoever joined a revolt risked property and life. The sources say nothing of an individual’s liberty against the king.',
      'Our reading is this: an empire whose tribute is spent on a great war in a far country puts its weight on the people, and the people have no say in choosing that war. This picture is our reading, not a report of the evidence.',
    ],
  },
  sources: ['kuhrt', 'briant', 'royal-inscr'],
  link: { href: B('/property', '/en/property'), label: B('حقوق مالکیت در تاریخ ایران', 'Property rights in the history of Iran') },
}
