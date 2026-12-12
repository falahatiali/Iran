/* «قطب‌نما»: چهار پرسش کوتاه و راهی شخصی میان صفحه‌هایی که سایت از پیش دارد. فقط مسیرها و برچسب‌ها اینجاست؛
 * هیچ ادعای تاریخی تازه‌ای نیست. هر مسیر باید صفحه‌ای واقعی باشد (آزمون این را می‌سنجد). */

export type Tag = 'myth' | 'power' | 'war' | 'poetry' | 'law' | 'festivals' | 'place' | 'play' | 'read' | 'me' | 'ancient' | 'medieval' | 'modern'
export const ERA_TAGS: readonly Tag[] = ['ancient', 'medieval', 'modern']

export interface CompassOption { label: string; tags: readonly Tag[] }
export interface CompassQuestion { id: string; title: string; options: readonly CompassOption[] }
export interface CompassDoor { href: string; label: string; why: string; tags: readonly Tag[] }

export const QUESTIONS: readonly CompassQuestion[] = [
  { id: 'pull', title: 'چه چیزی تو را بیشتر می‌کشد؟', options: [
    { label: 'افسانه و داستان', tags: ['myth', 'poetry'] },
    { label: 'شاهان، کشورداری و جنگ', tags: ['power', 'war'] },
    { label: 'شعر و ادب', tags: ['poetry'] },
    { label: 'قانون، آزادی و دارایی مردم', tags: ['law'] },
    { label: 'جشن‌ها و آیین‌ها', tags: ['festivals'] },
  ] },
  { id: 'era', title: 'کدام روزگار؟', options: [
    { label: 'ایران باستان', tags: ['ancient'] },
    { label: 'سده‌های میانه', tags: ['medieval'] },
    { label: 'نزدیک به امروز', tags: ['modern'] },
    { label: 'هر روزگاری', tags: [] },
  ] },
  { id: 'how', title: 'چطور بخوانی؟', options: [
    { label: 'با بازی و پرسش', tags: ['play'] },
    { label: 'با نقشه و جاها', tags: ['place'] },
    { label: 'آرام و با متن', tags: ['read'] },
  ] },
  { id: 'me', title: 'از خودت شروع کنیم؟', options: [
    { label: 'بله، از تولد و نام و شهر من', tags: ['me'] },
    { label: 'نه، از خود تاریخ', tags: [] },
  ] },
]

export const DOORS: readonly CompassDoor[] = [
  { href: '/king/cyrus-ii', label: 'کوروش بزرگ', why: 'داستان بنیان‌گذار هخامنشیان، با منبع و با «نگاه ما».', tags: ['power', 'law', 'ancient', 'read'] },
  { href: '/cylinder', label: 'استوانهٔ کوروش', why: 'خودِ سند: چه نوشته شده و چه نه.', tags: ['law', 'ancient', 'read'] },
  { href: '/king/darius-i', label: 'داریوش بزرگ', why: 'سنگ‌نبشتهٔ بیستون و کشورداری هخامنشی.', tags: ['power', 'ancient', 'read'] },
  { href: '/archives', label: 'بایگانی تخت‌جمشید', why: 'لوح‌هایی از جیره و دستمزد؛ تاریخ از دفتر حساب.', tags: ['law', 'ancient', 'read'] },
  { href: '/battle/carrhae', label: 'نبرد حران', why: 'رویارویی اشکانیان با رم، گام به گام.', tags: ['war', 'ancient', 'read'] },
  { href: '/king/ardashir-i', label: 'اردشیر بابکان', why: 'بنیان‌گذار ساسانیان.', tags: ['power', 'ancient', 'read'] },
  { href: '/king/khosrow-i', label: 'خسرو انوشیروان', why: 'شاه ساسانی و اصلاح مالیات.', tags: ['power', 'law', 'ancient', 'read'] },
  { href: '/civilizations', label: 'تمدن‌های کهن', why: 'از گنج‌دره تا چغازنبیل، پیش از هر شاه.', tags: ['place', 'ancient', 'read'] },
  { href: '/shahnameh', label: 'شاهنامه', why: 'نوزده داستان با بیت‌ها و معنی آن‌ها.', tags: ['myth', 'poetry', 'read', 'ancient'] },
  { href: '/library/hafez', label: 'حافظ', why: 'غزل‌ها با شرح و معنی.', tags: ['poetry', 'read', 'medieval'] },
  { href: '/library/khayyam', label: 'خیام', why: 'رباعیات و نوروزنامه.', tags: ['poetry', 'read', 'medieval'] },
  { href: '/library/mantiq-al-tayr', label: 'منطق‌الطیر', why: 'سفر سی مرغ در جست‌وجوی سیمرغ.', tags: ['myth', 'poetry', 'read', 'medieval', 'place'] },
  { href: '/library', label: 'کتابخانهٔ ادبیات', why: 'حافظ، سعدی، خیام و عطار در یک قفسه.', tags: ['poetry', 'read'] },
  { href: '/king/yaqub-laith', label: 'یعقوب لیث', why: 'از مسگری تا فرمانروایی.', tags: ['power', 'medieval', 'read'] },
  { href: '/king/mahmud', label: 'سلطان محمود', why: 'غزنویان و شاهنامه.', tags: ['power', 'war', 'medieval', 'read'] },
  { href: '/king/malik-shah-i', label: 'ملک‌شاه', why: 'اوج سلجوقیان.', tags: ['power', 'medieval', 'read'] },
  { href: '/king/ghazan', label: 'غازان‌خان', why: 'ایلخانان و اصلاحات.', tags: ['power', 'law', 'medieval', 'read'] },
  { href: '/king/abbas-i', label: 'شاه‌عباس بزرگ', why: 'صفویان در اوج.', tags: ['power', 'war', 'modern', 'read'] },
  { href: '/king/nader', label: 'نادرشاه', why: 'سپاه، لشکرکشی و پایان افشاریان.', tags: ['war', 'power', 'modern', 'read'] },
  { href: '/event/mashruteh', label: 'انقلاب مشروطه', why: 'سر برآوردن قانون و مجلس.', tags: ['law', 'modern', 'read'] },
  { href: '/event/28-mordad', label: '۲۸ مرداد ۱۳۳۲', why: 'پروندهٔ بلند یک رویداد پرمناقشه.', tags: ['power', 'modern', 'read'] },
  { href: '/event/jashn-2500', label: 'جشن‌های ۲۵۰۰ ساله', why: 'جشنی که جهان را به تخت‌جمشید برد.', tags: ['festivals', 'modern', 'read'] },
  { href: '/king/reza-shah', label: 'رضاشاه', why: 'بنیان‌گذار ایران نو.', tags: ['power', 'modern', 'read'] },
  { href: '/king/mohammad-reza-shah', label: 'محمدرضاشاه', why: 'ایران در سده‌ٔ بیستم.', tags: ['power', 'modern', 'read'] },
  { href: '/property', label: 'حقوق مالکیت', why: 'مالکیت و آزادی در تاریخ ایران.', tags: ['law', 'read'] },
  { href: '/dilemma', label: 'دوراهی تاریخ', why: 'جای فرمانروا بنشین و تصمیم بگیر.', tags: ['law', 'power', 'play'] },
  { href: '/festivals', label: 'جشن‌های ایرانی', why: 'از نوروز تا یلدا، با ریشه و آیین.', tags: ['festivals', 'read', 'play'] },
  { href: '/festivals/nowruz', label: 'نوروز', why: 'کهن‌ترین جشن ما.', tags: ['festivals', 'ancient', 'read'] },
  { href: '/festivals/yalda', label: 'یلدا', why: 'بلندترین شب سال.', tags: ['festivals', 'read'] },
  { href: '/chistan', label: 'چیستان تاریخ', why: 'هر روز یک معما: «من کیستم؟»', tags: ['play'] },
  { href: '/quiz', label: 'آزمونک روز', why: 'یک پرسش کوتاه هر روز.', tags: ['play'] },
  { href: '/atlas', label: 'اطلس زمان', why: 'ایران در هر سال، روی نقشه.', tags: ['place', 'play'] },
  { href: '/provinces', label: 'ایران من', why: 'سی‌ویک استان روی نقشه.', tags: ['place'] },
  { href: '/timeline', label: 'گاه‌شمار سراسری', why: 'همهٔ تاریخ در یک خط.', tags: ['read', 'place'] },
  { href: '/today', label: 'برگ امروز', why: 'هر روز سال یک برگ دارد.', tags: ['read', 'play'] },
  { href: '/birthday', label: 'تولد تو در تاریخ', why: 'روز تولدت در تاریخ ایران.', tags: ['me', 'play'] },
  { href: '/name', label: 'نام تو در تاریخ', why: 'معنا و ریشهٔ نامت.', tags: ['me', 'read'] },
  { href: '/city', label: 'زادگاه من', why: 'شهرت را لایه‌به‌لایه بکاو.', tags: ['me', 'place'] },
]
