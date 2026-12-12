/* «هفت روز با ایران»: هر روز سه پیوند به صفحه‌های همین سایت و یک پرسش برای اندیشیدن. */
export interface CourseDay { day: number; title: string; intro: string; links: { href: string; label: string }[]; ask: string }

export const COURSE: readonly CourseDay[] = [
  { day: 1, title: 'پیش از شاهنشاهی: ایلام و ماد', intro: 'ایران پیش از هخامنشیان هم شهر و دولت داشت: ایلامی‌ها در شوش و ماد‌ها در هگمتانه.',
    links: [{ href: '/dynasty/elam', label: 'ایلام' }, { href: '/dynasty/medes', label: 'ماد‌ها' }, { href: '/capitals/ecbatana', label: 'هگمتانه' }],
    ask: 'چرا شهرها نزدیک کوه‌های زاگرس و کنار راه‌ها ساخته می‌شدند؟' },
  { day: 2, title: 'کوروش و داریوش', intro: 'دو شاه بزرگ هخامنشی؛ یکی بنیان‌گذار و دیگری سازمان‌دهنده.',
    links: [{ href: '/king/cyrus-ii', label: 'کوروش بزرگ' }, { href: '/king/darius-i', label: 'داریوش بزرگ' }, { href: '/myths/cyrus-cylinder-rights', label: 'استوانهٔ کوروش: افسانه و واقعیت' }],
    ask: 'از متن استوانه چه می‌توان گفت و چه نمی‌توان؟' },
  { day: 3, title: 'ساسانیان و آیین‌ها', intro: 'چهار سده دولتی با آیین رسمی زردشتی و گفت‌وگوی دین‌ها.',
    links: [{ href: '/dynasty/sasanians', label: 'ساسانیان' }, { href: '/faiths/zoroastrianism', label: 'آیین زردشتی' }, { href: '/inscriptions/shapur-kaba', label: 'کعبهٔ زردشت' }],
    ask: 'چرا شاه ساسانی خود را «شاهنشاه ایران» می‌نامید؟' },
  { day: 4, title: 'پس از اسلام: پارسی دوباره می‌شود', intro: 'در سدهٔ نهم و دهم، پارسی با خط عربی زبان نوشتن و شعر شد.',
    links: [{ href: '/dynasty/samanids', label: 'سامانیان' }, { href: '/poets/ferdowsi', label: 'فردوسی' }, { href: '/languages/early-new-persian', label: 'پارسی نو' }],
    ask: 'یک زبان چگونه از گفتار به نوشتار می‌رسد؟' },
  { day: 5, title: 'سلجوقیان و مغول', intro: 'یک سلسلهٔ دانش‌پرور و پس از آن یک ویرانی بزرگ و دولتی تازه.',
    links: [{ href: '/dynasty/seljuks', label: 'سلجوقیان' }, { href: '/thinkers/khayyam', label: 'خیام' }, { href: '/dynasty/ilkhanids', label: 'ایلخانان' }],
    ask: 'یک دولت چگونه از ویرانی دوباره برمی‌خیزد؟' },
  { day: 6, title: 'صفویان و قاجاریان', intro: 'ایران دوباره یکپارچه شد و، در سدهٔ نوزدهم، با روس و بریتانیا رویارو.',
    links: [{ href: '/dynasty/safavids', label: 'صفویان' }, { href: '/capitals/isfahan', label: 'اصفهان' }, { href: '/treaties/golestan-1813', label: 'پیمان گلستان' }],
    ask: 'چه چیزی ایران را در سدهٔ نوزدهم ناتوان کرد؟' },
  { day: 7, title: 'مشروطه تا امروز', intro: 'نخستین قانون اساسی، دولت نو و پرسش‌های دربارهٔ آزادی و دارایی.',
    links: [{ href: '/event/mashruteh', label: 'انقلاب مشروطه' }, { href: '/law/supplement-1907', label: 'متمم قانون اساسی' }, { href: '/ownership/land-reform-1962', label: 'اصلاحات ارضی' }],
    ask: 'حق دارایی و آزادی در قانون نوشته شد؛ در عمل چه شد؟' },
]
