/* Light part of the doors (no entries): what the search dialog, the explore page and the menus need. */
import type { DoorMeta } from './types'

export const DOOR_METAS: readonly DoorMeta[] = [
  { key: 'myths', path: '/myths', label: 'افسانه و واقعیت', sub: 'باورهای رایج دربارهٔ تاریخ ایران و آنچه منبع‌ها می‌گویند', explore: 'library',
    keywords: 'افسانه واقعیت باور رایج خرافه درست غلط جاویدانان آتش تخت جمشید منشور حقوق بشر کوروش myths facts misconceptions' },
  { key: 'thinkers', path: '/thinkers', label: 'اندیشمندان', sub: 'خوارزمی، رازی، بیرونی، ابن‌سینا، خیام، میرزاخانی و دیگران', explore: 'library',
    keywords: 'اندیشمندان دانشمندان فیلسوفان خوارزمی رازی بیرونی ابن سینا خیام طوسی کاشانی ملاصدرا دهخدا میرزاخانی scientists philosophers Avicenna Khayyam' },
  { key: 'poets', path: '/poets', label: 'سخنوران', sub: 'رودکی تا فروغ: شاعران بزرگ پارسی با زمان، اثر و بیت', explore: 'library',
    keywords: 'سخنوران شاعران رودکی فردوسی نظامی عطار مولوی سعدی حافظ جامی نیما پروین فروغ poets Rumi Hafez Saadi Ferdowsi' },
  { key: 'capitals', path: '/capitals', label: 'پایتخت‌ها', sub: 'از شوش و پاسارگاد تا اصفهان و تهران: مرکز فرمانروایی در هر دوره', explore: 'places',
    keywords: 'پایتخت پایتخت ها شوش هگمتانه پاسارگاد تخت جمشید تیسفون مرو نیشابور بخارا غزنه اصفهان تبریز سلطانیه قزوین شیراز تهران capitals' },
  { key: 'travelers', path: '/travelers', label: 'سفرنامه‌ها', sub: 'ناصرخسرو، مارکوپولو، شاردن و دیگران: ایران در چشم مسافران', explore: 'library',
    keywords: 'سفرنامه سفرنامه ها مسافران ناصرخسرو مارکوپولو ابن بطوطه کلاویخو دلاواله اولئاریوس شاردن کمپفر نیبور براون travelers travelogues' },
  { key: 'historians', path: '/historians', label: 'تاریخ‌نگاران', sub: 'هرودوت، طبری، بیهقی، جوینی و دیگران: منبع‌های اصلی ما', explore: 'library',
    keywords: 'تاریخ نگاران مورخان هرودوت کتسیاس طبری بیهقی جوینی رشیدالدین مستوفی خواندمیر اسکندربیگ نرشخی historians sources' },
  { key: 'treaties', path: '/treaties', label: 'پیمان‌ها', sub: 'نصیبین، زُهاب، گلستان، ترکمانچای، پاریس، الجزایر و دیگران', explore: 'places',
    keywords: 'پیمان ها قرارداد گلستان ترکمانچای پاریس زهاب قصر شیرین آماسیه الجزایر ۱۹۰۷ ۱۹۱۹ treaties Golestan Turkmenchay Algiers' },
  { key: 'neighbors', path: '/neighbors', label: 'همسایگان', sub: 'یونان، روم، عرب، ترک، مغول، عثمانی، روس، بریتانیا، هند و چین', explore: 'places',
    keywords: 'همسایگان یونان روم بیزانس عرب ترک مغول عثمانی روسیه بریتانیا هند چین neighbors Greeks Romans Arabs Mongols Ottomans Russia Britain' },
  { key: 'ownership', path: '/ownership', label: 'مالکیت در تاریخ ایران', sub: 'زمین، وقف، تیول، امتیازها، قانون اساسی و اصلاحات ارضی', explore: 'library',
    keywords: 'مالکیت زمین ملک وقف تیول اقطاع امتیاز اصلاحات ارضی قانون مدنی قانون اساسی دارایی property land ownership waqf concessions land reform' },
  { key: 'law', path: '/law', label: 'قانون و دادگری', sub: 'داوران هخامنشی، مظالم، مشروطه و عدلیهٔ نوین', explore: 'library',
    keywords: 'قانون دادگری عدالت داوری مظالم مشروطه متمم قانون اساسی عدلیه داور کاپیتولاسیون law justice constitution' },
  { key: 'languages', path: '/languages', label: 'زبان‌ها و خط‌ها', sub: 'ایلامی، پارسی باستان، اوستایی، پهلوی، سغدی، پارسی نو و دیگران', explore: 'library',
    keywords: 'زبان زبان ها خط پارسی باستان ایلامی اوستایی پهلوی پارتی سغدی باختری دری پارسی یهودی languages scripts Old Persian Avestan Pahlavi Sogdian' },
]
