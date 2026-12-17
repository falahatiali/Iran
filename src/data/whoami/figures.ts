/* «تو کدام چهرهٔ تاریخی؟»: the figures of the test and why each one stands where it does. A game, not history: which
 * figure a reader lands on is the site's own playful reading. But every reason shown to the reader is a sentence
 * taken word for word from that figure's own page on this site (figures.test.ts checks each one against the page's
 * data), and the references are that page's references. Nothing about a figure is written here for the first time. */
import { POETS } from '../doors/poets'
import { THINKERS } from '../doors/thinkers'
import { WHO_PROFILES } from '../play/whoami'

export type Trait = 'power' | 'build' | 'order' | 'science' | 'word' | 'spirit' | 'people' | 'change' | 'endure' | 'wander'
export const TRAITS: readonly Trait[] = ['power', 'build', 'order', 'science', 'word', 'spirit', 'people', 'change', 'endure', 'wander']
export const TRAIT_LABEL: Record<Trait, string> = {
  power: 'پیش‌افتادن و رهبری', build: 'ساختن', order: 'نظم و سامان', science: 'دانش و اندازه‌گیری', word: 'سخن و شعر',
  spirit: 'دل و معنا', people: 'نگاه به مردم', change: 'راه تازه', endure: 'پشتکار', wander: 'سفر و دیدن جهان',
}

export type Kind = 'king' | 'thinker' | 'poet'
export const KIND_LABEL: Record<Kind, string> = { king: 'فرمانروا', thinker: 'اندیشمند', poet: 'سخنور' }

interface Seed {
  id: string
  kind: Kind
  /** how strongly the figure stands for a trait (1 to 3), and the sentence of its page that says so */
  why: Partial<Record<Trait, [weight: number, quote: string]>>
}

const SEEDS: readonly Seed[] = [
  { id: 'cyrus-ii', kind: 'king', why: { power: [3, 'ماد، لیدیه و بابل را گرفت'], people: [2, 'مردم و ایزدان را به شهرهایشان بازگرداند'] } },
  { id: 'darius-i', kind: 'king', why: { order: [3, 'شاهنشاهی را به ساتراپی‌ها بخش و سامان داد'], build: [3, 'تخت‌جمشید و کاخ شوش را ساخت'] } },
  { id: 'khosrow-i', kind: 'king', why: { order: [3, 'مالیات را بر پایهٔ سنجش زمین ثابت کرد'], science: [2, 'دانشمندان را در گندی‌شاپور گرد آورد'], power: [1, 'سپاه را بازسازی کرد'] } },
  { id: 'adud-al-dawla', kind: 'king', why: { build: [3, 'در شیراز و بغداد بیمارستان و بند ساخت'], science: [1, 'دانشمندان را پشتیبانی کرد'], people: [1, 'در شیراز و بغداد بیمارستان و بند ساخت'] } },
  { id: 'malik-shah-i', kind: 'king', why: { science: [2, 'خیام را برای اصلاح گاهشماری گرد آورد'], build: [2, 'با وزیرش نظام‌الملک مدرسه‌ها ساخت'], power: [1, 'سلجوقی'] } },
  { id: 'abbas-i', kind: 'king', why: { build: [3, 'اصفهان را پایتخت و میدان نقش جهان را ساخت'], power: [2, 'سپاه ثابت و تازه‌ای پرورد'], change: [1, 'سپاه ثابت و تازه‌ای پرورد'] } },
  { id: 'karim-khan', kind: 'king', why: { people: [3, 'خود را «وکیل‌الرعایا» می‌خواند'], build: [2, 'در شیراز بازار و ارگ ساخت'] } },
  { id: 'reza-shah', kind: 'king', why: { change: [3, 'راه‌آهن، دانشگاه تهران، ارتش و قانون‌های نو را در دورهٔ او بنا نهادند'], power: [1, 'راه‌آهن، دانشگاه تهران، ارتش و قانون‌های نو را در دورهٔ او بنا نهادند'], order: [1, 'راه‌آهن، دانشگاه تهران، ارتش و قانون‌های نو را در دورهٔ او بنا نهادند'] } },

  { id: 'khwarizmi', kind: 'thinker', why: { science: [3, 'واژهٔ «جبر» از نام همین کتاب است و واژهٔ «الگوریتم» از نام لاتینی‌شدهٔ او'], order: [2, 'روش حل معادله‌های درجهٔ یک و دو را با شیوه‌ای گام‌به‌گام نوشت'] } },
  { id: 'razi', kind: 'thinker', why: { science: [3, 'نشانه‌های این دو بیماری را از هم جدا می‌کند'], people: [2, 'در بغداد و ری پزشکی کرد'] } },
  { id: 'biruni', kind: 'thinker', why: { wander: [3, '«تحقیق ماللهند» دربارهٔ دین‌ها، دانش‌ها و آیین‌های هند، از روی دیدار و خواندن متن‌هاست'], science: [3, 'برای اندازه‌گیری شعاع زمین روشی به کار برد که از بلندای کوهی بهره می‌برد'] } },
  { id: 'ibn-sina', kind: 'thinker', why: { science: [3, '«القانون فی الطب» او دانش پزشکی را در پنج کتاب گرد آورد'], order: [1, 'در دربارهای گوناگون پزشک و وزیر بود'], people: [1, 'در دربارهای گوناگون پزشک و وزیر بود'], wander: [1, 'نزدیک بخارا زاده شد، در دربارهای گوناگون پزشک و وزیر بود و در همدان درگذشت'] } },
  { id: 'khayyam', kind: 'thinker', why: { science: [3, 'معادله‌های درجهٔ سه را با کمک مقطع‌های مخروطی حل کرد'], word: [2, 'رباعی‌هایش جهان‌گیر شد'], spirit: [1, 'رباعی‌هایش جهان‌گیر شد'] } },
  { id: 'tusi', kind: 'thinker', why: { science: [3, 'شیوه‌ای هندسی را که امروز «جفت طوسی» می‌نامند به کار برد'], build: [2, 'رصدخانهٔ مراغه را حدود ۱۲۵۹ میلادی بنیاد گذاشت'], order: [1, 'اخلاق، تدبیر خانه و سیاست شهر را به پارسی نوشت'] } },
  { id: 'dehkhoda', kind: 'thinker', why: { endure: [3, 'به‌تنهایی سال‌ها به فراهم کردن واژه‌ها پرداخت'], word: [2, '«امثال و حکم» او مثل‌های پارسی را گرد می‌آورد'], change: [1, 'در دورهٔ مشروطه روزنامهٔ «صوراسرافیل» را با میرزا جهانگیرخان نوشت'] } },
  { id: 'mirzakhani', kind: 'thinker', why: { science: [3, 'مدال فیلدز را برای کار بر هندسه و دینامیک رویه‌های خمیده و فضای پیمانه‌های آن‌ها گرفت'], change: [2, 'او نخستین زن و نخستین ایرانی برندهٔ این مدال است'], endure: [1, 'در دانشگاه شریف خواند و دکترایش را در هاروارد گرفت'] } },

  { id: 'ferdowsi', kind: 'poet', why: { endure: [3, 'در سی‌وچند سال شاهنامه را سرود'], word: [3, 'داستان‌های شاهان ایران را از آغاز تا پایان ساسانیان به نظم کشید'] } },
  { id: 'attar', kind: 'poet', why: { spirit: [3, 'مرغانی به راه می‌افتند تا سیمرغ را بیابند و هفت وادی را می‌گذرانند'], people: [1, 'در نیشابور داروفروشی داشت'], word: [1, 'کتاب «تذکرة‌الاولیا» را به نثر دربارهٔ عارفان نوشت'] } },
  { id: 'rumi', kind: 'poet', why: { spirit: [3, 'دیدار او با شمس تبریزی در زندگی و شعرش اثری ژرف نهاد'], word: [2, '«مثنوی معنوی» را در قونیه سرود'], wander: [1, 'در کودکی با خانواده از بلخ کوچید'] } },
  { id: 'saadi', kind: 'poet', why: { wander: [3, 'سال‌ها در سفر بود و سپس به شیراز بازگشت'], word: [2, 'سخنش به ضرب‌المثل بدل شده است'], people: [2, 'بنی‌آدم اعضای یکدیگرند / که در آفرینش ز یک گوهرند'] } },
  { id: 'hafez', kind: 'poet', why: { word: [3, 'غزل‌سرای بزرگ شیراز'], spirit: [2, 'دیوانش هنوز در خانه‌ها فال و خوانده می‌شود'] } },
  { id: 'nima', kind: 'poet', why: { change: [3, 'شیوهٔ تازه‌ای در وزن و قالب شعر پارسی آغاز کرد'], word: [2, 'بنیادگذار شعر نو پارسی'] } },
  { id: 'parvin', kind: 'poet', why: { people: [2, 'با پیام اخلاقی و اجتماعی'], word: [2, 'بیشتر شعرهای او مناظره و گفت‌وگو میان دو چیز یا دو کس است'], order: [1, 'با پیام اخلاقی و اجتماعی'] } },
  { id: 'forugh', kind: 'poet', why: { change: [3, 'زبان زنانهٔ تازه‌ای در شعر پارسی ساخت'], word: [2, '«تولدی دیگر» او را در شمار شاعران بزرگ زمانه نشاند'], people: [1, 'فیلم کوتاه «خانه سیاه است» (۱۳۴۲) را دربارهٔ جذامیان ساخت'] } },
]

export interface Figure {
  id: string
  kind: Kind
  name: string
  /** the one line of the figure's page */
  line: string
  /** the figure's own page */
  href: string
  /** label and value pairs of the page (time, place, great work); empty for rulers */
  facts: readonly (readonly [string, string])[]
  /** the page's references; for rulers they are on the ruler's page */
  refs: readonly string[]
  /** everything the page says, for checking the quotes */
  corpus: string
  why: Partial<Record<Trait, [weight: number, quote: string]>>
}

const DOOR = { thinker: { path: '/thinkers', data: THINKERS }, poet: { path: '/poets', data: POETS } } as const

export const FIGURES: readonly Figure[] = SEEDS.map((s): Figure => {
  if (s.kind === 'king') {
    const p = WHO_PROFILES.find((k) => k.id === s.id)
    if (!p) throw new Error(`whoami: no ruler ${s.id}`)
    return { id: s.id, kind: s.kind, name: p.name, line: p.line, href: p.href, facts: [], refs: [], corpus: p.line, why: s.why }
  }
  const door = DOOR[s.kind]
  const e = door.data.entries.find((x) => x.slug === s.id)
  if (!e) throw new Error(`whoami: no ${s.kind} ${s.id}`)
  return { id: s.id, kind: s.kind, name: e.name, line: e.line, href: `${door.path}/${e.slug}`, facts: e.facts, refs: e.refs, corpus: [e.line, ...e.text].join('\n'), why: s.why }
})

export const figureById = (id: string): Figure | undefined => FIGURES.find((f) => f.id === id)
