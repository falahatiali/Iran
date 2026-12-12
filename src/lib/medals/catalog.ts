/* «نشان‌های دودمانی»: one medal for each of the site's dynasties, and two grand medals. Written by hand, in one place:
 * the name, the real thing the emblem is modelled on (`motif`), and which drawing and rim it uses.
 * Ids are stable and never renamed: a dynasty's medal has the dynasty's slug as its id. Pure data, no imports of site data
 * (the medals page loads this on the client; the dynasty data stays on the server). */

/** The drawings (components/medals/emblems.tsx). Several medals can share one drawing and differ in rim and name. */
export type EmblemId =
  | 'ziggurat' | 'sevenWalls' | 'rosette' | 'anchor' | 'bow' | 'reliefArch' | 'fireAltar' | 'wingedCrown' | 'arcade'
  | 'swords' | 'cauldron' | 'mausoleum' | 'towerFlanged' | 'arches' | 'minaretStar' | 'domeDrum' | 'coneDome' | 'astrolabe'
  | 'octagonDome' | 'iwanMinarets' | 'tileArch' | 'latticeDome' | 'citadel' | 'quatrefoilCap' | 'roundTowers'
  | 'lionSun' | 'archGate' | 'mountain' | 'cragFort' | 'towerPlain' | 'woodland' | 'book' | 'cypress' | 'portal'
  | 'minaret' | 'rose' | 'crown' | 'reedPen' | 'scroll' | 'minaretTall' | 'shahyad' | 'cylinder' | 'bookPen' | 'castleHill'

/** The rim of the medal. It follows the era, so the wall of medals reads as a timeline. */
export type RimId = 'merlons' | 'beads' | 'teeth' | 'scallop' | 'star'

export interface MedalDef {
  /** stable: the dynasty's slug; the grand medals start with `grand-` */
  id: string
  /** the dynasty this medal is for; null for a grand medal */
  dynasty: string | null
  name: string
  /** what the emblem is modelled on, in a sentence (shown on the medal's page) */
  motif: string
  emblem: EmblemId
  rim: RimId
  /** set when the choice of the motif is still to be confirmed (listed for the owner's review) */
  review?: true
}

/** The dynasties' medals, in the order of time. */
export const DYNASTY_MEDALS: readonly MedalDef[] = [
  { id: 'elam', dynasty: 'elam', name: 'نشان چغازنبیل', motif: 'زیگورات چغازنبیل: برج پله‌ای که اونتاش‌ناپیریشا، شاه ایلام، در سدهٔ سیزدهم پیش از میلاد برای خدای اینشوشیناک ساخت.', emblem: 'ziggurat', rim: 'merlons' },
  { id: 'medes', dynasty: 'medes', name: 'نشان هگمتانه', motif: 'هفت باروی تودرتوی هگمتانه، آن‌گونه که هرودوت می‌گوید و هر کنگره‌اش رنگی دیگر دارد. روایت هرودوت است و نه کاوش باستان‌شناسان.', emblem: 'sevenWalls', rim: 'merlons' },
  { id: 'achaemenids', dynasty: 'achaemenids', name: 'نشان پارسه', motif: 'گل دوازده‌پر و کنگره‌های پله‌ای تخت‌جمشید، که بر در و پلکان و جامهٔ نگاره‌های آن بارها تکرار شده است.', emblem: 'rosette', rim: 'merlons' },
  { id: 'seleucids', dynasty: 'seleucids', name: 'نشان لنگر', motif: 'لنگر، نشان خاندان سلوکی که بر سکه‌های آنان دیده می‌شود.', emblem: 'anchor', rim: 'beads' },
  { id: 'parthians', dynasty: 'parthians', name: 'نشان کمان اشکانی', motif: 'کمان، در دست کمان‌دار نشستهٔ پشت درهم‌های اشکانی که ارشک نخستین، بنیادگذار دودمان، را نشان می‌دهد.', emblem: 'bow', rim: 'beads' },
  { id: 'elymais', dynasty: 'elymais', name: 'نشان تنگ سروک', motif: 'نقش‌برجسته‌های تنگ سروک، تراشیده بر دل کوه در سرزمین الیمایی.', emblem: 'reliefArch', rim: 'beads' },
  { id: 'persis', dynasty: 'persis', name: 'نشان آتشدان', motif: 'آتشدان بر سکه‌های شاهان پارس، که شاه در برابر آن ایستاده است.', emblem: 'fireAltar', rim: 'beads' },
  { id: 'sasanians', dynasty: 'sasanians', name: 'نشان تاج ساسانی', motif: 'بال‌ها و هلال و گوی، نقش‌مایه‌های تاج برخی از شاهان ساسانی بر سکه‌ها و نقش‌برجسته‌ها.', emblem: 'wingedCrown', rim: 'beads' },
  { id: 'caliphate', dynasty: 'caliphate', name: 'نشان تاریخانه', motif: 'رواق ستون‌دار مسجد تاریخانهٔ دامغان، از کهن‌ترین مسجدهای برجای‌ماندهٔ ایران، از سدهٔ هشتم میلادی.', emblem: 'arcade', rim: 'teeth', review: true },
  { id: 'bavandids', dynasty: 'bavandids', name: 'نشان لاجیم', motif: 'برج آجری لاجیم در سوادکوه مازندران، از آثار روزگار باوندیان.', emblem: 'towerPlain', rim: 'teeth' },
  { id: 'jostanids', dynasty: 'jostanids', name: 'نشان الموت', motif: 'دژ الموت بر صخره‌ای در رودبار، که به سال ۲۴۶ ه‌ق (۸۶۰ م) در روزگار جستانیان ساخته شد.', emblem: 'cragFort', rim: 'teeth' },
  { id: 'samanids', dynasty: 'samanids', name: 'نشان بخارا', motif: 'آرامگاه اسماعیل سامانی در بخارا: بنای آجری با گنبد و آجرکاری بافته، از سدهٔ دهم میلادی.', emblem: 'mausoleum', rim: 'teeth' },
  { id: 'tahirids', dynasty: 'tahirids', name: 'نشان ذوالیمینین', motif: 'طاهر پسر حسین را «ذوالیمینین»، یعنی دارندهٔ دو دست راست، می‌خواندند. دو شمشیر بر هم گذاشته، نشان او را می‌سازد.', emblem: 'swords', rim: 'teeth' },
  { id: 'saffarids', dynasty: 'saffarids', name: 'نشان رویگر', motif: 'یعقوب لیث رویگر (مسگر) سیستانی بود و نام دودمانش از همین پیشه آمده است. دیگ مسی نشان اوست.', emblem: 'cauldron', rim: 'teeth' },
  { id: 'alavids', dynasty: 'alavids', name: 'نشان طبرستان', motif: 'جنگل‌های انبوه و دریای مازندران، سرزمین علویان طبرستان.', emblem: 'woodland', rim: 'teeth', review: true },
  { id: 'sajids', dynasty: 'sajids', name: 'نشان برذعه', motif: 'دروازهٔ شهر برذعه، یکی از پایتخت‌های ساجیان در اران و آذربایجان.', emblem: 'archGate', rim: 'teeth', review: true },
  { id: 'sallarids', dynasty: 'sallarids', name: 'نشان شمیران', motif: 'دژ شمیران در طارم، پایگاه سالاریان.', emblem: 'castleHill', rim: 'teeth' },
  { id: 'ziyarids', dynasty: 'ziyarids', name: 'نشان قابوس', motif: 'برج گنبد قابوس در گرگان: ۵۳ متر آجر با ده تیغهٔ برجسته، ساختهٔ قابوس وشمگیر به سال ۳۹۷ ه‌ق.', emblem: 'towerFlanged', rim: 'teeth' },
  { id: 'buyids', dynasty: 'buyids', name: 'نشان بند امیر', motif: 'بند امیر (بند عضدالدوله) بر رود کر در فارس: سد سنگی و آجری با دهانه‌های طاقی.', emblem: 'arches', rim: 'teeth' },
  { id: 'shaddadids', dynasty: 'shaddadids', name: 'نشان آنی', motif: 'مسجد منوچهر در آنی، که امیر شدادی منوچهر در سدهٔ یازدهم میلادی ساخت.', emblem: 'portal', rim: 'teeth' },
  { id: 'rawwadids', dynasty: 'rawwadids', name: 'نشان قطران', motif: 'قطران تبریزی، شاعر دربار روادیان. طومار شعر نشان اوست.', emblem: 'scroll', rim: 'teeth' },
  { id: 'hasanwayhids', dynasty: 'hasanwayhids', name: 'نشان طاق‌بستان', motif: 'طاق‌بستان کرمانشاه، از آثار ساسانی، در سرزمینی که حسنویهیان بر آن فرمان می‌راندند.', emblem: 'reliefArch', rim: 'teeth', review: true },
  { id: 'ghaznavids', dynasty: 'ghaznavids', name: 'نشان غزنه', motif: 'منارهٔ مسعود سوم در غزنه: برجی با کف ستاره‌ای، از آغاز سدهٔ دوازدهم میلادی.', emblem: 'minaretStar', rim: 'teeth' },
  { id: 'mamunids', dynasty: 'mamunids', name: 'نشان اسطرلاب', motif: 'اسطرلاب، ابزار ابوریحان بیرونی که در دربار مأمونیان گرگانج کار می‌کرد، همراه ابن‌سینا.', emblem: 'astrolabe', rim: 'teeth' },
  { id: 'kakuyids', dynasty: 'kakuyids', name: 'نشان دانشنامهٔ علایی', motif: 'کتاب «دانشنامهٔ علایی» که ابن‌سینا به فارسی برای علاءالدوله کاکویی نوشت.', emblem: 'book', rim: 'teeth' },
  { id: 'seljuks', dynasty: 'seljuks', name: 'نشان نظام‌الملک', motif: 'گنبد نظام‌الملک در مسجد جامع اصفهان، ساختهٔ سال ۴۸۱ ه‌ق.', emblem: 'domeDrum', rim: 'star' },
  { id: 'khwarazmshahs', dynasty: 'khwarazmshahs', name: 'نشان ایل‌ارسلان', motif: 'آرامگاه ایل‌ارسلان خوارزمشاه در کهنه‌اورگنج: گنبد مخروطی بر بنایی چهارگوش.', emblem: 'coneDome', rim: 'star' },
  { id: 'eldiguzids', dynasty: 'eldiguzids', name: 'نشان مؤمنه‌خاتون', motif: 'آرامگاه مؤمنه‌خاتون در نخجوان، ساختهٔ سال ۵۸۲ ه‌ق (۱۱۸۶ م) برای همسر جهان پهلوان ایلدگزی.', emblem: 'towerFlanged', rim: 'star' },
  { id: 'salghurids', dynasty: 'salghurids', name: 'نشان گلستان', motif: 'گل سرخ «گلستان»؛ سعدی شیرازی این کتاب را به نام اتابک سعد بن ابوبکر سلغری نوشت.', emblem: 'rose', rim: 'star' },
  { id: 'ghurids', dynasty: 'ghurids', name: 'نشان منار جام', motif: 'منار جام در غور: برج ۶۵ متری آجری، با نوارهای کتیبه و گره‌چینی، از سدهٔ دوازدهم میلادی.', emblem: 'minaretTall', rim: 'star' },
  { id: 'qutlughkhanids', dynasty: 'qutlughkhanids', name: 'نشان ترکان‌خاتون', motif: 'قتلغ ترکان‌خاتون، بانویی که در سدهٔ هفتم هجری بر کرمان فرمان راند.', emblem: 'crown', rim: 'star', review: true },
  { id: 'kartids', dynasty: 'kartids', name: 'نشان مسجد جامع هرات', motif: 'ایوان و گنبد مسجد جامع هرات، که غیاث‌الدین کرت در سال ۷۰۶ ه‌ق بازسازی‌اش کرد.', emblem: 'iwanMinarets', rim: 'star', review: true },
  { id: 'ilkhanids', dynasty: 'ilkhanids', name: 'نشان سلطانیه', motif: 'گنبد سلطانیه در زنجان، ساختهٔ اولجایتو: گنبد هشت‌ضلعی با هشت مناره، از بزرگ‌ترین گنبدهای آجری جهان.', emblem: 'octagonDome', rim: 'star' },
  { id: 'mozaffarids', dynasty: 'mozaffarids', name: 'نشان مسجد جامع یزد', motif: 'سردر بلند و دو مناره‌های مسجد جامع یزد، که در سدهٔ هشتم هجری به شکل امروزی‌اش ساخته شد.', emblem: 'portal', rim: 'star' },
  { id: 'injuids', dynasty: 'injuids', name: 'نشان حافظ', motif: 'سرو شیراز. حافظ در دربار ابواسحاق اینجو شاعر بود.', emblem: 'cypress', rim: 'star' },
  { id: 'chobanids', dynasty: 'chobanids', name: 'نشان تبریز', motif: 'ایوان و طاق آجری تبریز، پایتخت چوپانیان.', emblem: 'tileArch', rim: 'star', review: true },
  { id: 'jalayirids', dynasty: 'jalayirids', name: 'نشان نگارگر', motif: 'قلم نگارگر. جنید نگارگر در بغداد به سال ۷۹۸ ه‌ق نگاره‌هایی برای «دیوان خواجوی کرمانی» کشید، در روزگار سلطان احمد جلایر.', emblem: 'reedPen', rim: 'star' },
  { id: 'sarbadars', dynasty: 'sarbadars', name: 'نشان خسروگرد', motif: 'منار خسروگرد در سبزوار، شهر سربداران: برج آجری سلجوقی از سال ۵۰۵ ه‌ق.', emblem: 'minaret', rim: 'star' },
  { id: 'timurids', dynasty: 'timurids', name: 'نشان گوهرشاد', motif: 'مسجد گوهرشاد در مشهد، ساختهٔ سال ۸۲۱ ه‌ق: ایوان، گنبد فیروزه‌ای و دو مناره.', emblem: 'iwanMinarets', rim: 'star' },
  { id: 'turkmens', dynasty: 'turkmens', name: 'نشان مسجد کبود', motif: 'مسجد کبود تبریز، ساختهٔ سال ۸۷۰ ه‌ق به فرمان جهانشاه قراقویونلو، با کاشی‌های فیروزه‌ای.', emblem: 'tileArch', rim: 'star' },
  { id: 'safavids', dynasty: 'safavids', name: 'نشان نقش جهان', motif: 'گنبد مسجد شیخ لطف‌الله در میدان نقش جهان اصفهان، با ترنج‌هایی که به مرکز گنبد می‌رسند.', emblem: 'latticeDome', rim: 'scallop' },
  { id: 'hotakis', dynasty: 'hotakis', name: 'نشان قندهار', motif: 'ارگ شهر قندهار، پایگاه میرویس هوتک و هوتکیان.', emblem: 'citadel', rim: 'scallop', review: true },
  { id: 'afsharids', dynasty: 'afsharids', name: 'نشان نادری', motif: 'کلاه نادری: کلاه چهارترک نادرشاه.', emblem: 'quatrefoilCap', rim: 'scallop' },
  { id: 'zands', dynasty: 'zands', name: 'نشان ارگ کریم‌خانی', motif: 'ارگ کریم‌خان در شیراز با چهار برج گرد و آجرکاری، ساختهٔ سدهٔ دوازدهم هجری.', emblem: 'roundTowers', rim: 'scallop' },
  { id: 'qajars', dynasty: 'qajars', name: 'نشان شیر و خورشید', motif: 'شیر و خورشید، نشان دولتی ایران از روزگار قاجار.', emblem: 'lionSun', rim: 'scallop' },
  { id: 'pahlavis', dynasty: 'pahlavis', name: 'نشان شهیاد', motif: 'بنای شهیاد (آزادی) در تهران، ساختهٔ ۱۳۵۰ برای جشن‌های ۲۵۰۰ ساله، طرح حسین امانت.', emblem: 'shahyad', rim: 'scallop' },
  { id: 'islamic-republic', dynasty: 'islamic-republic', name: 'نشان دماوند', motif: 'قلهٔ دماوند، بلندترین کوه ایران. در شاهنامه ضحاک را بر این کوه بسته‌اند. این نشان به هیچ جناحی بسته نیست.', emblem: 'mountain', rim: 'scallop', review: true },
]

/** The grand medals. They are not for one dynasty but for the whole road (Ferdowsi, Cyrus), or for helping the site be right (Beyhaqi). */
export const GRAND_MEDALS: readonly MedalDef[] = [
  { id: 'grand-ferdowsi', dynasty: null, name: 'نشان فردوسی', motif: 'قلم و کتاب. فردوسی تاریخ ایران را در شاهنامه برای ما نگه داشت. نشانش از آنِ کسی است که هر ۴۷ دودمان را دست‌کم خوانده باشد.', emblem: 'bookPen', rim: 'star' },
  { id: 'grand-beyhaqi', dynasty: null, name: 'نشان بیهقی', motif: 'طومار و قلم دبیر. ابوالفضل بیهقی، دبیر دیوان غزنویان، تاریخ روزگار مسعود را با وسواس و بر پایهٔ آنچه دیده و شنیده بود نوشت. این نشان از آنِ کسی است که به درست‌تر شدن این سایت کمک کرده: پیشنهاد اصلاحش پذیرفته شده است.', emblem: 'scroll', rim: 'beads' },
  { id: 'grand-cyrus', dynasty: null, name: 'نشان کوروش', motif: 'استوانهٔ کوروش، با گل هخامنشی. بالاترین نشان: زرِ همهٔ ۴۷ دودمان.', emblem: 'cylinder', rim: 'merlons' },
]

export const MEDALS: readonly MedalDef[] = [...DYNASTY_MEDALS, ...GRAND_MEDALS]
const byId = new Map(MEDALS.map((m) => [m.id, m]))
export const medalById = (id: string): MedalDef | null => byId.get(id) ?? null
export const medalOfDynasty = (slug: string): MedalDef | null => DYNASTY_MEDALS.find((m) => m.dynasty === slug) ?? null
/** the medals whose motif is still to be confirmed by the owner */
export const medalsToReview = (): MedalDef[] => MEDALS.filter((m) => m.review)
