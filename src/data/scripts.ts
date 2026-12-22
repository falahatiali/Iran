/* Data and transliteration engine for «کتیبه‌نگار و آزمایشگاه خط ایرانی» (/scripts). */

export interface ScriptPreset {
  id: string
  persian: string
  meaning: string
  cuneiformOverride?: {
    text: string
    latin: string
    note: string
  }
}

export interface SyllableToken {
  persian: string
  latin: string
  sign: string
  unicode: string
}

export interface ScriptEvolutionStage {
  id: string
  period: string
  title: string
  scriptSample: string
  direction: 'ltr' | 'rtl'
  description: string
  famousInscription: string
  historicalEvidence: string
  source: string
}

export interface TransliterationResult {
  input: string
  cuneiform: string
  cuneiformLatin: string
  cuneiformNote: string
  syllables: SyllableToken[]
  pahlavi: string
  avestan: string
  kufic: string
  nastaliq: string
}

export const SCRIPT_PRESETS: readonly ScriptPreset[] = [
  {
    id: 'iran',
    persian: 'ایران',
    meaning: 'سرزمین آریایی‌ها (اَریانام / اِران‌شهر)',
    cuneiformOverride: {
      text: '𐎠𐎼𐎹𐎠𐎴𐎠𐎶',
      latin: 'a-r-y-a-n-a-m (اَریانام)',
      note: 'در پارسی باستان، صورت کهن نام ایران از ریشهٔ «اَریَ» و جمع «اَریانام» (از آنِ آزادگان/آریایی‌ها) آمده است.',
    },
  },
  {
    id: 'azadi',
    persian: 'آزادی',
    meaning: 'آزادگی، رهایی و حرمت انسان',
  },
  {
    id: 'cyrus',
    persian: 'کوروش',
    meaning: 'بنیان‌گذار شاهنشاهی هخامنشی',
    cuneiformOverride: {
      text: '𐎤𐎢𐎽𐎢𐏁',
      latin: 'ku-u-ru-u-š (کوروش)',
      note: 'نگارش مستند نام کوروش در کتیبهٔ پاسارگاد (CMa): «اَدَم کُورُوش خَشایَثیَ هَخامَنیشیَ».',
    },
  },
  {
    id: 'persepolis',
    persian: 'تخت‌جمشید',
    meaning: 'پارسه، پایتخت آیینی هخامنشیان',
    cuneiformOverride: {
      text: '𐎱𐎠𐎼𐎿',
      latin: 'pa-a-r-sa (پارسه)',
      note: 'نام تاریخی تخت‌جمشید در کتیبه‌های هخامنشی «پارسه» (Pārsa) ثبت شده است.',
    },
  },
  {
    id: 'nowruz',
    persian: 'نوروز',
    meaning: 'آغاز سال نو و نوشدن طبیعت',
  },
  {
    id: 'kherad',
    persian: 'خرد',
    meaning: 'دانایی، سنجش‌گری و اندیشهٔ روشن',
  },
] as const

const CUNEIFORM_BASE: Record<string, { sign: string; latin: string }> = {
  آ: { sign: '𐎠', latin: 'ā' },
  ا: { sign: '𐎠', latin: 'a' },
  ب: { sign: '𐎲', latin: 'ba' },
  پ: { sign: '𐎱', latin: 'pa' },
  ت: { sign: '𐎫', latin: 'ta' },
  ث: { sign: '𐎰', latin: 'θa' },
  ج: { sign: '𐎩', latin: 'ja' },
  چ: { sign: '𐎨', latin: 'ca' },
  ح: { sign: '𐏃', latin: 'ha' },
  خ: { sign: '𐎧', latin: 'xa' },
  د: { sign: '𐎭', latin: 'da' },
  ذ: { sign: '𐏀', latin: 'za' },
  ر: { sign: '𐎼', latin: 'ra' },
  ز: { sign: '𐏀', latin: 'za' },
  ژ: { sign: '𐏁', latin: 'ža' },
  س: { sign: '𐎿', latin: 'sa' },
  ش: { sign: '𐏁', latin: 'ša' },
  ص: { sign: '𐎿', latin: 'sa' },
  ض: { sign: '𐏀', latin: 'za' },
  ط: { sign: '𐎫', latin: 'ta' },
  ظ: { sign: '𐏀', latin: 'za' },
  ع: { sign: '𐎠', latin: 'a' },
  غ: { sign: '𐎥', latin: 'ga' },
  ف: { sign: '𐎳', latin: 'fa' },
  ق: { sign: '𐎥', latin: 'ga' },
  ک: { sign: '𐎣', latin: 'ka' },
  گ: { sign: '𐎥', latin: 'ga' },
  ل: { sign: '𐎾', latin: 'la' },
  م: { sign: '𐎶', latin: 'ma' },
  ن: { sign: '𐎴', latin: 'na' },
  و: { sign: '𐎺', latin: 'va' },
  ه: { sign: '𐏃', latin: 'ha' },
  ی: { sign: '𐎹', latin: 'ya' },
}

const CUNEIFORM_VOWEL_PAIR: Record<string, { sign: string; latin: string }> = {
  کو: { sign: '𐎤𐎢', latin: 'ku' },
  گو: { sign: '𐎦𐎢', latin: 'gu' },
  جی: { sign: '𐎪𐎡', latin: 'ji' },
  تو: { sign: '𐎬𐎢', latin: 'tu' },
  دی: { sign: '𐎮𐎡', latin: 'di' },
  دو: { sign: '𐎯𐎢', latin: 'du' },
  نو: { sign: '𐎵𐎢', latin: 'nu' },
  می: { sign: '𐎷𐎡', latin: 'mi' },
  مو: { sign: '𐎸𐎢', latin: 'mu' },
  وی: { sign: '𐎻𐎡', latin: 'vi' },
  رو: { sign: '𐎽𐎢', latin: 'ru' },
}

const PAHLAVI_MAP: Record<string, string> = {
  آ: '𐭠',
  ا: '𐭠',
  ب: '𐭡',
  پ: '𐭯',
  ت: '𐭲',
  ث: '𐭮',
  ج: '𐭰',
  چ: '𐭰',
  ح: '𐭧',
  خ: '𐭧',
  د: '𐭣',
  ذ: '𐭦',
  ر: '𐭫',
  ز: '𐭦',
  ژ: '𐭦',
  س: '𐭮',
  ش: '𐭱',
  ص: '𐭮',
  ض: '𐭦',
  ط: '𐭲',
  ظ: '𐭦',
  ع: '𐭠',
  غ: '𐭢',
  ف: '𐭯',
  ق: '𐭪',
  ک: '𐭪',
  گ: '𐭢',
  ل: '𐭫',
  م: '𐭬',
  ن: '𐭭',
  و: '𐭥',
  ه: '𐭤',
  ی: '𐭩',
}

const AVESTAN_MAP: Record<string, string> = {
  آ: '𐬁',
  ا: '𐬀',
  ب: '𐬠',
  پ: '𐬞',
  ت: '𐬙',
  ث: '𐬚',
  ج: '𐬘',
  چ: '𐬗',
  ح: '𐬵',
  خ: '𐬑',
  د: '𐬛',
  ذ: '𐬜',
  ر: '𐬭',
  ز: '𐬰',
  ژ: '𐬲',
  س: '𐬯',
  ش: '𐬱',
  ص: '𐬯',
  ض: '𐬰',
  ط: '𐬙',
  ظ: '𐬰',
  ع: '𐬀',
  غ: '𐬕',
  ف: '𐬟',
  ق: '𐬔',
  ک: '𐬐',
  گ: '𐬔',
  ل: '𐬭',
  م: '𐬨',
  ن: '𐬥',
  و: '𐬬',
  ه: '𐬵',
  ی: '𐬌',
}

function normalizePersianInput(raw: string): string {
  return raw
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/أ|إ/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/[ً-ٰٟ]/g, '')
    .trim()
    .slice(0, 48)
}

function codePointLabel(str: string): string {
  return [...str]
    .map((ch) => `U+${(ch.codePointAt(0) ?? 0).toString(16).toUpperCase()}`)
    .join(' ')
}

export function transliteratePersian(rawInput: string): TransliterationResult {
  const input = normalizePersianInput(rawInput) || 'ایران'
  const preset = SCRIPT_PRESETS.find((p) => p.persian === input)

  const syllables: SyllableToken[] = []
  let cuneiformBuilt = ''
  const latinParts: string[] = []

  const chars = [...input]
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i]
    if (ch === ' ' || ch === '‌') {
      if (ch === ' ') {
        cuneiformBuilt += ' 𐏐 '
        latinParts.push('·')
        syllables.push({
          persian: 'فاصله',
          latin: 'جداکننده',
          sign: '𐏐',
          unicode: 'U+103D0',
        })
      }
      continue
    }

    const pair = i + 1 < chars.length ? ch + chars[i + 1] : ''
    if (pair && CUNEIFORM_VOWEL_PAIR[pair]) {
      const mapped = CUNEIFORM_VOWEL_PAIR[pair]
      cuneiformBuilt += mapped.sign
      latinParts.push(mapped.latin)
      syllables.push({
        persian: pair,
        latin: mapped.latin,
        sign: mapped.sign,
        unicode: codePointLabel(mapped.sign),
      })
      i++
      continue
    }

    const single = CUNEIFORM_BASE[ch]
    if (single) {
      cuneiformBuilt += single.sign
      latinParts.push(single.latin)
      syllables.push({
        persian: ch,
        latin: single.latin,
        sign: single.sign,
        unicode: codePointLabel(single.sign),
      })
    }
  }

  const pahlavi = chars
    .map((ch) => (ch === ' ' ? '  ' : ch === '‌' ? '' : (PAHLAVI_MAP[ch] ?? '')))
    .join('')
    .trim()

  const avestan = chars
    .map((ch) => (ch === ' ' ? ' ⸱ ' : ch === '‌' ? '' : (AVESTAN_MAP[ch] ?? '')))
    .join('')
    .trim()

  return {
    input,
    cuneiform: preset?.cuneiformOverride?.text ?? (cuneiformBuilt || '𐎠𐎼𐎹𐎠𐎴𐎠𐎶'),
    cuneiformLatin: preset?.cuneiformOverride?.latin ?? latinParts.join('-'),
    cuneiformNote:
      preset?.cuneiformOverride?.note ??
      'خط میخی پارسی باستان یک نظام نیمه‌الفبایی–هجایی با ۳۶ نشانهٔ آوایی است و از چپ به راست نوشته می‌شود؛ واژه‌ها با نشانهٔ 𐏐 از هم جدا می‌شوند.',
    syllables,
    pahlavi: pahlavi || '𐭠𐭩𐭫𐭠𐭭',
    avestan: avestan || '𐬀𐬌𐬭𐬁𐬥',
    kufic: input,
    nastaliq: input,
  }
}

export const SCRIPT_EVOLUTION: readonly ScriptEvolutionStage[] = [
  {
    id: 'elamite',
    period: 'حدود ۲۹۰۰ تا ۵۰۰ پ.م.',
    title: 'خط ایلامی آغازین و میخی ایلامی',
    scriptSample: '𒀀𒈾 𒋗𒍑𒀀𒀭',
    direction: 'ltr',
    description:
      'کهن‌ترین سنت نوشتاری فلات ایران در شوش و انشان؛ نخست به‌صورت خط تصویری–هندسی (ایلامی آغازین) و سپس میخی ایلامی که تا روزگار هخامنشی زبان اداری بایگانی تخت‌جمشید ماند.',
    famousInscription: 'لوح‌های گلی باروی تخت‌جمشید و کتیبه‌های چغازنبیل',
    historicalEvidence:
      'هزاران لوح گلی حسابداری در تخت‌جمشید به خط میخی ایلامی حقوق دقیق کارگران، زنان و مردان را با جیرهٔ جو، شراب و نقره ثبت کرده‌اند.',
    source: 'ریچارد هالاک، لوح‌های باروی تخت‌جمشید (۱۹۶۹)',
  },
  {
    id: 'old-persian',
    period: 'حدود ۵۲۲ تا ۳۳۰ پ.م.',
    title: 'خط میخی پارسی باستان (هخامنشی)',
    scriptSample: '𐎠𐎭𐎶 𐏐 𐎭𐎠𐎼𐎹𐎺𐎢𐏁',
    direction: 'ltr',
    description:
      'خطی ابداعی و منظم با ۳۶ نشانهٔ آوایی و چند اندیشه‌نگاشت که به فرمان داریوش بزرگ برای سنگ‌نبشته‌های شاهی طراحی شد و بسیار ساده‌تر از میخی بابلی بود.',
    famousInscription: 'سنگ‌نبشتهٔ بیستون، کتیبهٔ پاسارگاد و کاخ آپادانای شوش',
    historicalEvidence:
      'داریوش در بند ۷۰ بیستون تصریح می‌کند که این «آریایی‌نگاری» را که پیش‌تر نبوده بر لوح و چرم نوشت و به سراسر کشور فرستاد.',
    source: 'رولاند جی. کنت، پارسی باستان: دستور، متون و واژه‌نامه (۱۹۵۳)',
  },
  {
    id: 'aramaic-parthian',
    period: 'حدود ۵۰۰ پ.م. تا ۲۲۴ م.',
    title: 'آرامی رسمی و پهلوی اشکانی',
    scriptSample: '𐭀𐭓𐭔𐭊',
    direction: 'rtl',
    description:
      'خط آرامی به‌سبب چابکی نگارش روی پوست و پاپیروس زبان دیوانی شاهنشاهی شد و پس از آن الفبای پهلوی اشکانی (پارتی) برای سکه‌ها، سفال‌نوشته‌های نسا و کتیبه‌ها از دل آن رویید.',
    famousInscription: 'سفال‌نوشته‌های انبارهای شراب نسا و کتیبهٔ دو زبانهٔ حاجی‌آباد',
    historicalEvidence:
      'بیش از دو هزار سفال‌نوشته در نسا (ترکمنستان امروز) نظام مالیات و نگهداری محصولات کشاورزی دوران اشکانی را با خط پارتی نشان می‌دهد.',
    source: 'پرودس اکتور شروو، مقدمه‌ای بر زبان‌های ایرانی میانه',
  },
  {
    id: 'pahlavi',
    period: '۲۲۴ تا ۶۵۱ م. (و سده‌های نخست اسلامی)',
    title: 'پهلوی کتیبه‌ای و کتابی ساسانی',
    scriptSample: '𐭠𐭩𐭫𐭠𐭭𐭱𐭲𐭫',
    direction: 'rtl',
    description:
      'خط رسمی دربار ساسانی با ۱۹ نشانه در کتیبه‌های سنگی (و صورت پیوستهٔ کتابی در رساله‌ها) که نام «ایران‌شهر» (𐭠𐭩𐭫𐭠𐭭𐭱𐭲𐭫) نخستین بار در آن به شکل رسمی بر سنگ و سکه نقش بست.',
    famousInscription: 'کتیبهٔ شاپور یکم در کعبهٔ زردشت و کتیبه‌های نقش رستم',
    historicalEvidence:
      'در کعبهٔ زردشت، شاپور یکم فهرست استان‌های ایران‌شهر را به سه زبان پارسی میانه (پهلوی)، پارتی و یونانی ثبت کرده است.',
    source: 'تورج دریایی، شاهنشاهی ساسانی (۲۰۰۹)',
  },
  {
    id: 'avestan',
    period: 'سدهٔ چهارم تا ششم میلادی',
    title: 'خط اوستایی (دین‌دبیره)',
    scriptSample: '𐬀𐬴𐬆𐬨 𐬬𐬊𐬵𐬎',
    direction: 'rtl',
    description:
      'دقیق‌ترین الفبای آوایی دنیای باستان با بیش از ۵۰ نشانه که در دوران ساسانی از خط پهلوی گسترش یافت تا تمام واکه‌های کوتاه و بلند و ظرافت‌های تلفظ گاهان و اوستا بی‌کم‌وکاست حفظ شود.',
    famousInscription: 'کهن‌ترین دست‌نویس‌های اوستا و یسنا',
    historicalEvidence:
      'دقت آوایی دین‌دبیره چنان بالاست که زبان‌شناسان امروز از روی آن ساختار آوایی ایرانی باستان را بازسازی می‌کنند.',
    source: 'کارل هافمن و برنهارت فورسمن، دستور زبان اوستایی',
  },
  {
    id: 'persian-nastaliq',
    period: 'سدهٔ سوم هجری تا امروز',
    title: 'خط فارسی، کوفی ایرانی و نستعلیق',
    scriptSample: 'توانا بود هر که دانا بود',
    direction: 'rtl',
    description:
      'ایرانیان با افزودن چهار حرف «پ، چ، ژ، گ» و آفرینش سبک‌های کوفی ایرانی، تعلیق و سپس نستعلیق (در سدهٔ هشتم هجری توسط میرعلی تبریزی)، خط فارسی را به یکی از زیباترین هنرهای بصری جهان بدل کردند.',
    famousInscription: 'شاهنامهٔ بایسنقری، کتیبه‌های مسجد شیخ لطف‌الله و دیوان‌های کهن',
    historicalEvidence:
      'از نخستین سده‌های شعر فارسی دری (رودکی و فردوسی)، خط فارسی پیوند میان خراسان، فارس، آذربایجان و هندوستان را برای بیش از هزار سال زنده نگه داشت.',
    source: 'محمدتقی بهار، سبک‌شناسی؛ و دانشنامهٔ ایرانیکا (مدخل Calligraphy)',
  },
] as const
