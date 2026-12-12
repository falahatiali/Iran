/**
 * «۲۸ مرداد در یک نگاه»: the short, plain opening of /event/28-mordad.
 * Every line repeats what the timeline, the stories-against-evidence cards and the analysis below it say, with the same sources.
 */
import type { Bi } from '../featured/types'
import type { Certainty } from './index'

const B = (fa: string, en: string): Bi => ({ fa, en })

export interface GuideStep { id: string; title: Bi; body: Bi; certainty: Certainty; sources: string[] }

export const guide = {
  kicker: B('پیش از ورود به جزئیات', 'Before the details'),
  title: B('۲۸ مرداد در یک نگاه', '28 Mordad at a glance'),
  lead: B(
    'نه جمله‌های کوتاه، نه حکم نهایی. هر بند را در ادامهٔ صفحه با سند و منبع می‌خوانید. برچسب کنار هر بند می‌گوید آن بند چقدر قطعی است.',
    'Short steps, not a verdict. Each one is set out with its documents and sources further down. The label beside it says how settled it is.'),
  steps: [
    {
      id: 'oil',
      title: B('نفت و بن‌بست', 'Oil and the deadlock'),
      body: B('در اسفند ۱۳۲۹ مجلس ملی‌شدن نفت را تصویب کرد و در اردیبهشت ۱۳۳۰ مصدق نخست‌وزیر شد. بریتانیا نفت ایران را تحریم کرد و گفت‌وگوها به توافق نرسید.',
        'In March 1951 the Majles voted to nationalise oil, and in April 1951 Mosaddeq became prime minister. Britain boycotted Iranian oil and the talks produced no agreement.'),
      certainty: 'secure', sources: ['iranica-coup', 'katouzian-1990', 'azimi-1989'],
    },
    {
      id: 'allies',
      title: B('یاران از او جدا شدند', 'His allies drew away'),
      body: B('پس از ۳۰ تیر ۱۳۳۱ کاشانی، بقایی و مکی، که در ملی‌شدن نفت با مصدق بودند، از او فاصله گرفتند. مخالفانش در مجلس، ارتش و دربار بیشتر شدند.',
        'After 30 Tir 1331 Kashani, Baqa’i and Makki, who had stood with him over oil, drew away. His opponents grew in the Majles, the army and the court.'),
      certainty: 'secure', sources: ['iranica-coup', 'azimi-1989'],
    },
    {
      id: 'powers',
      title: B('اختیارات و همه‌پرسی', 'Emergency powers and the referendum'),
      body: B('مجلس به مصدق اختیار قانون‌گذاری شش‌ماهه داد و در دی ۱۳۳۱ آن را یک سال تمدید کرد. در مرداد ۱۳۳۲ او مجلس را با همه‌پرسی منحل کرد. صندوق آری و نه جدا بود و رأی مخفی نبود.',
        'The Majles gave Mosaddeq six months of law-making powers and in January 1953 extended them by a year. In August 1953 he dissolved the Majles by referendum. Yes and no votes went in separate boxes and the ballot was not secret.'),
      certainty: 'secure', sources: ['nezamat-powers-6mo', 'nezamat-powers-1yr', 'nyt-1953-08-04', 'gasiorowski-2004'],
    },
    {
      id: 'law',
      title: B('آیا قانون اجازه می‌داد؟', 'Did the law allow it?'),
      body: B('اصل ۴۸ پس از اصلاح ۱۳۲۸ حق انحلال مجلس را به شاه داده بود. هواداران شاه می‌گویند همه‌پرسی نخست‌وزیر با آن نمی‌خواند. هواداران مصدق می‌گویند مجلس هفدهم فلج شده بود. مهدی تدینی یادآوری می‌کند که سنجابی، صدیقی و نصرت‌الله امینی، از نزدیکان مصدق، با همه‌پرسی مخالف بودند.',
        'Article 48, as amended in 1949, gave the power to dissolve the Majles to the shah. The shah’s supporters say a prime minister’s referendum cannot square with it; Mosaddeq’s supporters say the 17th Majles was paralysed. Mahdi Tadayyoni notes that Sanjabi, Sadighi and Nosratollah Amini, men close to Mosaddeq, opposed the referendum.'),
      certainty: 'disputed', sources: ['art48-1949', 'iranica-constitution', 'azimi-1989', 'katouzian-1990', 'tadayyoni-10535'],
    },
    {
      id: 'plan',
      title: B('طرح خارجی', 'The foreign plan'),
      body: B('سیا و MI6 طرحی برای برکناری مصدق نوشتند که در خرداد ۱۳۳۲ نهایی شد. سیا در ۲۰۱۳ رسماً پذیرفت که در طراحی و اجرای کودتا دست داشت. وزارت خارجهٔ آمریکا اسناد آن را در ۲۰۱۷ منتشر کرد.',
        'The CIA and MI6 wrote a plan to remove Mosaddeq, finalised in June 1953. In 2013 the CIA formally acknowledged a hand in planning and carrying out the coup, and in 2017 the State Department published the records.'),
      certainty: 'secure', sources: ['nsa-435', 'frus-2017', 'wilber'],
    },
    {
      id: 'decrees',
      title: B('فرمان شاه و شب ۲۴ مرداد', 'The shah’s decrees and the night of 15 August'),
      body: B('شاه فرمان برکناری مصدق و نخست‌وزیری زاهدی را امضا کرد. شب ۲۴ مرداد سرهنگ نصیری فرمان را برد، اما مصدق از پیش خبر داشت و او را بازداشت کرد. شاه به بغداد و سپس رم رفت.',
        'The shah signed decrees dismissing Mosaddeq and naming Zahedi. On the night of 15 August Colonel Nasiri carried the decree, but Mosaddeq had been warned and arrested him. The shah flew to Baghdad and then Rome.'),
      certainty: 'secure', sources: ['iranica-coup', 'wilber'],
    },
    {
      id: 'day',
      title: B('روز ۲۸ مرداد', 'The day itself'),
      body: B('صبح جمعیتی در جنوب تهران گرد آمد. در طول روز واحدهایی از ارتش و شهربانی و شهروندانی دیگر به آن پیوستند، رادیو را گرفتند و تانک‌ها خانهٔ مصدق را زدند. مصدق روز بعد تسلیم شد و شاه سه روز بعد بازگشت. شمار کشته‌ها قطعی نیست.',
        'In the morning a crowd gathered in south Tehran. During the day army and police units and other citizens joined it, seized the radio, and tanks attacked Mosaddeq’s house. He surrendered the next day and the shah returned three days later. The death toll is not settled.'),
      certainty: 'secure', sources: ['iranica-coup', 'abrahamian-2013', 'rahnema-2015'],
    },
    {
      id: 'after',
      title: B('پس از آن', 'Afterwards'),
      body: B('مصدق به سه سال زندان محکوم شد و تا مرگ در ۱۳۴۶ در احمدآباد در حبس خانگی ماند. حسین فاطمی اعدام شد. شبکهٔ نظامی حزب توده کشف شد و در ۱۳۳۳ قرارداد کنسرسیوم نفت بسته شد.',
        'Mosaddeq was sentenced to three years in prison and then lived under house arrest at Ahmadabad until his death in 1967. Hossein Fatemi was executed. The Tudeh military network was uncovered and in 1954 the oil consortium agreement was signed.'),
      certainty: 'secure', sources: ['iranica-coup', 'iranica-communism', 'iranica-oil'],
    },
    {
      id: 'open',
      title: B('هنوز محل بحث', 'Still argued over'),
      body: B('پژوهشگران بر سر این سه پرسش هم‌نظر نیستند: سهم سیا در برابر نیروهای داخلی چقدر بود؟ واژهٔ درست «کودتا» است یا «برکناری»؟ خطر حزب توده تا چه اندازه فوری بود؟ دیدگاه‌ها را در بخش «پژوهشگران چه می‌گویند» می‌بینید.',
        'Scholars do not agree on three questions. How large was the CIA’s part against domestic forces? Is the right word “coup” or “dismissal”? How immediate was the Tudeh danger? The views are set out under “What scholars say”.'),
      certainty: 'disputed', sources: ['gasiorowski-2004', 'katouzian-1990', 'bayandor-2010', 'takeyh-2014'],
    },
  ] as GuideStep[],
}
