/**
 * Phraates IV (37–2 BCE): Antony’s campaign of 36 BCE, Tiridates, the return of the standards (20 BCE), Musa.
 * Spine: Plutarch Antony 37–50 (Dryden–Clough), Justin 42.5, Res Gestae 29 and 32, Josephus Ant. 18.2.4, Dio 49 (paraphrase),
 * Iranica (Olbrycht “Phraates IV”, Chaumont “Antony”, “Arsacids”).
 */
import { phraatesIVLens, phraatesIVStory } from './stories'
import type { Bi, FeaturedKing, MapEvent } from '../featured/types'
import {
  ARAXES, ARTAXATA, ATROPATENE, CARANA, CTESIPHON, PAR, PHRAASPA, SAMOSATA, ZEUGMA,
  clipFor, ev, note, photos, pick, related, sec,
} from './common'

const B = (fa: string, en: string): Bi => ({ fa, en })
const STATIANUS: [number, number] = [45.2, 38.2]
const ROME_SYRIA: [number, number] = [36.2, 36.2]

const purge = ev('purge', -37, B('۳۷ پ.م.', '37 BCE'), 'admin', CTESIPHON, B('تخت با خون', 'A throne won in blood'), B('فرهاد پس از مرگ ارد، برادرانش را کشت؛ یوستینوس می‌گوید هر سی برادر و حتی پسر بزرگ خودش را. بسیاری از بزرگان گریختند. یکی از آنان، مونایسس، نزد آنتونیوس رفت.', 'After Orodes’ death Phraates killed his brothers; Justin says all thirty, and even his own grown son. Many nobles fled. One of them, Monaeses, went over to Antony.'), 'probable', ['justin', 'plut-antony', 'dio', 'ir-phraates4'], note('شمار «سی برادر» از یوستینوس است. دیو تنها از کشتن نابرادری‌های کماگنی و آنتیوخوس شاه کماگنه می‌گوید.', 'The “thirty brothers” are Justin’s. Dio mentions only the killing of his half-brothers by a Commagenian mother and of Antiochus of Commagene.'))
const muster = ev('muster', -36, B('بهار تا تابستان ۳۶ پ.م.', 'spring–summer 36 BCE'), 'campaign', CARANA, B('آنتونیوس از ارمنستان می‌آید', 'Antony comes through Armenia'), B('مارکوس آنتونیوس درفش‌ها و اسیران حران را خواست؛ فرهاد نپذیرفت. آنتونیوس از زئوگما به شمال رفت و در ارمنستان سپاهی بزرگ گرد آورد: به گفتهٔ پلوتارک ۶۰ هزار پیادهٔ رومی، ۱۰ هزار سوار و ۳۰ هزار از دیگر مردمان. آرتاوازد، شاه ارمنستان، ۱۶ هزار سوار و پیاده آورد. او از راه ارمنستان به ماد آتورپاتکان رفت تا از کوهستان بر پارت بتازد.', 'Mark Antony demanded the standards and prisoners of Carrhae; Phraates refused. Antony went north from Zeugma and mustered a huge army in Armenia: Plutarch gives 60,000 Roman foot, 10,000 horse and 30,000 of other nations. Artavasdes, king of Armenia, brought 6,000 horse and 7,000 foot. He went through Armenia into Media Atropatene to strike at Parthia from the mountains.'), 'probable', ['plut-antony', 'ir-antony', 'ir-arsacids'], { route: [ROME_SYRIA, ZEUGMA, SAMOSATA, [40.0, 38.8], CARANA, ARTAXATA], ...note('شمارهای پلوتارک بزرگ‌اند و شاید بزرگ‌نمایی. جای گردآوری (کارانا نزدیک ارزروم یا آرتاشات) روشن نیست.', 'Plutarch’s numbers are large and may be exaggerated. The mustering point (Carana near Erzurum, or Artaxata) is uncertain.') })
const siege = ev('siege', -36, B('تابستان ۳۶ پ.م.', 'summer 36 BCE'), 'campaign', PHRAASPA, B('محاصرهٔ فراسپا', 'The siege of Phraaspa'), B('آنتونیوس شتابان به سوی فراسپا، پایتخت ماد آتورپاتکان، رفت و ارابه‌های محاصره را، از جمله دژکوبی هشتاد پایی، با استاتیانوس پشت سر گذاشت. ابزار محاصره نداشت و ناچار تپه‌ای خاکی کنار دیوار ساخت که کاری کند بود.', 'Antony hurried on to Phraaspa, the capital of Media Atropatene, leaving the siege train, including an eighty-foot ram, behind with Statianus. Without siege engines he had to build an earth mound against the wall, slow work.'), 'probable', ['plut-antony', 'ir-antony'], { route: [ARTAXATA, ATROPATENE, PHRAASPA], ...note('جای فراسپا دانسته نیست. شومون (ایرانیکا) آن را احتمالاً نزدیک مراغه می‌داند؛ پیشنهاد تخت سلیمان اثبات نشده است.', 'Phraaspa’s site is unknown. Chaumont (Iranica) places it probably near Maragheh; the Takht-e Soleyman proposal is unproven.') })
const statianus = ev('statianus', -36, B('تابستان ۳۶ پ.م.', 'summer 36 BCE'), 'battle', STATIANUS, B('نابودی ابزار محاصره', 'The siege train destroyed'), B('فرهاد سواران بسیاری را به سراغ ارابه‌ها فرستاد. استاتیانوس و ده هزار تن کشته شدند، ابزارها شکسته شد و پولمون، شاه پونتوس، اسیر شد. آرتاوازد ارمنی، که این را دید، با سپاهش بازگشت.', 'Phraates sent a strong body of horse against the train. Statianus and 10,000 men were killed, the engines broken and Polemon, king of Pontus, captured. Seeing this, Artavasdes of Armenia went home with his army.'), 'secure', ['plut-antony', 'ir-antony', 'dio'], { route: [PHRAASPA, STATIANUS], ...note('شومون می‌گوید پلوتارک از گزارش دلیوس، افسر آنتونیوس، بهره برده و رنگ دفاع از آنتونیوس و نکوهش آرتاوازد دارد.', 'Chaumont says Plutarch drew on the report of Dellius, one of Antony’s officers, and leans towards defending Antony and blaming Artavasdes.') })
const retreat = ev('retreat', -36, B('پاییز ۳۶ پ.م.', 'autumn 36 BCE'), 'campaign', ARAXES, B('عقب‌نشینی ۲۷ روزه', 'The 27-day retreat'), B('آنتونیوس با آمدن زمستان محاصره را رها کرد. ۲۷ روز تا رود ارس زیر یورش سواران پارتی، از گرسنگی و بیماری، راه پیمود. به گفتهٔ پلوتارک ۲۰ هزار پیاده و ۴ هزار سوار از دست داد که بیش از نیمی از بیماری مردند.', 'With winter coming Antony abandoned the siege. For 27 days he marched to the Araxes under attack from Parthian horse, through hunger and disease. Plutarch says he lost 20,000 foot and 4,000 horse, more than half of them to disease.'), 'secure', ['plut-antony', 'ir-antony'], { route: [PHRAASPA, [46.4, 38.0], [45.9, 38.6], ARAXES, ARTAXATA] })
const tiridates = ev('tiridates', -30, B('حدود ۳۱–۲۵ پ.م.', 'c. 31–25 BCE'), 'battle', CTESIPHON, B('شورش تیرداد', 'The revolt of Tiridates'), B('مدعی‌ای به نام تیرداد چند بار فرهاد را بیرون کرد. فرهاد با یاری «سکاها» (چادرنشینان شرقی) بازگشت. تیرداد نزد اوگوستوس گریخت و کوچک‌ترین پسر فرهاد را با خود برد.', 'A pretender called Tiridates drove Phraates out more than once. Phraates came back with the help of the “Scythians” (eastern nomads). Tiridates fled to Augustus, taking Phraates’ youngest son with him.'), 'probable', ['justin', 'ir-arsacids', 'dio'], note('تاریخ‌ها از سکه‌های تیرداد و نوشته‌های پراکنده بازسازی شده‌اند و دقیق نیستند.', 'The dates are reconstructed from Tiridates’ coins and scattered texts and are not exact.'))
const standards = ev('standards', -20, B('۱۲ مه ۲۰ پ.م.', '12 May 20 BCE'), 'admin', ZEUGMA, B('بازگرداندن درفش‌ها', 'The return of the standards'), B('اوگوستوس به سوریه آمد و سپاهی به سوی ارمنستان روان شد. فرهاد، نگران از جنگ، درفش‌ها و اسیران بازماندهٔ کراسوس و آنتونیوس را پس داد. پیمانی نانوشته فرات را مرز کرد و برتری روم را در ارمنستان پذیرفت. اوگوستوس آن را پیروزی بزرگ خود نمایاند.', 'Augustus came to Syria and an army moved towards Armenia. Phraates, fearing war, gave back the standards and the surviving prisoners of Crassus and Antony. An informal treaty made the Euphrates the frontier and accepted Roman overlordship of Armenia. Augustus presented it as a great victory.'), 'secure', ['res-gestae', 'justin', 'ir-arsacids', 'ir-phraates4'], { route: [CTESIPHON, [41.5, 35.5], ZEUGMA], ...note('روز ۱۲ مه تاریخ تقدیم درفش‌ها به پرستشگاه مارس انتقام‌گیر در روم است، نه لحظهٔ تحویل در فرات؛ برخی آن را به سال‌های بعد می‌برند.', 'The date of 12 May is that of the dedication to Mars Ultor in Rome, not of the handover on the Euphrates; some put the dedication later.') })

const events: MapEvent[] = [
  purge,
  ev('monaeses', -37, B('۳۷/۳۶ پ.م.', '37/36 BCE'), 'admin', ROME_SYRIA, B('مونایسس نزد آنتونیوس', 'Monaeses goes over to Antony'), B('پلوتارک: آنتونیوس سه شهر لاریسا، آرتوسا و هیراپولیس را به مونایسس داد؛ اما فرهاد او را با وعده بازخواند و آنتونیوس هم او را بازفرستاد.', 'Plutarch: Antony gave Monaeses three cities, Larissa, Arethusa and Hierapolis; but Phraates lured him back with promises, and Antony let him go.'), 'probable', ['plut-antony']),
  muster, siege, statianus, retreat, tiridates, standards,
  ev('musa', -20, B('حدود ۲۰ پ.م.', 'c. 20 BCE'), 'admin', CTESIPHON, B('موسا، کنیز ایتالیایی', 'Musa, the Italian slave-girl'), B('یوسفوس: کنیزی ایتالیایی به نام ترموسا را «قیصر» به فرهاد پیشکش کرد. فرهاد شیفتهٔ او شد، پسرش فرهادک را زاد و او را همسر رسمی کرد. سکه‌ها نامش را «موسا» می‌نویسند.', 'Josephus: an Italian maidservant called Thermusa was given to Phraates by “Caesar”. Phraates fell for her; she bore him a son, Phraataces, and he made her his lawful wife. The coins write her name as “Musa”.'), 'probable', ['josephus', 'ir-arsacids', 'ir-phraates5'], note('یوسفوس می‌گوید «یولیوس قیصر» او را فرستاد؛ بیشتر پژوهشگران این را اوگوستوس (که نام رسمی‌اش گایوس یولیوس قیصر بود) می‌دانند. تاریخ دقیق دانسته نیست.', 'Josephus says “Julius Caesar” sent her; most scholars take this to mean Augustus (officially Gaius Julius Caesar). The exact date is unknown.')),
  ev('sons', -10, B('حدود ۱۰/۹ پ.م.', 'c. 10/9 BCE'), 'admin', ROME_SYRIA, B('چهار پسر به روم', 'Four sons to Rome'), B('فرهاد چهار پسر بزرگش را با خانواده‌هایشان به روم فرستاد. اوگوستوس آنان را «گروگان» می‌نامد؛ یوسفوس می‌گوید موسا چنین خواست تا راه پسر خودش باز شود.', 'Phraates sent his four eldest sons with their families to Rome. Augustus calls them “pledges”; Josephus says Musa wanted it so as to clear the way for her own son.'), 'probable', ['res-gestae', 'josephus', 'ir-arsacids'], { route: [CTESIPHON, ZEUGMA, ROME_SYRIA] }),
  ev('death', -2, B('۲ پ.م.', '2 BCE'), 'admin', CTESIPHON, B('مرگ با زهر', 'Death by poison'), B('یوسفوس: فرهادک با یاری مادرش موسا پدر را کشت و بر تخت نشست.', 'Josephus: Phraataces, with the help of his mother Musa, killed his father and took the throne.'), 'probable', ['josephus', 'ir-arsacids', 'ir-phraates5'], note('روایت تنها از یوسفوس است؛ تاریخ از سکه‌ها می‌آید.', 'The account is only Josephus’; the date comes from the coins.')),
]

export const phraatesIV: FeaturedKing = {
  slug: 'phraates-iv', name: B('فرهاد چهارم', 'Phraates IV'), dynastyName: PAR,
  reign: B('۳۷–۲ پ.م.', '37–2 BCE'),
  title: B('فرهاد چهارم؛ شکست آنتونیوس، درفش‌های روم و موسا', 'Phraates IV: Antony’s defeat, Rome’s standards and Musa'),
  lede: B(
    'فرهاد چهارم با کشتن برادرانش به تخت رسید و ۳۵ سال فرمان راند. در ۳۶ پ.م. لشکرکشی بزرگ مارکوس آنتونیوس را در ماد آتورپاتکان شکست داد. سپس با شورش تیرداد کشمکش کرد و در ۲۰ پ.م. درفش‌های حران را بی‌جنگ به اوگوستوس پس داد. سرانجام همسرش موسا، کنیزی ایتالیایی، و پسرشان فرهادک او را از میان برداشتند. لشکرکشی آنتونیوس را روی نقشه دنبال کنید.',
    'Phraates IV took the throne by killing his brothers and reigned for 35 years. In 36 BCE he defeated Mark Antony’s great campaign in Media Atropatene. He then fought off Tiridates’ revolt and in 20 BCE gave the Carrhae standards back to Augustus without a battle. In the end his wife Musa, an Italian slave-girl, and their son Phraataces got rid of him. Follow Antony’s campaign on the map.'),
  stats: [
    { n: B('۳۵', '35'), l: B('سال پادشاهی', 'years of reign') },
    { n: B('۱۰۰٬۰۰۰', '100,000'), l: B('سپاه آنتونیوس (پلوتارک)', 'Antony’s army (Plutarch)') },
    { n: B('۲۴٬۰۰۰', '24,000'), l: B('تلفات آنتونیوس', 'Antony’s losses') },
    { n: B('۲۷', '27'), l: B('روز عقب‌نشینی تا ارس', 'days of retreat to the Araxes') },
  ],
  mapTitle: B('نقشهٔ متحرک: پادشاهی فرهاد چهارم', 'Animated map: the reign of Phraates IV'),
  events, span: [-37, -2],
  campaign: {
    id: 'reign',
    title: B('لشکرکشی آنتونیوس و بازگشت درفش‌ها (۳۷–۲۰ پ.م.)', 'Antony’s campaign and the return of the standards (37–20 BCE)'),
    intro: {
      fa: ['کشتار برادران، لشکرکشی آنتونیوس از زئوگما و ارمنستان به فراسپا، نابودی ابزار محاصره، عقب‌نشینی ۲۷ روزه، شورش تیرداد و پیمان ۲۰ پ.م. هر گام می‌گوید قطعی، محتمل یا محل بحث است. مسیرها طرح‌وارند و جای فراسپا دانسته نیست.'],
      en: ['The purge of the brothers, Antony’s march from Zeugma through Armenia to Phraaspa, the destruction of the siege train, the 27-day retreat, Tiridates’ revolt and the settlement of 20 BCE. Each step says whether it is secure, probable or disputed. The routes are sketches and Phraaspa’s site is unknown.'],
    },
    events: [purge, muster, siege, statianus, retreat, tiridates, standards], span: [-37, -20], view: [34, 32, 50, 41.5],
    places: [
      { name: B('زئوگما', 'Zeugma'), c: ZEUGMA, left: true }, { name: B('سمیساط', 'Samosata'), c: SAMOSATA, left: true }, { name: B('کارانا', 'Carana'), c: CARANA },
      { name: B('آرتاشات', 'Artaxata'), c: ARTAXATA }, { name: B('رود ارس', 'Araxes'), c: ARAXES }, { name: B('آتورپاتکان', 'Atropatene'), c: ATROPATENE },
      { name: B('فراسپا (؟)', 'Phraaspa (?)'), c: PHRAASPA }, { name: B('تیسفون', 'Ctesiphon'), c: CTESIPHON },
    ],
    clip: clipFor('phraates-iv'),
  },
  shareImage: '/media/phraates-iv/reign-en.png',
  dossier: [
    sec('antony', 'لشکرکشی آنتونیوس، ۳۶ پ.م.', 'Antony’s campaign, 36 BCE',
      [['آنتونیوس می‌خواست با پیروزی بر پارت در رقابت با اوکتاویان (اوگوستوس آینده) دست بالا را پیدا کند. به جای راه بیابانی کراسوس، از کوهستان ارمنستان و ماد آمد. شتاب کرد و ابزار محاصره را پشت سر گذاشت؛ فرهاد آن را نابود کرد و آرتاوازد ارمنی کنار کشید. فراسپا ایستادگی کرد و آنتونیوس با زمستان پیش رو عقب نشست.'],
       ['Antony wanted a Parthian victory to gain the upper hand in his rivalry with Octavian (the future Augustus). Instead of Crassus’ desert road he came through the mountains of Armenia and Media. He hurried and left his siege train behind; Phraates destroyed it, and Artavasdes of Armenia pulled out. Phraaspa held, and with winter ahead Antony retreated.']],
      [['شومون (ایرانیکا) می‌گوید این شکست برای روم کمتر از حران ویرانگر نبود، اما رومیان آن را کمتر یاد کردند. پلوتارک بر پایهٔ گزارش دلیوس، افسر آنتونیوس، می‌نویسد و گناه را بیشتر به گردن آرتاوازد می‌اندازد. آنتونیوس بعدها آرتاوازد را به نیرنگ گرفت و به اسکندریه برد.'], ['Chaumont (Iranica) says this defeat was hardly less ruinous for Rome than Carrhae, though the Romans remembered it less. Plutarch writes from the report of Dellius, one of Antony’s officers, and puts much of the blame on Artavasdes. Antony later seized Artavasdes by a trick and took him to Alexandria.']],
      [['پارت دوباره نشان داد که با جنگ ستاندنی نیست. فرهاد با سوار سبک و زدن پشت جبهه، سپاهی سه برابر را بی نبرد بزرگ فرسود. هزینهٔ جاه‌طلبی یک فرمانده را باز سربازان و روستاییان سر راه پرداختند.'], ['Parthia showed again that it could not be taken by war. With light horse and strikes at the rear, Phraates wore down an army three times his size without a pitched battle. The cost of one commander’s ambition was again paid by soldiers and by the villagers in his path.']],
      ['plut-antony', 'ir-antony', 'dio'], {
        quotes: [
          { text: 'There appeared sixty thousand Roman foot, ten thousand horse, Spaniards and Gauls, who counted as Romans; and, of other nations, horse and foot, thirty thousand.', fa: 'شصت هزار پیادهٔ رومی، ده هزار سوار اسپانیایی و گل که رومی شمرده می‌شدند، و سی هزار سوار و پیاده از دیگر مردمان نمایان شدند.', ref: 'Plutarch, Antony 37', source: 'plut-antony' },
          { text: 'he had lost twenty thousand foot and four thousand horse, of which the better half perished, not by the enemy, but by diseases. Their march was of twenty-seven days from Phraata, during which they had beaten the Parthians in eighteen battles, though with little effect…', fa: 'او بیست هزار پیاده و چهار هزار سوار از دست داده بود که بیش از نیمی از آنان نه به دست دشمن، بلکه از بیماری مردند. راهپیمایی‌شان از فراتا بیست و هفت روز بود و در این مدت پارتیان را در هجده نبرد شکست دادند، هرچند بی‌اثر…', ref: 'Plutarch, Antony 50', source: 'plut-antony' },
        ],
      }),
    sec('standards', 'درفش‌ها: پیروزی بی‌جنگ اوگوستوس', 'The standards: Augustus’ bloodless victory',
      [['در ۲۰ پ.م. فرهاد درفش‌های گرفته‌شده از کراسوس، دکیدیوس ساکسا و آنتونیوس را با اسیران بازمانده پس داد. اوگوستوس آن را در سنگ‌نبشتهٔ کارهایش آورد، بر سکه‌ها و بر جوشن تندیس پریما پورتا نقش کرد و درفش‌ها را در پرستشگاه مارس انتقام‌گیر گذاشت.'], ['In 20 BCE Phraates returned the standards taken from Crassus, Decidius Saxa and Antony, with the surviving prisoners. Augustus recorded it in his Res Gestae, put it on coins and on the breastplate of the Prima Porta statue, and laid the standards in the temple of Mars Ultor.']],
      [['منابع رومی آن را تسلیم پارت می‌نمایانند («همچون خواهندگان»)؛ اما در واقع پیمانی میان دو هم‌تراز بود: فرات مرز شد و روم در برابرش از پشتیبانی تیرداد دست کشید. فرهاد نیازی به جنگ نداشت و تختش را امن کرد.'], ['The Roman sources present it as Parthian submission (“as suppliants”); in fact it was a deal between equals: the Euphrates became the frontier, and in return Rome dropped Tiridates. Phraates had no need for war and made his throne safe.']],
      [['تبلیغات اوگوستوس یک بده‌بستان دیپلماتیک را «پیروزی» نامید. صلح میان دو قدرت، که بازرگانی را از فرات تا چین باز نگه داشت، بیش از هر نبردی به سود مردم دو سو بود.'], ['Augustus’ propaganda called a diplomatic deal a “victory”. Peace between the two powers, which kept trade open from the Euphrates to China, served the people on both sides better than any battle.']],
      ['res-gestae', 'justin', 'ir-arsacids', 'ir-phraates4'], {
        quotes: [
          { text: 'I compelled the Parthians to return to me the spoils and standards of three Roman armies, and as suppliants to seek the friendship of the Roman people. Furthermore I placed those standards in the sanctuary of the temple of Mars Ultor.', fa: 'پارتیان را وادار کردم غنایم و درفش‌های سه سپاه رومی را به من پس دهند و همچون خواهندگان دوستی مردم روم را بجویند. آن درفش‌ها را در حرم پرستشگاه مارس انتقام‌گیر نهادم.', ref: 'Res Gestae 29', source: 'res-gestae' },
          { text: 'Whatever prisoners, accordingly, remained of the army of Crassus or Antonius throughout Parthia, were collected together, and sent, with the military standards that had been taken, to Augustus. In addition to this, the sons and grandsons of Phraates were delivered to Augustus as hostages; and thus Caesar effected more by the power of his name, than any other general could have done by his arms.', fa: 'پس هر اسیری که از سپاه کراسوس یا آنتونیوس در سراسر پارت مانده بود گرد آوردند و با درفش‌های گرفته‌شده نزد اوگوستوس فرستادند. افزون بر این، پسران و نوادگان فرهاد به گروگان به اوگوستوس سپرده شدند؛ و چنین بود که قیصر با نیروی نامش بیش از آنچه هر سردار دیگری با سلاح می‌توانست، به دست آورد.', ref: 'Justin 42.5.11–12', source: 'justin' },
        ],
        photos: ['augustus'],
      }),
    sec('musa', 'موسا و پسران در روم', 'Musa and the sons in Rome',
      [['یوسفوس می‌گوید ترموسا (بر سکه‌ها: موسا)، کنیزی ایتالیایی پیشکش «قیصر»، دل فرهاد را برد، همسر رسمی شد و فرهاد را واداشت پسران مشروعش را به روم بفرستد تا راه پسر خودش، فرهادک، باز شود. سپس فرهادک با یاری او پدر را کشت. اوگوستوس در سنگ‌نبشته‌اش می‌گوید فرهاد «همهٔ پسران و نوادگانش را» بی‌آنکه در جنگی شکست خورده باشد به ایتالیا فرستاد.'], ['Josephus says Thermusa (on the coins: Musa), an Italian slave-girl given by “Caesar”, won Phraates’ heart, became his lawful wife and persuaded him to send his legitimate sons to Rome to clear the way for her own son, Phraataces. Then Phraataces, with her help, killed his father. Augustus says in his Res Gestae that Phraates sent “all his sons and grandsons” to Italy without having been beaten in any war.']],
      [['برخی پژوهشگران موسا را کارگزار روم می‌دانند؛ این حدس است. فرستادن پسران را می‌توان نقشهٔ خود فرهاد هم دید: شاهزادگان دور از دسترس شورشیان، تخت را امن‌تر می‌کردند. داستان زناشویی فرهادک با مادرش شاید تبلیغ دشمنان او باشد.'], ['Some scholars see Musa as a Roman agent; that is a guess. Sending the sons can also be read as Phraates’ own plan: princes out of the rebels’ reach made the throne safer. The story of Phraataces marrying his mother may be his enemies’ propaganda.']],
      [['شاهزادگان پارتی در روم بزرگ شدند و روم از آن پس بارها با «شاهی ساخت روم» در کار پارت دست برد. گروگان‌دادن امنیت امروز را با نفوذ بیگانه در فردا خرید.'], ['The Parthian princes grew up in Rome, and from then on Rome repeatedly meddled in Parthia with “a king made in Rome”. Giving hostages bought today’s security at the price of foreign influence tomorrow.']],
      ['josephus', 'res-gestae', 'ir-arsacids', 'ir-phraates5'], {
        quotes: [
          { text: 'King Phrates of the Parthians, son of Orodes, sent all his sons and grandsons into Italy to me, though defeated in no war, but seeking our friendship through the pledges of his children.', fa: 'فرهاد، شاه پارتیان، پسر ارد، همهٔ پسران و نوادگانش را نزد من به ایتالیا فرستاد، بی‌آنکه در جنگی شکست خورده باشد، بلکه با گروگان گذاشتن فرزندانش دوستی ما را جست.', ref: 'Res Gestae 32', source: 'res-gestae' },
          { text: 'When Phraates had had legitimate sons of his own, he had also an Italian maid-servant, whose name was Thermusa, who had been formerly sent to him by Julius Cæsar, among other presents. He first made her his concubine; but he being a great admirer of her beauty, in process of time having a son by her, whose name was Phraataces, he made her his legitimate wife, and had a great respect for her.', fa: 'فرهاد پسران مشروعی داشت، و نیز کنیزی ایتالیایی به نام ترموسا که پیش‌تر یولیوس قیصر همراه پیشکش‌های دیگر برایش فرستاده بود. نخست او را هم‌خوابه کرد؛ اما چون شیفتهٔ زیبایی‌اش بود، با گذشت زمان که از او پسری به نام فرهادک یافت، او را همسر مشروع خود کرد و بسیار گرامی‌اش داشت.', ref: 'Josephus, Antiquities 18.2.4', source: 'josephus' },
        ],
        photos: ['coin-musa'],
      }),
  ],
  synthesis: {
    title: B('جمع‌بندی', 'Synthesis'),
    paras: {
      fa: ['فرهاد چهارم شاهی بی‌رحم اما کاردان بود: با کشتار به تخت رسید، سپاه آنتونیوس را بی نبرد بزرگ فرسود و با بازدادن درفش‌ها صلحی بلند با روم خرید. اما با فرستادن پسرانش به روم و میدان دادن به موسا، راه دخالت روم و جنگ جانشینی را باز کرد.', 'منابع باز بیشتر رومی‌اند و پیروزی‌های پارت را کوچک و دیپلماسی‌اش را تسلیم می‌نمایانند.'],
      en: ['Phraates IV was a ruthless but able king: he came to the throne by massacre, wore down Antony’s army without a pitched battle and bought a long peace with Rome by giving back the standards. But by sending his sons to Rome and giving Musa room, he opened the way to Roman meddling and succession wars.', 'The sources are again mostly Roman, shrinking Parthia’s victories and presenting its diplomacy as surrender.'],
    },
    sources: ['plut-antony', 'res-gestae', 'josephus', 'ir-phraates4'],
  },
  sources: pick('plut-antony', 'justin', 'res-gestae', 'josephus', 'dio', 'ir-phraates4', 'ir-antony', 'ir-arsacids', 'ir-phraates5', 'debevoise', 'sellwood'),
  story: phraatesIVStory,
  lens: phraatesIVLens,
  photos: photos('coin-phraates4', 'augustus', 'coin-musa'),
  related: related(['orodes-ii', 'ارد دوم، پدرش', 'Orodes II, his father'], ['phraates-v', 'فرهادک، پسرش', 'Phraates V, his son'], ['vonones-i', 'ونن یکم، پسرش', 'Vonones I, his son']),
  wikipedia: 'https://en.wikipedia.org/wiki/Phraates_IV',
}
