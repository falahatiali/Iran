/* Shared types, constants, labels, and validation helpers for Admin Email Campaigns Studio.
 * Safe to import from both client components and server code. */

export const CAMPAIGN_TEMPLATES = [
  'hafez-fal',
  'week-in-history',
  'winback-passport',
  'poetry-spotlight',
  'welcome-tour',
  'feature-spotlight',
] as const
export type CampaignTemplateId = (typeof CAMPAIGN_TEMPLATES)[number]

export const CAMPAIGN_FORMATS = ['classic-gold', 'editorial-light', 'minimal-poetry'] as const
export type CampaignFormat = (typeof CAMPAIGN_FORMATS)[number]

export const CAMPAIGN_SEGMENTS = [
  'all_verified',
  'inactive_7d',
  'inactive_14d',
  'inactive_30d',
  'new_7d',
  'subscribers',
] as const
export type CampaignSegment = (typeof CAMPAIGN_SEGMENTS)[number]

export const CAMPAIGN_SCHEDULES = ['manual', 'weekly', 'biweekly', 'daily_check'] as const
export type CampaignScheduleKind = (typeof CAMPAIGN_SCHEDULES)[number]

export const CAMPAIGN_TIMEZONES = ['Asia/Tehran', 'Europe/Berlin'] as const
export type CampaignTimezone = (typeof CAMPAIGN_TIMEZONES)[number]

export interface CampaignOptions {
  /** Optional explicit Hafez ghazal number (1..495); null or omitted picks automatically by week. */
  hafezGhazal?: number | null
  /** For poetry-spotlight: alternate automatically by week, or pin to Masnavi or Saadi. */
  poetrySource?: 'auto' | 'masnavi' | 'saadi'
  /** For winback-passport: which curated landmark to highlight. */
  winbackHighlight?: 'cylinder' | 'monuments'
  /** For feature-spotlight: pin a specific slug from src/data/whatsNew.ts, or null/empty for automatic weekly rotation. */
  featureSlug?: string | null
}

export interface EmailCampaign {
  id: number
  slug: string
  title: string
  templateId: CampaignTemplateId
  format: CampaignFormat
  enabled: boolean
  subject: string
  intro: string
  footerNote: string
  ctaLabel: string
  ctaUrl: string
  segment: CampaignSegment
  scheduleKind: CampaignScheduleKind
  scheduleWeekday: number
  scheduleHour: number
  scheduleTimezone: CampaignTimezone
  minDaysBetweenSends: number
  options: CampaignOptions
  lastRunAt: number | null
  createdAt: number
  updatedAt: number
}

export interface CampaignUpdateInput {
  id: number
  title: string
  templateId: CampaignTemplateId
  format: CampaignFormat
  enabled: boolean
  subject: string
  intro: string
  footerNote: string
  ctaLabel: string
  ctaUrl: string
  segment: CampaignSegment
  scheduleKind: CampaignScheduleKind
  scheduleWeekday: number
  scheduleHour: number
  scheduleTimezone: CampaignTimezone
  minDaysBetweenSends: number
  options: CampaignOptions
}

export interface CampaignRun {
  id: number
  campaignId: number
  campaignTitle: string
  triggerKind: 'manual' | 'scheduled'
  status: 'completed' | 'partial' | 'failed'
  eligibleCount: number
  sentCount: number
  failedCount: number
  skippedCount: number
  startedAt: number
  finishedAt: number | null
  errorSummary: string | null
}

export interface CampaignPreview {
  subject: string
  preheader: string
  html: string
  text: string
  contentNote: string
}

export interface AdminCampaignsDashboard {
  campaigns: EmailCampaign[]
  segmentCounts: Record<CampaignSegment, number>
  recentRuns: CampaignRun[]
  unsubscribedCount: number
  mailConfigured: boolean
  mailTransport: string
}

export const TEMPLATE_META: Record<CampaignTemplateId, { label: string; summary: string; defaultCta: string; defaultUrl: string }> = {
  'hafez-fal': {
    label: 'فال حافظ هفتگی',
    summary: 'غزلی از دیوان حافظ با ابیات برگزیده، معنی هر بیت و اشارهٔ فال با لینک مستقیم به کتاب‌خوان.',
    defaultCta: 'خواندن غزل کامل در کتاب‌خوان',
    defaultUrl: '/library/hafez',
  },
  'week-in-history': {
    label: 'این هفته در تاریخ ایران + چیستان',
    summary: 'رویدادهای مستند تاریخی این هفته به همراه سرنخ نخست چیستان روز برای گرفتن مُهر گذرنامه.',
    defaultCta: 'پاسخ به چیستان و دیدن امروز در تاریخ',
    defaultUrl: '/today',
  },
  'winback-passport': {
    label: 'دلتنگتیم: ادامهٔ سفر در گذرنامهٔ تاریخ',
    summary: 'ایمیل بازگشت شخصی‌سازی‌شده با نام خواننده، شمار مُهرهای گذرنامه و دعوت به منشور کوروش یا بناهای سه‌بعدی.',
    defaultCta: 'ادامهٔ گذرنامهٔ تاریخ',
    defaultUrl: '/me',
  },
  'poetry-spotlight': {
    label: 'یک حکایت از مثنوی یا غزلی از سعدی',
    summary: 'گزیده‌ای از مثنوی معنوی یا غزلیات سعدی همراه با معنی بیت‌به‌بیت و لینک به کتاب‌خوان فوکوس.',
    defaultCta: 'ادامهٔ خواندن در کتاب‌خوان فوکوس',
    defaultUrl: '/library',
  },
  'welcome-tour': {
    label: 'گشت ۵دقیقه‌ای در تاریخ ایران',
    summary: 'معرفی گرم بخش‌های ویژهٔ سایت: منشور کوروش، بناهای سه‌بعدی، آزمون چهرهٔ تاریخی و کتابخانهٔ ادب فارسی.',
    defaultCta: 'آغاز گشت در تاریخ ایران',
    defaultUrl: '/explore',
  },
  'feature-spotlight': {
    label: 'این بخش سایت را دیدی؟',
    summary: 'معرفی یکی از بخش‌های تازه یا کمتر دیده‌شدهٔ تاریخ ایران (با چرخش خودکار هفتگی یا انتخاب دستی) همراه با ویژگی‌ها و پیوند مستقیم.',
    defaultCta: 'مشاهدهٔ این بخش در سایت',
    defaultUrl: '/whats-new',
  },
}

export const FORMAT_META: Record<CampaignFormat, { label: string; hint: string }> = {
  'classic-gold': { label: 'کلاسیک زرین', hint: 'سربرگ سرمه‌ای و طلایی با کادر اصیل ایرانی' },
  'editorial-light': { label: 'مجله‌ای روشن', hint: 'پس‌زمینهٔ سفید و چیدمان سرمقاله‌ای خوانا' },
  'minimal-poetry': { label: 'شعرگونه و مینیمال', hint: 'فضای خلوت و متمرکز بر ابیات و متن' },
}

export const SEGMENT_META: Record<CampaignSegment, { label: string; hint: string }> = {
  all_verified: { label: 'همهٔ کاربران با ایمیل تأییدشده', hint: 'همهٔ حساب‌های فعال با ایمیل واقعی و تأییدشده' },
  inactive_7d: { label: 'غیرفعال بیش از ۷ روز', hint: 'کاربران تأییدشده بدون ورود در ۷ روز گذشته' },
  inactive_14d: { label: 'غیرفعال بیش از ۱۴ روز', hint: 'کاربران تأییدشده بدون ورود در ۱۴ روز گذشته' },
  inactive_30d: { label: 'غیرفعال بیش از ۳۰ روز', hint: 'کاربران تأییدشده بدون ورود در ۳۰ روز گذشته' },
  new_7d: { label: 'اعضای تازه (۷ روز اخیر)', hint: 'کاربران تأییدشده که در ۷ روز اخیر عضو شده‌اند' },
  subscribers: { label: 'مشترکان ایمیل یادآوری‌ها', hint: 'نشانی‌های تأییدشده در فهرست یادآوری و خبرنامه' },
}

export const SCHEDULE_META: Record<CampaignScheduleKind, { label: string; hint: string }> = {
  manual: { label: 'فقط ارسال دستی', hint: 'تنها زمانی که خودتان دکمهٔ ارسال را بزنید فرستاده می‌شود' },
  weekly: { label: 'هفتگی', hint: 'هفته‌ای یک بار در روز و ساعت انتخابی' },
  biweekly: { label: 'دو هفته یک‌بار', hint: 'هر چهارده روز یک بار در روز و ساعت انتخابی' },
  daily_check: { label: 'بررسی روزانه (خودکار)', hint: 'هر روز در ساعت انتخابی برای اعضای تازه یا غیرفعال بررسی می‌شود' },
}

/** Persian weekdays ordered Saturday..Friday, using JS Date.getDay() values (0=Sun..6=Sat). */
export const PERSIAN_WEEKDAYS: { value: number; label: string }[] = [
  { value: 6, label: 'شنبه' },
  { value: 0, label: 'یکشنبه' },
  { value: 1, label: 'دوشنبه' },
  { value: 2, label: 'سه‌شنبه' },
  { value: 3, label: 'چهارشنبه' },
  { value: 4, label: 'پنج‌شنبه' },
  { value: 5, label: 'جمعه' },
]

export const TIMEZONE_LABEL: Record<CampaignTimezone, string> = {
  'Asia/Tehran': 'وقت تهران',
  'Europe/Berlin': 'وقت برلین',
}

export const SUBJECT_TOKENS: { token: string; label: string }[] = [
  { token: '{{name}}', label: 'نام خواننده' },
  { token: '{{week}}', label: 'هفتهٔ جاری' },
  { token: '{{ghazal}}', label: 'شمارهٔ غزل' },
  { token: '{{stamps}}', label: 'شمار مُهرها' },
]

export const isCampaignTemplate = (x: unknown): x is CampaignTemplateId =>
  typeof x === 'string' && (CAMPAIGN_TEMPLATES as readonly string[]).includes(x)

export const isCampaignFormat = (x: unknown): x is CampaignFormat =>
  typeof x === 'string' && (CAMPAIGN_FORMATS as readonly string[]).includes(x)

export const isCampaignSegment = (x: unknown): x is CampaignSegment =>
  typeof x === 'string' && (CAMPAIGN_SEGMENTS as readonly string[]).includes(x)

export const isCampaignSchedule = (x: unknown): x is CampaignScheduleKind =>
  typeof x === 'string' && (CAMPAIGN_SCHEDULES as readonly string[]).includes(x)

export const isCampaignTimezone = (x: unknown): x is CampaignTimezone =>
  typeof x === 'string' && (CAMPAIGN_TIMEZONES as readonly string[]).includes(x)
