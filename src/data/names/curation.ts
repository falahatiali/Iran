/* The hand-made half of «نام تو در تاریخ» (scripts/names.ts reads it). Each entry names a source page and quotes the
 * exact words of that source a Persian meaning or note renders (`basis`); the build checks that the words are really
 * there and drops what it cannot check (./dropped.json). Nothing here is used at run time.
 *
 * Sources: English Wiktionary (CC BY-SA 4.0) for the Persian entry, its etymology and its definitions; English
 * Wikipedia (CC BY-SA 4.0) where Wiktionary has no entry or no gloss; Wiktionary's Old Persian entries for a
 * cuneiform form (main-namespace entries are attested words, reconstructions live elsewhere). */
import type { NameGender } from './types'

export interface Curated {
  /** the Persian spelling; also the Wiktionary page, unless `wk` names another or is false */
  n: string
  wk?: string | false
  /** an English Wikipedia article read as a second source */
  wp?: string
  /** a short Persian rendering of the source's gloss */
  m?: string
  /** the source's own words that `m` renders; every string must be in a source text */
  b?: string | string[]
  /** a Persian note: disputed origin, folk etymology … */
  note?: string
  nb?: string | string[]
  /** Latin spellings, the usual one first (it makes the slug); replaces the source's list when that has none or an odd order */
  lat?: string[]
  g?: NameGender
  /** other Persian spellings that lead here */
  v?: string[]
  /** an attested Old Persian form: [cuneiform, transliteration]; the Wiktionary entry of that form is the source */
  cun?: [string, string]
  /** the Inscriptional Pahlavi spelling as one of the sources writes it */
  pah?: string
  /** ancestors stated by a source when Wiktionary has none: language code, form, transliteration */
  origin?: [string, string, string?][]
  /** how many of Wiktionary's etymology steps to show (default: through the first Old Iranian one, at most 3) */
  steps?: number
  /** find the name in the Shahnameh; `forms` are Ganjoor's spellings, `in` limits the search to one story (cat slug) */
  shah?: true | { forms?: string[]; in?: string }
}

/** Names left out on purpose, with the reason; the build lists them in ./dropped.json too. */
export const EXCLUDED: Record<string, string> = {
  'پرهام': 'ریشهٔ غیرایرانی در منبع (از «ابراهیم»، عبری)',
  'دانیال': 'ریشهٔ غیرایرانی در منبع (عبری)',
  'کیمیا': 'ریشهٔ غیرایرانی در منبع (عربی، از یونانی)',
  'نسرین': 'ریشهٔ غیرایرانی در منبع (آرامی)',
  'شیدا': 'ریشهٔ غیرایرانی در منبع (آرامی/اکدی)',
  'یلدا': 'ریشهٔ غیرایرانی در منبع (سریانی)',
  'ونوس': 'ریشهٔ غیرایرانی در منبع (لاتین)',
  'آفاق': 'ریشهٔ غیرایرانی در منبع (عربی)',
  'مرجان': 'ریشهٔ غیرایرانی در منبع (عربی)',
  'پانته‌آ': 'ریشهٔ غیرایرانی در منبع (یونانی)',
  'میلاد': 'معنای «زادروز» در منبع عربی است؛ پیوندش با «مهرداد» فقط در مدخل دیگری آمده است',
  'سام': 'ریشه‌ای که منبع آورده روشن نیست برای نام است یا برای واژهٔ «سام»',
  'گلی': 'منبع برای این نام فقط معناهای دیگر واژه را آورده است',
  'آریو': 'در منبع فقط کوتاه‌شدهٔ «آریوبرزن» است',
  'اشک': 'در منبع نام کسی نیست، واژهٔ «اشک» است',
  'منیژه': 'منبع‌های ما برای این نام نه معنایی آورده‌اند نه ریشه‌ای (فقط داستان بیژن و منیژه)',
  'کاوه': 'منبع‌های ما برای این نام نه معنایی آورده‌اند نه ریشه‌ای (فقط داستان کاوهٔ آهنگر)',
  'گردآفرید': 'منبع‌های ما برای این نام نه معنایی آورده‌اند نه ریشه‌ای (فقط نقشش در شاهنامه)',
}

export const CURATED: Curated[] = [
  // ── هخامنشیان و پیش از آن
  { n: 'کوروش', note: 'ریشهٔ این نام در منبع «مورد اختلاف» دانسته شده است.', nb: 'of disputed origin', v: ['کورش'], cun: ['𐎤𐎢𐎽𐎢𐏁', 'kuruš'] },
  { n: 'داریوش', lat: ['Dariush', 'Daryush', 'Daryoush', 'Daryoosh'], m: 'دارندهٔ نیکی', b: ['to hold, have', 'good'], cun: ['𐎭𐎠𐎼𐎹𐎺𐎢𐏁', 'dārayavauš'], note: 'صورت امروزی نام را نخستین بار میرزا آقاخان کرمانی از روی خوانش راولینسون از کتیبه‌ها به کار برد.', nb: 'Mirza Aqa Khan Kermani' },
  { n: 'خشایار', wk: false, wp: 'Xerxes I', lat: ['Khashayar', 'Xerxes'], g: 'male', v: ['خشایارشا'], m: 'فرمانروای دلیران', b: 'ruling over heroes', cun: ['𐎧𐏁𐎹𐎠𐎼𐏁𐎠', 'xšayaršā'], origin: [['peo', 'Xšaya-ṛšā']] },
  { n: 'اردشیر', m: 'فرمانروایی راستی', b: ['Asha; truth', 'realm; reign'], cun: ['𐎠𐎼𐎫𐎧𐏁𐏂𐎠', 'artaxšaçā'], pah: '𐭠𐭥𐭲𐭧𐭱𐭲𐭥', shah: true },
  { n: 'هخامنش', wk: false, wp: 'Achaemenes', lat: ['Hakhamanesh', 'Achaemenes'], g: 'male', m: 'دارای منش دوستانه', b: ['friend, companion', 'thought, mind'], cun: ['𐏃𐎧𐎠𐎶𐎴𐎡𐏁', 'haxāmaniš'], origin: [['peo', 'Haxāmaniš']] },
  { n: 'آرسام', wk: false, wp: 'Arsames', lat: ['Arsam', 'Arsham'], g: 'male', v: ['ارشام', 'آرشام'], m: 'دارای نیروی دلیرانه', b: ['bull; male', 'power, force'], cun: ['𐎠𐎼𐏁𐎠𐎶', 'aršāma'], origin: [['peo', 'Aršāma']] },
  { n: 'کمبوجیه', wk: false, wp: 'Cambyses II', lat: ['Kambujiya', 'Cambyses'], g: 'male', note: 'معنا و ریشهٔ این نام روشن نیست و میان پژوهشگران مورد اختلاف است.', nb: ['is disputed in scholarship', 'The meaning and etymology are uncertain'], cun: ['𐎣𐎲𐎢𐎪𐎡𐎹', 'kaᵐbūjiya'], origin: [['peo', 'Kaᵐbūjiya']] },
  { n: 'بردیا', wk: false, wp: 'Bardiya', lat: ['Bardia', 'Bardiya'], g: 'male', m: 'بلند، والا', b: ['high', 'adjectival suffix'], cun: ['𐎲𐎼𐎮𐎡𐎹', 'bardiya'], origin: [['peo', 'Bardiya']] },
  { n: 'آتوسا', wk: false, wp: 'Atossa', lat: ['Atousa', 'Atossa'], g: 'female', m: 'بسیار بخشنده', b: 'bestowing very richly', origin: [['peo', 'Utauθa']] },
  { n: 'ماندانا', wk: false, wp: 'Mandane of Media', lat: ['Mandana'], g: 'female', m: 'شادمان، شادی‌بخش', b: 'delighting, cheerful', note: 'در منبع با قید «به احتمال».', nb: 'likely' },
  { n: 'آمیتیس', wk: false, wp: 'Amytis of Media', lat: ['Amitis', 'Amytis'], g: 'female', m: 'نیک‌اندیش', b: 'having good thought', note: 'منبع این ریشه را با قید «شاید» آورده است.', nb: 'perhaps' },
  { n: 'گشتاسب', wk: false, wp: 'Vishtaspa', lat: ['Goshtasb', 'Vishtaspa'], g: 'male', v: ['گشتاسپ'], m: 'دارندهٔ اسبان رها', b: ['free, unbridled', 'horse'], note: 'معنای این نام قطعی نیست؛ خوانش دیگر «کسی که اسبان ورزیده دارد» است.', nb: ["The meaning of Vishtaspa's name is uncertain", 'he who has trained horses'], cun: ['𐎻𐏁𐎫𐎠𐎿𐎱', 'vištāspa'], origin: [['ae', 'Vištāspa']], shah: { forms: ['گشتاسپ'] } },
  { n: 'آریا', m: 'ایرانی، آریایی', b: ['Aryan', 'Iranian'], cun: ['𐎠𐎼𐎡𐎹', 'ariya'] },
  { n: 'آناهیتا', wp: 'Anahita', m: 'بی‌آلایش، پاک', b: ['who is not defiled', 'pure, immaculate'], cun: ['𐎠𐎴𐏃𐎡𐎫', 'anahita'] },
  { n: 'ناهید', m: 'آناهیتا؛ نیز سیارهٔ ناهید (زهره)', b: ['Anahita', 'Venus'] },
  { n: 'میترا', wp: 'Mithra', m: 'مهر، ایزد پیمان و دوستی', b: ['covenants', 'friendship'] },
  { n: 'مهرداد', wp: 'Mithridates', m: 'دادهٔ مهر', b: 'given by Mithra', pah: '𐭬𐭲𐭥𐭣𐭠𐭲' },
  { n: 'تیرداد', steps: 2 },
  // ── پیشدادیان و کیانیان، شاهنامه
  { n: 'کیومرث', wk: false, wp: 'Keyumars', lat: ['Kiumars', 'Keyumars'], g: 'male', m: 'زندهٔ میرا', b: 'the living mortal', shah: true },
  { n: 'هوشنگ', wp: 'Hushang', m: 'پدیدآورندهٔ خانه‌های نیک', b: 'he who produces good dwellings', note: 'خوانش‌های دیگری هم از این نام هست.', nb: 'According to another interpretation', shah: true },
  { n: 'طهمورث', wp: 'Tahmuras', v: ['تهمورث'], m: 'روباه نیرومند', b: 'Strong Fox', origin: [['ae', 'Taxma Urupi'], ['pal', 'Tahmōref']], shah: true },
  { n: 'جمشید', m: 'جمِ درخشان', b: ['Yama', 'bright, shining'], shah: true },
  { n: 'فریدون', lat: ['Fereydoun', 'Fereydun', 'Faredun', 'Feridun'], v: ['فریدن'], shah: true },
  { n: 'ایرج', wp: 'Iraj', m: 'ایرانی', b: 'mean Iranian', shah: true },
  { n: 'تورج', wk: false, wp: 'Tur (Shahnameh)', lat: ['Touraj', 'Turaj'], g: 'male', m: 'تورانی', b: 'meaning Turanian' },
  { n: 'منوچهر', shah: true },
  { n: 'نریمان', m: 'دلاورمنش، مردانه‌دل', b: 'manly-hearted', shah: true },
  { n: 'زال', m: 'سپیدموی', b: 'grey-haired', shah: true },
  { n: 'رستم', m: 'نیرومند چون رود', b: 'strong as a river', note: 'شاهنامه برای این نام ریشه‌ای عامیانه آورده است: «رستم» یعنی «رَستم» (رها شدم)، چون زادنش با شکافتن پهلوی مادر بود.', nb: ['folk etymology', 'I escaped'], shah: true },
  { n: 'سهراب', wp: 'Sohrab', m: 'چهرهٔ زیبا و درخشان', b: 'beautiful and illustrious/shining face', note: 'در منبع معنای «آب سرخ و گرم» هم آمده است.', nb: 'hot red water', shah: true },
  { n: 'آرش', wk: false, wp: 'Arash the Archer', lat: ['Arash'], g: 'male', m: 'دارندهٔ تیر تیزرو', b: 'of the swift arrow', origin: [['ae', 'Ǝrəxša']], shah: true },
  { n: 'تهمینه', lat: ['Tahmineh', 'Tahmina'], m: 'نیرومند', b: 'strong', shah: true },
  { n: 'رودابه', wp: 'Rudaba', m: 'فرزند درخشان (به نقل از لغت‌نامهٔ دهخدا)', b: 'shining child', shah: true },
  { n: 'سیاوش', m: 'دارندهٔ اسبان سیاه', b: 'having black stallions', v: ['سیاووش', 'سیاوخش'], shah: true },
  { n: 'فرنگیس', lat: ['Farangis'], note: '«فرنگیس» از لغزش کاتبان در نسخه‌های کهن شاهنامه آمده؛ صورت درست‌تر آن «فریگیس» است.', nb: ['manuscript error', 'farīgīs'], v: ['فریگیس'], shah: true },
  { n: 'کیخسرو', wk: false, wp: 'Kay Khosrow', lat: ['Keykhosrow', 'Kay Khosrow'], g: 'male', m: 'کیِ نیک‌نام', b: 'who has good fame', origin: [['ae', 'Kauui Haosrauuaŋha']], shah: true },
  { n: 'کاووس', wk: false, wp: 'Kay Kāvus', lat: ['Kavous', 'Kavus'], g: 'male', v: ['کیکاووس', 'کاوس'], origin: [['ae', 'Kauui Usan']], shah: true },
  { n: 'قباد', wk: false, wp: 'Kavad I', lat: ['Ghobad', 'Kavad'], g: 'male', v: ['کیقباد'], origin: [['pal', 'Kawād']], pah: '𐭪𐭥𐭠𐭲', shah: true },
  { n: 'گودرز', m: 'کوبندهٔ گاو (به گفتهٔ مکنزی)', b: ['MacKenzie', 'Ox-crusher'], shah: true },
  { n: 'بیژن', lat: ['Bijan', 'Bizhan', 'Bezhan'], shah: true },
  { n: 'اسفندیار', m: 'دادهٔ سپند (امشاسپند)', b: 'given by Amesha Spenta', shah: true },
  { n: 'جاماسب', wk: false, wp: 'Jamasp', lat: ['Jamasb', 'Jamasp'], g: 'male', v: ['جاماسپ'], pah: '𐭩𐭠𐭬𐭠𐭮𐭯', origin: [['pal', '𐭩𐭠𐭬𐭠𐭮𐭯']], shah: { forms: ['جاماسپ'] } },
  { n: 'بهمن', wp: 'Vohu Manah', m: 'منش نیک، اندیشهٔ نیک', b: 'Good Mind', shah: { in: 'bahman' } },
  { n: 'دارا', lat: ['Dara'], note: 'کوتاه‌شدهٔ نام داریوش.', nb: 'shortened form of', shah: { in: 'dara' } },
  { n: 'سیامک', wp: 'Siamak', note: 'برای معنای این نام چند پیشنهاد هست، از جمله «سیاه‌موی».', nb: ['Other meanings have been also suggested', 'black'], shah: true },
  { n: 'فرانک', note: 'منبع آن را «شاید» از صورتی از «پروانگ» (راهنما) می‌داند.', nb: 'Possibly from a variant', shah: true },
  { n: 'هما', m: 'هما، پرندهٔ افسانه‌ای', b: 'Huma bird', shah: { in: 'homa' } },
  // ── اشکانیان و ساسانیان
  { n: 'اردوان', wk: false, wp: 'Artabanus', lat: ['Ardavan', 'Artabanus'], g: 'male', origin: [['pal', 'Ardawān']], shah: true },
  { n: 'بلاش', wk: false, wp: 'Vologases', lat: ['Balash', 'Vologases'], g: 'male', origin: [['xpr', 'Walagash']], shah: true },
  { n: 'سورنا', wp: 'Surena', m: 'دلاور، قهرمان', b: 'the heroic one' },
  { n: 'ساسان', pah: '𐭮𐭠𐭮𐭠𐭭', shah: true },
  { n: 'بابک', lat: ['Babak'], wp: 'Babak Khorramdin', m: 'پدر (در اصل «پدرک»)', b: ['a little father', 'meaning "father"'], pah: '𐭯𐭠𐭯𐭪𐭩', g: 'male', shah: true },
  { n: 'شاپور', pah: '𐭱𐭧𐭯𐭥𐭧𐭥𐭩', shah: true },
  { n: 'هرمز', lat: ['Hormoz', 'Hormuz', 'Hurmuz'], note: 'صورت میانه‌ای از نام اهورامزدا؛ نیز نام روز نخست هر ماه.', nb: ['Ahura Mazda', 'first day of a solar month'], v: ['هرمزد', 'هورمزد'], shah: { forms: ['هرمزد'] } },
  { n: 'اورمزد', lat: ['Ormazd'], note: 'اورمزد همان اهورامزداست؛ نیز نام روز نخست هر ماه.', nb: ['Ahura Mazda', 'Ohrmazd'], shah: true },
  { n: 'نرسی', wk: false, wp: 'Narseh', lat: ['Narsi', 'Narseh'], g: 'male', m: 'ستایش مردان', b: "men's praise", pah: '𐭭𐭥𐭮𐭧𐭩', origin: [['pal', '𐭭𐭥𐭮𐭧𐭩']], shah: true },
  { n: 'بهرام', m: 'پیروزمند؛ در اوستا «درهم‌شکنندهٔ ایستادگی»', b: 'smiting of resistance, victorious', pah: '𐭥𐭫𐭧𐭫𐭠𐭭', shah: true },
  { n: 'یزدگرد', wk: false, wp: 'Yazdegerd I', lat: ['Yazdgerd', 'Yazdegerd'], g: 'male', m: 'ایزدآفریده', b: '"God-made"', pah: '𐭩𐭦𐭣𐭪𐭥𐭲𐭩', origin: [['pal', '𐭩𐭦𐭣𐭪𐭥𐭲𐭩']], shah: true },
  { n: 'پیروز', m: 'پیروز، پیروزمند', b: 'victorious', pah: '𐭯𐭩𐭫𐭥𐭰' },
  { n: 'خسرو', m: 'نیک‌نام، بلندآوازه', b: 'renowned, famous', pah: '𐭧𐭥𐭮𐭫𐭥𐭣𐭩', v: ['کسری'], shah: { in: 'parviz' } },
  { n: 'پرویز', m: 'پیروز، پیروزمند', b: 'triumphant, victorious', shah: { in: 'parviz' } },
  { n: 'انوشیروان', m: 'روان جاوید', b: 'immortal soul', note: 'در سده‌های نخست اسلامی جزء نخست با «نوشین» یکی گرفته شد و «روان شیرین» معنا شد، که درست نیست.', nb: 'mistakenly thought to mean', v: ['انوشروان'], shah: { forms: ['نوشین‌روان', 'نوشین روان'] } },
  { n: 'پوران', v: ['پوراندخت', 'بوران'], shah: { forms: ['پوران‌دخت', 'پوران دخت'] } },
  { n: 'آزرمیدخت', wk: false, wp: 'Azarmidokht', lat: ['Azarmidokht'], g: 'female', v: ['آزرم‌دخت'], m: 'دختر آن ارجمند', b: 'daughter of the respected one', origin: [['pal', 'Āzarmīgdukht']], shah: { forms: ['آزرم'], in: 'azarmdokht' } },
  { n: 'شیرین', m: 'شیرین، خوشایند', b: ['sweet', 'pleasant'] },
  { n: 'مزدک', wp: 'Mazdak', note: 'برگرفته از واژهٔ «مزدا».', nb: 'derived from the word', shah: true },
  { n: 'مانی', wp: 'Mani (prophet)', note: 'معنای دقیق این نام هنوز روشن نیست.', nb: 'remains unsolved' },
  { n: 'زرتشت', wp: 'Zoroaster', g: 'male', lat: ['Zartosht', 'Zarathustra'], m: 'به احتمال «کسی که شتران را می‌پاید»', b: 'he who manages camels', note: 'برای ریشهٔ این نام خوانش‌های گوناگونی هست.', nb: 'multiple interpretations', v: ['زردشت'], shah: { forms: ['زردشت'] } },
  { n: 'مازیار', m: 'پیشکار، کارگزار', b: 'steward' },
  { n: 'مهران', shah: true },
  { n: 'افشین', wp: 'Afshin', note: 'برگرفته از اوستایی؛ ریشهٔ دقیقش روشن نیست.', nb: ['derived from Avestan', 'Possibly'], steps: 0 },
  // ── ایزدان و باورها
  { n: 'اهورا', wp: 'Ahura Mazda', m: 'سرور', b: '"lord"' },
  { n: 'سروش', m: 'ایزد پیام‌آور مژده؛ از ریشهٔ «شنیدن»', b: ['messenger angel', 'to hear'], wp: 'Sraosha' },
  { n: 'سپنتا', m: 'پاک، مقدس', b: 'holy' },
  { n: 'هیربد', lat: ['Hirbod'], m: 'آموزگار دینی', b: 'religious scholar' },
  { n: 'آذر', m: 'آتش', b: 'fire' },
  { n: 'یزدان', lat: ['Yazdan'], m: 'ایزد، خدا', b: 'god' },
  { n: 'نیایش', lat: ['Niayesh'], m: 'نیایش، ستایش', b: 'prayer, praise' },
  { n: 'آفرین', lat: ['Afarin'], m: 'آفرین، ستایش', b: 'praise, blessing' },
  // ── نام‌های واژه‌ای
  { n: 'بهزاد', m: 'نیک‌زاد، نیکوتبار', b: 'well-born' },
  { n: 'فرهاد', m: 'به‌دست‌آورده', b: 'gained, earned' },
  { n: 'آرمان', m: 'آرزو، امید، هدف', b: ['hope, desire', 'ideal, will, goal'] },
  { n: 'امید', m: 'امید', b: 'hope' },
  { n: 'بامداد', m: 'سپیده‌دم، بامداد', b: 'dawn, morning', pah: '𐭡𐭠𐭬𐭣𐭠𐭲' },
  { n: 'روزبه', m: 'خوش‌روز، هر روز بهتر', b: 'happier every day' },
  { n: 'پدرام', m: 'شاد، خرم', b: ['joyous', 'happy'] },
  { n: 'پیمان', lat: ['Peyman', 'Payman'], m: 'پیمان، عهد', b: ['pledge', 'agreement'] },
  { n: 'جهانگیر', m: 'جهان‌گشا', b: 'world-conquering' },
  { n: 'سپهر', lat: ['Sepehr'], m: 'آسمان، سپهر', b: 'sphere, sky' },
  { n: 'شاهین', m: 'شاهین (پرندهٔ شکاری)', b: 'falcon' },
  { n: 'شهریار', m: 'فرمانروا، پادشاه', b: 'lord, sovereign, ruler', pah: '𐭱𐭲𐭥𐭣𐭠𐭫' },
  { n: 'کامران', m: 'کامروا، کامیاب', b: ['successful', 'fortunate'] },
  { n: 'کیوان', m: 'کیوان (سیارهٔ زحل)', b: 'Saturn', note: 'ریشهٔ دورتر این واژه اکدی است و از راه پارسی میانه به فارسی رسیده است.', nb: 'kaiamānu' },
  { n: 'نوید', m: 'مژده، خبر خوش', b: 'good news' },
  { n: 'نیما', lat: ['Nima'], note: 'به گفتهٔ منبع، نامی مازندرانی.', nb: 'Mazanderani', steps: 1 },
  { n: 'هومن', lat: ['Houman'], m: 'نیک‌اندیش', b: ['“good”', '“to think”'] },
  { n: 'هوشیار', lat: ['Houshyar'], m: 'هشیار، آگاه', b: 'aware, alert', g: 'male', steps: 1 },
  { n: 'جاوید', lat: ['Javid', 'Javed', 'Javeed'], m: 'جاوید، همیشگی', b: 'eternal', pah: '𐭩𐭠𐭥𐭩𐭲𐭠' },
  { n: 'سامان', m: 'مرز، کرانه', b: 'limit, boundary' },
  { n: 'شایان', lat: ['Shayan'], m: 'شایسته، سزاوار', b: 'worthy, deserving', g: 'male' },
  { n: 'فرخ', lat: ['Farrokh'], m: 'فرخنده، خجسته', b: 'auspicious, fortunate', note: 'ریشهٔ عامیانهٔ «فَر + رُخ» (چهرهٔ باشکوه) درست نیست.', nb: 'According to folk etymology' },
  { n: 'هامون', m: 'دشت، زمین هموار', b: 'level, flat' },
  { n: 'پارسا', m: 'پرهیزگار، پاک‌دامن', b: ['pious', 'devout'] },
  { n: 'کیهان', m: 'گیتی، جهان', b: ['universe', 'cosmos'] },
  { n: 'فرزین', lat: ['Farzin'], m: 'نگهبان؛ نیز وزیر شطرنج', b: 'guard, (chess) queen', g: 'male' },
  { n: 'نامدار', lat: ['Namdar'], m: 'نامدار، بلندآوازه', b: 'famous', g: 'male' },
  { n: 'دلاور', lat: ['Delavar'], m: 'دلیر، دلاور', b: 'valiant', g: 'male' },
  { n: 'شادمان', lat: ['Shadman'], m: 'شاد، شادمان', b: ['happy', 'jubilant'] },
  { n: 'جهان', m: 'جهان، گیتی', b: 'world' },
  { n: 'دانا', m: 'دانا، فرزانه', b: ['wise', 'educated'] },
  { n: 'خورشید', m: 'خورشید', b: 'the sun' },
  { n: 'آبان', lat: ['Aban'], m: 'نام ماه هشتم و روز دهم هر ماه؛ هم‌ریشه با «آب»', b: ['8th month; 10th day', 'water'] },
  { n: 'آذین', lat: ['Azin'], m: 'آرایش، زیور', b: 'ornament, decoration' },
  { n: 'آرزو', m: 'آرزو، خواست', b: ['desire', 'wish'] },
  { n: 'بهار', m: 'بهار؛ نیز شکوفه', b: ['spring', 'blossom'], cun: ['𐎺𐎠𐏃𐎼', 'vāhara'] },
  { n: 'بنفشه', m: 'بنفشه (گل)', b: 'violet' },
  { n: 'پرستو', m: 'پرستو (پرنده)', b: 'swallow' },
  { n: 'پروانه', m: 'پروانه؛ در پارسی میانه «راهنما»', b: ['butterfly', 'guide, leader'] },
  { n: 'پری', m: 'پری، موجود فراسویی در اسطوره‌های ایرانی', b: 'supernatural being in Iranian/Persian mythology' },
  { n: 'ترانه', m: 'ترانه، سرود', b: 'song' },
  { n: 'ستاره', m: 'ستاره', b: 'star' },
  { n: 'سوسن', m: 'سوسن (گل)', b: 'lily', note: 'ریشهٔ دورتر این واژه مصری است و از راه یونانی و پارسی میانه رسیده است.', nb: 'σοῦσον' },
  { n: 'سیمین', m: 'سیمین، نقره‌گون', b: 'silver, silvery' },
  { n: 'شهرزاد', wp: 'Scheherazade', m: 'زادهٔ شهر یا سرزمین', b: 'born of', note: 'ریشهٔ دیگری هم پیشنهاد شده است: «چهرآزاد».', nb: 'equivalent to New Persian' },
  { n: 'شهناز', m: 'نام گوشه‌ای در دستگاه شور', b: 'The name of a melody' },
  { n: 'فریبا', m: 'دلربا، فریبنده', b: 'charming' },
  { n: 'فرزانه', m: 'دانا، فرزانه', b: 'wise, learned' },
  { n: 'فرشته', m: 'فرشته؛ در اصل «پیام‌آور»', b: ['angel', 'messenger'] },
  { n: 'گلنار', lat: ['Golnar'], m: 'گل انار', b: 'pomegranate flower', g: 'female' },
  { n: 'گیتی', m: 'گیتی، جهان مادی', b: 'the material world' },
  { n: 'لاله', m: 'لاله (گل)', b: 'tulip' },
  { n: 'مهتاب', m: 'مهتاب', b: 'moonlight' },
  { n: 'مهشید', m: 'ماه، مهتاب', b: ['the moon', 'moonlight'] },
  { n: 'مینا', m: 'مینا (لعاب)؛ نیز گل مینا', b: ['enamel', 'daisy'] },
  { n: 'نیلوفر', m: 'نیلوفر آبی', b: 'water lily', note: 'ریشهٔ دورتر این واژه سنسکریت است و از راه پارسی میانه رسیده است.', nb: 'blue lotus' },
  { n: 'نوشین', m: 'نوشین، شیرین و گوارا', b: 'ambrosial, sweet' },
  { n: 'یاسمن', lat: ['Yasaman'], m: 'یاسمن (گل)', b: 'jasmine', v: ['یاسمین'], g: 'female' },
  { n: 'یاس', m: 'یاس (گل)', b: 'jasmine' },
  { n: 'شبنم', m: 'شبنم', b: 'dew' },
  { n: 'سپیده', m: 'سپیده‌دم', b: 'dawn, first light' },
  { n: 'آوا', m: 'آوا، صدا', b: 'voice' },
  { n: 'پوپک', m: 'هدهد', b: 'hoopoe' },
  { n: 'سوگند', lat: ['Sogand'], m: 'سوگند', b: 'oath', g: 'female' },
  { n: 'سیما', m: 'چهره، سیما', b: 'face', g: 'female' },
  { n: 'شادی', lat: ['Shadi', 'Shadee'], m: 'شادی', b: 'joy' },
  { n: 'شیوا', m: 'رسا، شیوا', b: 'eloquent' },
  { n: 'ترمه', lat: ['Termeh'], m: 'ترمه (پارچه)', b: 'cashmere', g: 'female' },
  { n: 'رها', lat: ['Raha'], m: 'آزاد، رها', b: ['free', 'liberated'], g: 'female' },
  { n: 'ناز', lat: ['Naz'], m: 'ناز، خوشی', b: 'pleasure, delight', g: 'female' },
  { n: 'نیکی', lat: ['Niki'], m: 'نیکی، مهربانی', b: 'goodness, kindness', g: 'female' },
  { n: 'نیوشا', m: 'پذیرا، شنوا', b: 'receptive' },
  { n: 'هستی', lat: ['Hasti'], m: 'هستی', b: 'existence', g: 'female' },
  { n: 'یگانه', m: 'یگانه، بی‌همتا', b: 'unique' },
  { n: 'ارغوان', m: 'ارغوان؛ رنگ ارغوانی', b: 'purple', note: 'ریشهٔ دورتر این واژه اکدی است و از راه پارسی میانه رسیده است.', nb: 'argamannu' },
  { n: 'آسمان', lat: ['Aseman'], m: 'آسمان', b: 'sky', g: 'female' },
  { n: 'پگاه', lat: ['Pegah', 'Pagah'], m: 'سپیده‌دم، بامداد', b: ['dawn', 'morning'] },
  { n: 'پونه', lat: ['Puneh', 'Pune'], m: 'پونه (گیاه)', b: 'pennyroyal' },
  { n: 'ژاله', m: 'ژاله، شبنم', b: ['hail', 'dew'] },
  { n: 'ژیلا', note: 'معمولاً با «ژاله» پیوند داده می‌شود، اما شاید هم‌ریشه با «جیل» خراسانی (درخشان) باشد.', nb: ['often attributed to', 'shining'] },
  { n: 'شکوفه', lat: ['Shokoufeh'], m: 'شکوفه', b: 'flower, blossom', g: 'female' },
  { n: 'شهلا', m: 'کبودِ آمیخته به سرخ (رنگ چشم)', b: 'dark blue mixed with red' },
  { n: 'گلبرگ', m: 'گلبرگ', b: 'petal' },
  { n: 'نرگس', m: 'نرگس (گل)', b: 'narcissus', note: 'ریشهٔ دورتر این واژه یونانی است و از راه پارسی میانه رسیده است.', nb: 'νάρκισσος' },
  { n: 'گلاره', m: 'مردمک چشم', b: 'eye, pupil' },
  { n: 'افسانه', m: 'افسانه، داستان', b: 'tale, story' },
  { n: 'دریا', m: 'دریا', b: 'sea' },
  { n: 'رخشان', m: 'درخشان', b: ['bright', 'luminous'] },
  { n: 'فرخنده', m: 'خجسته، فرخنده', b: 'lucky, fortunate' },
  { n: 'فروغ', m: 'روشنی، فروغ', b: 'brightness, lustre' },
  { n: 'نوا', m: 'نوا، آهنگ', b: 'sound, tone' },
  { n: 'نسترن', lat: ['Nastaran'], m: 'نسترن (گل)', b: 'dog rose' },
  { n: 'پروین', m: 'پروین (خوشهٔ ثریا)', b: 'Pleiades' },
  { n: 'روشن', lat: ['Roshan'], m: 'روشن، روشنایی', b: ['light', 'bright'] },
  { n: 'مهوش', steps: 1 },
  { n: 'هیوا', m: 'امید', b: 'hope' },
  { n: 'شاد', lat: ['Shad'], m: 'شاد', b: 'glad, happy' },
  { n: 'آزاده', wk: false, wp: 'Azadeh', lat: ['Azadeh'], g: 'female' },
]
