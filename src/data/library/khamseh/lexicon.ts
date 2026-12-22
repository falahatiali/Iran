/** Nezami Ganjavi's classical glossary and bayt artistry analysis for the Khamseh reader. */
import { plainFa } from '../../../lib/shahnamehReader'

export interface KhamsehGlossaryItem {
  word: string
  meaning: string
}

const NEZAMI_GLOSSARY: readonly { stems: readonly string[]; word: string; meaning: string }[] = [
  { stems: ['گنج', 'مخزن'], word: 'گنج', meaning: 'در سخن نظامی استعاره از حکمت نهفته، راز هستی و گنجینهٔ معانی ژرف در پنج گنج است.' },
  { stems: ['خرد', 'حکمت', 'حکیم'], word: 'خرد و حکمت', meaning: 'در مخزن‌الاسرار و خردنامه، راهنمای دادگری، خودشناسی و بنای شهر آرمانی است.' },
  { stems: ['ساقی'], word: 'ساقی', meaning: 'در شرف‌نامه، مخاطب آغاز هر بخش که با جامِ سخن و الهام، راوی را به ادامهٔ حماسه برمی‌انگیزد.' },
  { stems: ['مغنی'], word: 'مغنی', meaning: 'نوازنده و خنیاگر؛ در خردنامه هر بخش با خطاب به مغنی آغاز می‌شود تا سازِ حکمت و تأمل بنوازد.' },
  { stems: ['شبدیز'], word: 'شبدیز', meaning: 'اسب سیاه و تیزتکِ مشهور خسرو پرویز و شیرین؛ نماد تندی و شکوه در خسرو و شیرین.' },
  { stems: ['بیستون', 'تیشه'], word: 'بیستون و تیشه', meaning: 'کوه سترگ کرمانشاه که فرهاد به عشق شیرین با تیشه در آن راه می‌گشاید؛ نماد پایداری عاشقانه.' },
  { stems: ['شاپور'], word: 'شاپور', meaning: 'نگارگر و ندیم سخن‌دان خسرو پرویز که با کشیدن چهرهٔ خسرو، عشق او را در دل شیرین می‌افروزد.' },
  { stems: ['خورنق'], word: 'خورنق', meaning: 'کاخ افسانه‌ای نعمان در حیره که به دست سنمار ساخته شد و بهرام گور در آن صورت هفت‌پیکر را دید.' },
  { stems: ['گنبد', 'پیکر'], word: 'هفت گنبد', meaning: 'هفت کاخ به هفت رنگ و هفت اختر در هفت‌پیکر که نماد سیر کمال انسان از سیاهی تا سپیدی است.' },
  { stems: ['بهرام', 'گور'], word: 'بهرام گور', meaning: 'پادشاه ساسانی و قهرمان هفت‌پیکر؛ نماد شجاعت، دادگری و گذار از کامجویی به فرزانگی.' },
  { stems: ['اسکندر', 'سکندر'], word: 'اسکندر', meaning: 'در اسکندرنامهٔ نظامی، سه چهرهٔ پادشاه دادگر، حکیم جست‌وجوگر و پیامبرِ جویندهٔ حقیقت را دارد.' },
  { stems: ['خضر', 'حیوان', 'ظلمات'], word: 'آب حیوان', meaning: 'چشمهٔ جاودانگی در سرزمین ظلمات که اسکندر در پی آن رفت و خضر بدان دست یافت.' },
  { stems: ['آینه', 'آیینه'], word: 'آینه', meaning: 'نماد دلِ صیقل‌خورده، حقیقت‌نمایی و هنر؛ در اسکندرنامه به آینهٔ اسکندری نیز اشاره دارد.' },
  { stems: ['عشق', 'مجنون', 'لیلی'], word: 'عشق', meaning: 'در پنج گنج نظامی، از عشق زمینی و پالایش‌یافتهٔ خسرو و شیرین تا عشق عذری و بی‌چشمداشت لیلی و مجنون.' },
  { stems: ['گوهر', 'در'], word: 'گوهر', meaning: 'اصل و سرشت پاک، و نیز استعاره از سخن سنجیده و بیت‌های پرمغز نظامی.' },
  { stems: ['فلک', 'چرخ', 'سپهر'], word: 'فلک و سپهر', meaning: 'گردش روزگار و هفت آسمان؛ نظامی در توصیف آسمان و اختران زبان تصویری بی‌مانندی دارد.' },
  { stems: ['سخن', 'نظم'], word: 'سخن', meaning: 'برترین آفریده در اندیشهٔ نظامی؛ او در مخزن‌الاسرار سخن را کلید گنج آفرینش می‌داند.' },
  { stems: ['داد', 'عدل', 'ستم'], word: 'داد و ستم', meaning: 'پایهٔ شهریاری در اندیشهٔ نظامی؛ از داستان پیرزن و سلطان سنجر تا دادگری بهرام و اسکندر.' },
  { stems: ['می', 'باده', 'جام'], word: 'می و جام', meaning: 'در زبان نظامی هم نشانهٔ بزم و شادکامی و هم نماد سرمستیِ الهام و رهایی از اندوه است.' },
  { stems: ['دل', 'جان'], word: 'دل', meaning: 'کانون ادراک، مهر و پاکی در شعر نظامی که آینهٔ رازهای آفرینش است.' },
  { stems: ['کعبه', 'خرابات'], word: 'کعبه', meaning: 'قبلهٔ نیاز؛ در لیلی و مجنون، مجنون حلقهٔ درِ کعبه را می‌گیرد و افزونیِ عشق را از خدا می‌خواهد.' },
  { stems: ['ارسطو', 'افلاطون', 'سقراط'], word: 'حکیمان یونان', meaning: 'همنشینان دانای اسکندر در خردنامه که دربارهٔ آفرینش، اخلاق و تدبیر جهان گفت‌وگو می‌کنند.' },
  { stems: ['شکر', 'شیرین'], word: 'شیرین', meaning: 'شهبانوی ارمن و قهرمان خسرو و شیرین؛ نماد هوش، وقار، پاکدامنی و وفاداری در ادب پارسی.' },
  { stems: ['سحر', 'صبح', 'بامداد'], word: 'صبح و بامداد', meaning: 'نظامی به توصیف‌های پرنگار از سپیده‌دم و طلوع آفتاب در آغاز داستان‌ها شهره است.' },
]

export function extractKhamsehBaytGlossary(a: string, b: string): KhamsehGlossaryItem[] {
  const norm = plainFa(`${a} ${b}`)
  const words = new Set(norm.split(/\s+/).filter(Boolean))
  const found: KhamsehGlossaryItem[] = []
  for (const item of NEZAMI_GLOSSARY) {
    const hit = item.stems.some((st) => {
      const nst = plainFa(st)
      if (words.has(nst)) return true
      for (const w of words) {
        if (w.length >= nst.length && (w.startsWith(nst) || (nst.length >= 4 && w.includes(nst)))) return true
      }
      return false
    })
    if (hit) found.push({ word: item.word, meaning: item.meaning })
    if (found.length >= 5) break
  }
  return found
}

const CONTRAST_PAIRS: readonly [string, string][] = [
  ['شب', 'روز'], ['نور', 'ظلمت'], ['داد', 'ستم'], ['وصل', 'هجر'],
  ['شادی', 'غم'], ['آتش', 'آب'], ['زمین', 'آسمان'], ['شاه', 'گدا'],
  ['جان', 'تن'], ['خرد', 'دیوانگی'], ['تلخ', 'شیرین'], ['سیاه', 'سپید'],
]

export function analyzeKhamsehBaytArtistry(a: string, b: string, metre: string): string[] {
  const notes: string[] = []
  if (metre) notes.push(`وزن عروضی: ${metre}`)

  const normA = plainFa(a)
  const normB = plainFa(b)
  const both = `${normA} ${normB}`

  for (const [x, y] of CONTRAST_PAIRS) {
    if (both.includes(plainFa(x)) && both.includes(plainFa(y))) {
      notes.push(`تضاد و تقابل معنایی میان «${x}» و «${y}» برای برجسته‌کردن تصویر بیت.`)
      break
    }
  }

  if (/چو |چون |همچو |مانند |مگر /.test(`${a} ${b}`)) {
    notes.push('بهره‌گیری از تشبیه و تصویرسازیِ نقاشانه که از شگردهای برجستهٔ سبک نظامی است.')
  }

  const wA = new Set(normA.split(/\s+/).filter((w) => w.length >= 3))
  const shared = normB.split(/\s+/).filter((w) => w.length >= 3 && wA.has(w))
  if (shared.length > 0) {
    notes.push(`تکرار موسیقایی واژهٔ «${shared[0]}» در دو مصراع برای پیوند آوایی و تأکید.`)
  }

  return notes
}
