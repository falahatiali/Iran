/* The twelve questions of «تو کدام چهرهٔ تاریخی؟». Each answer adds to one or two traits. The order of the questions
 * and of their answers is fixed for ever: a shared result is the twelve answers packed into four letters
 * (lib/whoami/model.ts), so moving one would change what old links say. To change the test, add a new version. */
import type { Trait } from './figures'

export interface Question { q: string; options: readonly { text: string; w: Partial<Record<Trait, number>> }[] }

export const QUESTIONS: readonly Question[] = [
  { q: 'یک روز کاملاً آزاد داری. کجا می‌روی؟', options: [
    { text: 'کتابخانه یا رصدخانه', w: { science: 2 } },
    { text: 'سر ساختمانی که خودم راهش انداخته‌ام', w: { build: 2 } },
    { text: 'جاده، بی‌آنکه مقصدی داشته باشم', w: { wander: 2 } },
    { text: 'گوشه‌ای خلوت با دفتر و قلم', w: { word: 1, spirit: 1 } },
  ] },
  { q: 'در یک گروه، تو معمولاً کدامی؟', options: [
    { text: 'کسی که تصمیم می‌گیرد و جلو می‌افتد', w: { power: 2 } },
    { text: 'کسی که کارها را بخش می‌کند و برنامه می‌چیند', w: { order: 2 } },
    { text: 'کسی که حال همه را می‌پرسد', w: { people: 2 } },
    { text: 'کسی که می‌گوید «چرا از راه دیگری نرویم؟»', w: { change: 2 } },
  ] },
  { q: 'کدام هدیه بیشتر خوشحالت می‌کند؟', options: [
    { text: 'کتابی کمیاب', w: { science: 1, word: 1 } },
    { text: 'بلیت سفری دور', w: { wander: 2 } },
    { text: 'ابزاری خوب برای ساختن', w: { build: 2 } },
    { text: 'نامه‌ای که از دل نوشته شده', w: { spirit: 2 } },
  ] },
  { q: 'کاری بزرگ داری که سال‌ها طول می‌کشد. چه می‌کنی؟', options: [
    { text: 'هر روز کمی، تا تمام شود', w: { endure: 2 } },
    { text: 'گروهی جمع می‌کنم و کار را بخش می‌کنم', w: { order: 1, power: 1 } },
    { text: 'راهی کوتاه‌تر و تازه پیدا می‌کنم', w: { change: 2 } },
    { text: 'اول می‌پرسم به چه کسی سود می‌رساند', w: { people: 2 } },
  ] },
  { q: 'دوست داری پس از تو چه بماند؟', options: [
    { text: 'بنایی که مردم در آن رفت‌وآمد کنند', w: { build: 2 } },
    { text: 'سخنی که بر زبان‌ها بماند', w: { word: 2 } },
    { text: 'قانونی که کارها را آسان کند', w: { order: 2 } },
    { text: 'کشفی که دانش را جلو ببرد', w: { science: 2 } },
  ] },
  { q: 'با کسی که از او برده‌ای چه می‌کنی؟', options: [
    { text: 'می‌گذارم به خانه و آیین خودش برگردد', w: { people: 2 } },
    { text: 'او را در کار خودم شریک می‌کنم', w: { power: 1, order: 1 } },
    { text: 'می‌پرسم چه می‌داند که من نمی‌دانم', w: { science: 1, wander: 1 } },
    { text: 'می‌بخشم و می‌گذرم', w: { spirit: 2 } },
  ] },
  { q: 'کدام جمله به تو نزدیک‌تر است؟', options: [
    { text: 'آنچه را نمی‌شود شمرد، باید فهمید', w: { spirit: 2 } },
    { text: 'آنچه را می‌شود اندازه گرفت، باید اندازه گرفت', w: { science: 2 } },
    { text: 'رسم کهنه را می‌شود عوض کرد', w: { change: 2 } },
    { text: 'کار نیمه‌کاره را باید تمام کرد', w: { endure: 2 } },
  ] },
  { q: 'شبی که خوابت نمی‌برد، به چه فکر می‌کنی؟', options: [
    { text: 'به برنامهٔ فردا و کارهایی که باید سامان بگیرد', w: { order: 2 } },
    { text: 'به جاهایی که هنوز ندیده‌ام', w: { wander: 2 } },
    { text: 'به مصرعی که در سرم می‌چرخد', w: { word: 2 } },
    { text: 'به اینکه ستاره‌ها چطور می‌گردند', w: { science: 1, spirit: 1 } },
  ] },
  { q: 'اگر کار یک شهر به دست تو بود، اول چه می‌کردی؟', options: [
    { text: 'شهر را امن و نیرومند می‌کردم', w: { power: 2 } },
    { text: 'راه و بیمارستان و مدرسه می‌ساختم', w: { build: 2 } },
    { text: 'به دادخواهی مردم گوش می‌دادم', w: { people: 2 } },
    { text: 'دانشمندان را دور هم جمع می‌کردم', w: { science: 2 } },
  ] },
  { q: 'چه چیزی زودتر خسته‌ات می‌کند؟', options: [
    { text: 'بی‌نظمی', w: { order: 2 } },
    { text: 'تکرار', w: { change: 2 } },
    { text: 'یک‌جا ماندن', w: { wander: 2 } },
    { text: 'حرف بی‌معنا', w: { spirit: 1, word: 1 } },
  ] },
  { q: 'کدام کار را با حوصلهٔ بیشتری انجام می‌دهی؟', options: [
    { text: 'جمع کردن و مرتب کردن، حتی اگر سال‌ها بکشد', w: { endure: 2 } },
    { text: 'تراشیدن یک جمله تا درست بنشیند', w: { word: 2 } },
    { text: 'سر زدن به کسی که کمک می‌خواهد', w: { people: 2 } },
    { text: 'آجر روی آجر گذاشتن', w: { build: 1, endure: 1 } },
  ] },
  { q: 'در برابر سختی چه می‌کنی؟', options: [
    { text: 'می‌ایستم و ادامه می‌دهم', w: { endure: 2 } },
    { text: 'راهم را عوض می‌کنم', w: { change: 1, wander: 1 } },
    { text: 'دیگران را هم همراه می‌کنم', w: { power: 2 } },
    { text: 'به درون خودم برمی‌گردم', w: { spirit: 2 } },
  ] },
]
