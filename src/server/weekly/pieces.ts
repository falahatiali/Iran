/* The pieces of «پروندهٔ هفته», newest first. Server only: never import this from a component, or the words of a
 * piece still in its members' week would travel in the page's script.
 * Every sentence of a piece restates what a sourced page of the site already says, and names that page. */
import type { WeeklyPiece, WeeklyPoll } from '../../lib/weekly'

export const WEEKLY_PIECES: readonly WeeklyPiece[] = [
  {
    slug: 'cyrus-death',
    release: '2026-12-28',
    kicker: 'پروندهٔ هفته',
    title: 'کوروش چگونه مرد؟ چهار روایت و یک سال',
    lead: 'سال مرگ کوروش را لوح‌های بابلی می‌گویند: ۵۳۰ پیش از میلاد. اما اینکه چگونه مرد، چهار نویسندهٔ باستان چهار جور گفته‌اند و هیچ‌کدام با دیگری نمی‌خواند.',
    sections: [
      {
        title: 'آنچه کمابیش روشن است',
        paras: [
          'کوروش در ۵۳۰ پیش از میلاد در جنگ با مردمی در شمال‌شرق، نزدیک آمودریا، درگذشت. این اندازه را می‌توان گفت.',
          'ماه مرگ روشن نیست. پارکر و دابرستاین ژوئیه یا اوت را پیشنهاد کرده‌اند. داندامایف به لوحی از کیش اشاره می‌کند که تاریخ ۴ دسامبر ۵۳۰ را دارد و هنوز به نام کوروش است؛ او از این لوح نتیجه می‌گیرد که مرگ در پایان همان سال بود.',
        ],
      },
      {
        title: 'روایت هرودوت: تومیریس و ماساگت‌ها',
        paras: [
          'هرودوت می‌گوید کوروش در جنگ با ماساگت‌ها و ملکه‌شان، تومیریس، کشته شد و ملکه سر او را در مشکی پر از خون فرو برد.',
          'هرودوت یونانی بود و حدود صد سال پس از کوروش می‌نوشت. خودش هم می‌گوید از مرگ کوروش «داستان‌های بسیار» گفته می‌شود و او آن را که باورکردنی‌تر دیده آورده است.',
        ],
      },
      {
        title: 'روایت کتسیاس: نیزهٔ هندی',
        paras: [
          'کتسیاس جنگ را با دربیک‌ها می‌داند که هندیان یاری‌شان می‌کردند. به گفتهٔ او کوروش با نیزه‌ای هندی زخمی شد و چند روز بعد مرد، و کمبوجیه پیکرش را با باگاپات به پارس فرستاد.',
        ],
      },
      {
        title: 'روایت بروسوس: داهه‌ها',
        paras: [
          'بروسوس تنها می‌گوید کوروش در جنگ با داهه‌ها مرد. پس در سه روایت سه نام برای دشمن آمده است: ماساگت‌ها، دربیک‌ها و داهه‌ها.',
        ],
      },
      {
        title: 'روایت گزنفون: مرگ در بستر',
        paras: [
          'گزنفون در «کوروپدیا» می‌نویسد کوروش با آرامش در بستر مرد. کوروپدیا رمانی آموزشی دربارهٔ فرمانروای آرمانی است، نه تاریخ‌نامه.',
        ],
      },
      {
        title: 'پس کدام درست است؟',
        paras: [
          'این روایت‌ها با هم نمی‌خوانند. سانچیسی‌وردنبورخ می‌گوید جزئیات مرگ کوروش را نمی‌توان دانست. تنها سال مرگ و جنگی در شمال‌شرق کمابیش روشن است.',
          'پیکر او به پاسارگاد برده و در آرامگاه سنگی گذاشته شد. آرامگاه را آریان و استرابون وصف کرده‌اند، اما گور در دوران باستان غارت شد و دیگر نمی‌توان آزمود که پیکر واقعاً آنجا بوده است.',
        ],
      },
    ],
    sources: [
      { label: 'M. A. Dandamayev, «Cyrus iii. Cyrus II the Great», Encyclopaedia Iranica' },
      { label: 'Herodotus, The Histories 1.201–214, tr. A. D. Godley (1920)' },
      { label: 'Ctesias of Cnidus, Persica (via Photius’ epitome)' },
      { label: 'Xenophon, Cyropaedia, tr. H. G. Dakyns (1914)', url: 'https://www.gutenberg.org/ebooks/2085' },
      { label: 'Arrian, The Anabasis of Alexander 6.29, tr. E. J. Chinnock (1884)' },
    ],
    more: [
      { href: '/king/cyrus-ii', label: 'صفحهٔ کامل کوروش بزرگ، با همهٔ منابع' },
      { href: '/cylinder', label: 'استوانهٔ کوروش' },
    ],
  },
]

/** For the browser tests only (WEEKLY_TEST_PIECES=1 in e2e/accounts.ts): the same piece twice, once in its
 * members' week and once long public, with dates that follow the clock. */
export function testPieces(now: number): WeeklyPiece[] {
  const day = (ago: number) => new Date(now - ago * 86_400_000 + 3.5 * 3_600_000).toISOString().slice(0, 10)
  const base = WEEKLY_PIECES[WEEKLY_PIECES.length - 1]
  return [{ ...base, slug: 'e2e-early', release: day(1) }, { ...base, slug: 'e2e-public', release: day(30) }]
}

/* «رأی اعضا»: the poll now open (or the last one), and what it offers. Each option is a question a sourced page of
 * the site can already answer, so the piece that wins can be written from the site's own material. */
export const WEEKLY_POLL: WeeklyPoll | null = {
  id: 'next-2027-01',
  question: 'پروندهٔ بعدی دربارهٔ چه باشد؟',
  until: '2027-01-10',
  options: [
    { id: 'valerian', label: 'شاپور و والرین', hint: 'امپراتور روم چگونه اسیر شد و منابع دربارهٔ سرانجامش چه می‌گویند؟' },
    { id: 'nader-india', label: 'نادر در هند', hint: 'چرا نادر به دهلی رفت و با خود چه آورد؟' },
    { id: 'amir-kabir', label: 'امیرکبیر', hint: 'سه سال صدارت: چه ساخت و چرا برکنار شد؟' },
    { id: 'persepolis', label: 'سازندگان تخت‌جمشید', hint: 'لوح‌های تخت‌جمشید دربارهٔ کارگران و مزدشان چه می‌گویند؟' },
  ],
}
