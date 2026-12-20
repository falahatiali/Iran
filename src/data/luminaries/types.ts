export type LuminaryCategory =
  | 'math-astronomy'
  | 'medicine-chemistry'
  | 'philosophy'
  | 'literature'
  | 'history-statecraft'
  | 'arts-architecture'

export type LuminaryEra =
  | 'ancient'
  | 'golden-age'
  | 'ilkhanid-timurid'
  | 'safavid'
  | 'qajar-constitutional'
  | 'modern'

export type DateCertainty = 'exact' | 'approximate' | 'disputed'

export interface LuminaryAchievement {
  title: string
  year?: string
  detail: string
}

export interface LuminaryWork {
  title: string
  note: string
}

export interface LuminaryRelatedRoute {
  path: string
  label: string
}

export interface Luminary {
  slug: string
  name: string
  fullName: string
  enName: string
  epithet: string
  birthYear: number
  deathYear: number
  birthDisplay: string
  deathDisplay: string
  dateCertainty: DateCertainty
  category: LuminaryCategory
  disciplines: readonly string[]
  era: LuminaryEra
  dynastySlug?: string
  birthCity: string
  citiesLived: readonly string[]
  tagline: string
  biography: {
    earlyLife: string
    careerAndJourneys: string
    turningPoints: string
    globalLegacy: string
  }
  achievements: readonly LuminaryAchievement[]
  famousWorks: readonly LuminaryWork[]
  famousQuote?: {
    text: string
    source: string
  }
  framing: {
    historicalEvidence: string
    philosophicalReading: string
    todayMeaning: string
  }
  sources: readonly string[]
  relatedRoutes?: readonly LuminaryRelatedRoute[]
  image?: string
  imageCaption?: string
  imageCredit?: string
  imageLicense?: string
}

export interface CategoryMeta {
  id: LuminaryCategory
  label: string
  shortLabel: string
  description: string
  accent: string
  badgeClass: string
}

export const LUMINARY_CATEGORIES: readonly CategoryMeta[] = [
  {
    id: 'math-astronomy',
    label: 'ریاضی و نجوم',
    shortLabel: 'ریاضی و نجوم',
    description: 'بنیان‌گذاران جبر، مثلثات، رصدخانه‌های بزرگ و هندسهٔ نوین',
    accent: '#38bdf8',
    badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-400/30',
  },
  {
    id: 'medicine-chemistry',
    label: 'پزشکی، کیمیا و فیزیک',
    shortLabel: 'پزشکی و علوم تجربی',
    description: 'پزشکان، آزمایشگران و دانشمندان علوم تجربی از ری و بخارا تا دانشگاه تهران',
    accent: '#34d399',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
  },
  {
    id: 'philosophy',
    label: 'فلسفه و اندیشه',
    shortLabel: 'فلسفه و اندیشه',
    description: 'فیلسوفان، حکیمان و اندیشمندان خردگرا، اشراقی و متعالیه',
    accent: '#c084fc',
    badgeClass: 'bg-purple-500/15 text-purple-300 border-purple-400/30',
  },
  {
    id: 'literature',
    label: 'شعر و ادب',
    shortLabel: 'شعر و ادب',
    description: 'سرایندگان و نویسندگانی که زبان فارسی را به حافظهٔ زندهٔ جهان پیوند زدند',
    accent: '#fbbf24',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
  },
  {
    id: 'history-statecraft',
    label: 'تاریخ، جغرافیا و کشورداری',
    shortLabel: 'تاریخ و کشورداری',
    description: 'مورخان بزرگ، مترجمان بنیادین و دولتمردان اصلاح‌گر ایران',
    accent: '#fb7185',
    badgeClass: 'bg-rose-500/15 text-rose-300 border-rose-400/30',
  },
  {
    id: 'arts-architecture',
    label: 'هنر، موسیقی و معماری',
    shortLabel: 'هنر و معماری',
    description: 'موسیقی‌دانان، نگارگران، نقاشان و معماران ماندگار فرهنگ ایران',
    accent: '#2dd4bf',
    badgeClass: 'bg-teal-500/15 text-teal-300 border-teal-400/30',
  },
] as const

export const CATEGORY_MAP: Record<LuminaryCategory, CategoryMeta> = Object.fromEntries(
  LUMINARY_CATEGORIES.map((c) => [c.id, c]),
) as Record<LuminaryCategory, CategoryMeta>

export interface EraMeta {
  id: LuminaryEra
  label: string
  span: string
}

export const LUMINARY_ERAS: readonly EraMeta[] = [
  { id: 'ancient', label: 'ایران باستان و ساسانی', span: 'پیش از ۶۵۱ میلادی' },
  { id: 'golden-age', label: 'عصر زرین دانش و ادب', span: '۶۵۱ تا ۱۲۲۰ میلادی' },
  { id: 'ilkhanid-timurid', label: 'دورهٔ ایلخانی و تیموری', span: '۱۲۲۰ تا ۱۵۰۱ میلادی' },
  { id: 'safavid', label: 'دورهٔ صفوی', span: '۱۵۰۱ تا ۱۷۳۶ میلادی' },
  { id: 'qajar-constitutional', label: 'دورهٔ قاجار و مشروطه', span: '۱۷۹۶ تا ۱۹۲۵ میلادی' },
  { id: 'modern', label: 'ایران معاصر', span: '۱۹۲۵ میلادی تا امروز' },
] as const

export const ERA_MAP: Record<LuminaryEra, EraMeta> = Object.fromEntries(
  LUMINARY_ERAS.map((e) => [e.id, e]),
) as Record<LuminaryEra, EraMeta>

export const CERTAINTY_META: Record<DateCertainty, { label: string; hint: string; badgeClass: string }> = {
  exact: {
    label: 'تاریخ مستند',
    hint: 'سال تولد و درگذشت در منابع معتبر با دقت بالا ثبت شده است.',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
  },
  approximate: {
    label: 'تاریخ تقریبی',
    hint: 'دست‌کم یکی از سال‌های تولد یا درگذشت بر پایهٔ برآورد مورخان است.',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
  },
  disputed: {
    label: 'مورد اختلاف مورخان',
    hint: 'در منابع کهن و پژوهش‌های جدید دربارهٔ سال دقیق تولد یا درگذشت اختلاف نظر وجود دارد.',
    badgeClass: 'bg-rose-500/15 text-rose-300 border-rose-400/30',
  },
}

export interface ContemporaryMatch {
  luminary: Luminary
  overlapStart: number
  overlapEnd: number
  overlapYears: number
}

export function computeContemporaries(target: Luminary, all: readonly Luminary[]): ContemporaryMatch[] {
  const matches: ContemporaryMatch[] = []
  for (const other of all) {
    if (other.slug === target.slug) continue
    const overlapStart = Math.max(target.birthYear, other.birthYear)
    const overlapEnd = Math.min(target.deathYear, other.deathYear)
    const overlapYears = overlapEnd - overlapStart
    if (overlapYears >= 1) {
      matches.push({ luminary: other, overlapStart, overlapEnd, overlapYears })
    }
  }
  return matches.sort((a, b) => b.overlapYears - a.overlapYears || a.luminary.birthYear - b.luminary.birthYear)
}

export function luminaryMetaDescription(lum: Luminary): string {
  const cat = CATEGORY_MAP[lum.category].shortLabel
  const base = `زندگینامه، دستاوردها، آثار و هم‌عصران ${lum.name} (${lum.epithet}) از چهره‌های ماندگار ${cat} ایران در ${lum.birthCity} همراه با منابع تاریخی.`
  if (base.length >= 120 && base.length <= 155) return base
  if (base.length < 120) {
    const expanded = `زندگینامهٔ کامل، دستاوردها، آثار ماندگار و هم‌عصران ${lum.name} (${lum.epithet}) از بزرگان ${cat} تاریخ ایران، زادگاه ${lum.birthCity} همراه با اسناد معتبر.`
    if (expanded.length <= 155) return expanded
    return expanded.slice(0, 152).replace(/\s+\S*$/, '') + '.'
  }
  const compact = `زندگینامه، دستاوردها، آثار و هم‌عصران ${lum.name}، از چهره‌های بزرگ ${cat} تاریخ ایران در ${lum.birthCity} همراه با شواهد و منابع معتبر.`
  if (compact.length >= 120 && compact.length <= 155) return compact
  if (compact.length > 155) {
    const shorter = `زندگینامه، آثار، دستاوردها و هم‌عصران ${lum.name}، از بزرگان ${cat} ایران در ${lum.birthCity} با شواهد تاریخی و منابع معتبر.`
    return shorter
  }
  return compact
}
