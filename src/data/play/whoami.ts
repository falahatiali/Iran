/* «کدام فرمانروا؟»: آزمونی سرگرم‌کننده، نه تاریخ. هر پاسخ چند امتیاز به چند ویژگی می‌دهد و فرمانروایی که
 * بیشترین امتیاز را بگیرد نمایش داده می‌شود. توصیف هر فرمانروا از واقعیت‌هایی است که در صفحهٔ او هم آمده. */
export type Trait = 'conquer' | 'build' | 'law' | 'learn' | 'modern' | 'people'
export const TRAIT_LABEL: Record<Trait, string> = { conquer: 'گسترش', build: 'ساختن', law: 'نظم و قانون', learn: 'دانش و هنر', modern: 'نوسازی', people: 'نگاه به مردم' }

export interface WhoQuestion { q: string; options: { text: string; w: Partial<Record<Trait, number>> }[] }
export interface WhoProfile { id: string; name: string; href: string; line: string; traits: Partial<Record<Trait, number>> }

export const WHO_QUESTIONS: readonly WhoQuestion[] = [
  { q: 'اگر شاه بودی، نخستین کارت چه بود؟', options: [
    { text: 'مرزها را گسترش می‌دادم', w: { conquer: 2 } },
    { text: 'شهر و راه و بنا می‌ساختم', w: { build: 2 } },
    { text: 'قانون و مالیات را روشن می‌کردم', w: { law: 2 } },
    { text: 'دانشمندان را دور خود جمع می‌کردم', w: { learn: 2 } },
  ] },
  { q: 'کدام یک را بیشتر دوست داری؟', options: [
    { text: 'شمشیر و پیروزی', w: { conquer: 2 } },
    { text: 'قلم و کتاب', w: { learn: 2 } },
    { text: 'ماله و آجر', w: { build: 2 } },
    { text: 'ترازو و دفتر حساب', w: { law: 2 } },
  ] },
  { q: 'در برابر مردم شکست‌خورده چه می‌کردی؟', options: [
    { text: 'آیین‌هایشان را آزاد می‌گذاشتم', w: { people: 2 } },
    { text: 'از آنان مالیات روشن می‌گرفتم', w: { law: 1, conquer: 1 } },
    { text: 'کارشان را سامان می‌دادم و شهرشان را آباد می‌کردم', w: { build: 1, people: 1 } },
    { text: 'سرزمین‌شان را به سرزمین خودم می‌پیوستم', w: { conquer: 2 } },
  ] },
  { q: 'بزرگ‌ترین دغدغه‌ات چیست؟', options: [
    { text: 'ایران در جهان نو بماند', w: { modern: 2 } },
    { text: 'مردم آرام و آسوده باشند', w: { people: 2 } },
    { text: 'نامم در دانش و هنر بماند', w: { learn: 2 } },
    { text: 'کشورم بزرگ‌تر و نیرومندتر شود', w: { conquer: 1, build: 1 } },
  ] },
  { q: 'یک روز کامل بی‌کار بودی. چه می‌کردی؟', options: [
    { text: 'از ساختمان‌های در دست ساخت سر می‌زدم', w: { build: 2 } },
    { text: 'با دانشمندان گفت‌وگو می‌کردم', w: { learn: 2 } },
    { text: 'به دادخواهی مردم گوش می‌دادم', w: { people: 1, law: 1 } },
    { text: 'ارتش را رژه می‌دادم', w: { conquer: 1, modern: 1 } },
  ] },
  { q: 'به کدام سخن نزدیک‌تری؟', options: [
    { text: 'پایدار بودن از بزرگ بودن مهم‌تر است', w: { law: 1, people: 1 } },
    { text: 'باید با زمان همراه شد', w: { modern: 2 } },
    { text: 'کار بزرگ با دست بزرگ ساخته می‌شود', w: { build: 1, conquer: 1 } },
    { text: 'دانش از زر گرانبهاتر است', w: { learn: 2 } },
  ] },
]

export const WHO_PROFILES: readonly WhoProfile[] = [
  { id: 'cyrus-ii', name: 'کوروش بزرگ', href: '/king/cyrus-ii', line: 'بنیان‌گذار هخامنشیان؛ ماد، لیدیه و بابل را گرفت و، بنا بر استوانه‌اش، مردم و ایزدان را به شهرهایشان بازگرداند.', traits: { conquer: 3, people: 2 } },
  { id: 'darius-i', name: 'داریوش بزرگ', href: '/king/darius-i', line: 'شاهنشاهی را به ساتراپی‌ها بخش و سامان داد؛ تخت‌جمشید و کاخ شوش را ساخت و بیستون را نوشت.', traits: { law: 3, build: 3 } },
  { id: 'khosrow-i', name: 'خسرو انوشیروان', href: '/king/khosrow-i', line: 'مالیات را بر پایهٔ سنجش زمین ثابت کرد، سپاه را بازسازی کرد و دانشمندان را در گندی‌شاپور گرد آورد.', traits: { law: 3, learn: 2, build: 1 } },
  { id: 'adud-al-dawla', name: 'عضدالدوله', href: '/king/adud-al-dawla', line: 'فرمانروای بویهی؛ در شیراز و بغداد بیمارستان و بند ساخت و دانشمندان را پشتیبانی کرد.', traits: { build: 3, learn: 2 } },
  { id: 'malik-shah-i', name: 'ملکشاه', href: '/king/malik-shah-i', line: 'سلجوقی؛ با وزیرش نظام‌الملک مدرسه‌ها ساخت و خیام را برای اصلاح گاهشماری گرد آورد.', traits: { learn: 3, law: 2 } },
  { id: 'abbas-i', name: 'شاه عباس', href: '/king/abbas-i', line: 'اصفهان را پایتخت و میدان نقش جهان را ساخت و سپاه ثابت و تازه‌ای پرورد.', traits: { build: 3, conquer: 1, modern: 1 } },
  { id: 'karim-khan', name: 'کریم‌خان زند', href: '/king/karim-khan', line: 'خود را «وکیل‌الرعایا» می‌خواند؛ در شیراز بازار و ارگ ساخت و سال‌ها آرامش نسبی آورد.', traits: { people: 3, build: 2 } },
  { id: 'reza-shah', name: 'رضاشاه', href: '/king/reza-shah', line: 'راه‌آهن، دانشگاه تهران، ارتش و قانون‌های نو را در دورهٔ او بنا نهادند.', traits: { modern: 3, law: 1, build: 1 } },
]

export function whoResult(answers: readonly number[]): { profile: WhoProfile; score: number }[] {
  const total: Partial<Record<Trait, number>> = {}
  answers.forEach((a, qi) => {
    const w = WHO_QUESTIONS[qi]?.options[a]?.w ?? {}
    for (const [k, v] of Object.entries(w)) total[k as Trait] = (total[k as Trait] ?? 0) + (v ?? 0)
  })
  return WHO_PROFILES.map((p) => ({ profile: p, score: Object.entries(p.traits).reduce((s, [k, v]) => s + (v ?? 0) * (total[k as Trait] ?? 0), 0) })).sort((a, b) => b.score - a.score)
}
