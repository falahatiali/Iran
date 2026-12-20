/* Core service for Admin Email Campaigns Studio:
 * - Seeds 5 dynamic default campaigns (ALL disabled by default)
 * - Audience segmentation strictly excluding synthetic *.iiraan.local emails, blocked users, unverified users, and unsubscribes
 * - Cooldown deduplication via campaign_deliveries
 * - Live preview, test send ([آزمایشی]), manual & scheduled runs, and one-click signed unsubscribes */
import { isPlaceholderEmail } from '../../lib/accountEmail'
import {
  CAMPAIGN_SEGMENTS,
  isCampaignFormat,
  isCampaignSchedule,
  isCampaignSegment,
  isCampaignTemplate,
  isCampaignTimezone,
  type AdminCampaignsDashboard,
  type CampaignOptions,
  type CampaignPreview,
  type CampaignRun,
  type CampaignSegment,
  type CampaignTimezone,
  type CampaignUpdateInput,
  type EmailCampaign,
} from '../../lib/campaigns'
import { AppError } from '../comments/errors'
import type { Mailer } from '../comments/mailer'
import { cleanLine, cleanText, normalizeEmail } from '../comments/sanitize'
import type { Store } from '../comments/storage/sqlite/client'
import { renderCampaignEmail } from './render'
import { unsubscribeUrl, verifyUnsubscribeToken } from './tokens'

const DAY_MS = 86_400_000
const HOUR_MS = 3_600_000

export interface CampaignRecipient {
  email: string
  userId: number | null
  displayName: string | null
  stampCount: number
}

interface CampaignRow {
  id: number
  slug: string
  title: string
  template_id: string
  format: string
  enabled: number
  subject: string
  intro: string
  footer_note: string
  cta_label: string
  cta_url: string
  segment: string
  schedule_kind: string
  schedule_weekday: number
  schedule_hour: number
  schedule_timezone: string
  min_days_between_sends: number
  options_json: string
  last_run_at: number | null
  created_at: number
  updated_at: number
}

interface RunRow {
  id: number
  campaign_id: number
  campaign_title: string
  trigger_kind: 'manual' | 'scheduled'
  status: 'completed' | 'partial' | 'failed'
  eligible_count: number
  sent_count: number
  failed_count: number
  skipped_count: number
  started_at: number
  finished_at: number | null
  error_summary: string | null
}

type DefaultSeed = Omit<EmailCampaign, 'id' | 'lastRunAt' | 'createdAt' | 'updatedAt'>

export const DEFAULT_CAMPAIGNS: readonly DefaultSeed[] = [
  {
    slug: 'hafez-fal',
    title: 'فال حافظ هفتگی',
    templateId: 'hafez-fal',
    format: 'classic-gold',
    enabled: false,
    subject: 'فال حافظ {{week}} — غزل شمارهٔ {{ghazal}}',
    intro: 'هفته را با غزلی از دیوان حافظ و معنی بیت‌به‌بیت آن آغاز کنید.',
    footerNote: 'هر هفته یک غزل تازه از دیوان حافظ برای شما برگزیده می‌شود.',
    ctaLabel: 'خواندن غزل کامل در کتاب‌خوان',
    ctaUrl: '',
    segment: 'all_verified',
    scheduleKind: 'weekly',
    scheduleWeekday: 5, // جمعه
    scheduleHour: 9,
    scheduleTimezone: 'Asia/Tehran',
    minDaysBetweenSends: 7,
    options: { hafezGhazal: null },
  },
  {
    slug: 'week-in-history',
    title: 'این هفته در تاریخ ایران + چیستان',
    templateId: 'week-in-history',
    format: 'editorial-light',
    enabled: false,
    subject: 'این هفته در تاریخ ایران ({{week}}) + چیستان امروز',
    intro: 'چند رویداد مستند تاریخی از همین روزها را مرور کنید و شانس خود را در چیستان امروز بیازمایید.',
    footerNote: 'با حل چیستان روز، مُهر تازه در گذرنامهٔ تاریخ شما ثبت می‌شود.',
    ctaLabel: 'پاسخ به چیستان و دیدن امروز در تاریخ',
    ctaUrl: '/today',
    segment: 'all_verified',
    scheduleKind: 'weekly',
    scheduleWeekday: 6, // شنبه
    scheduleHour: 10,
    scheduleTimezone: 'Asia/Tehran',
    minDaysBetweenSends: 7,
    options: {},
  },
  {
    slug: 'winback-passport',
    title: 'دلتنگتیم: ادامهٔ سفر در گذرنامهٔ تاریخ',
    templateId: 'winback-passport',
    format: 'classic-gold',
    enabled: false,
    subject: '{{name}} عزیز، ادامهٔ گذرنامهٔ تاریخ ایران منتظر شماست',
    intro: 'مدتی است سری به تاریخ ایران نزده‌اید؛ دودمان‌ها و داستان‌های تازه در انتظار شما هستند.',
    footerNote: '',
    ctaLabel: 'ادامهٔ گذرنامهٔ تاریخ',
    ctaUrl: '/me',
    segment: 'inactive_14d',
    scheduleKind: 'daily_check',
    scheduleWeekday: 1,
    scheduleHour: 18,
    scheduleTimezone: 'Asia/Tehran',
    minDaysBetweenSends: 30,
    options: { winbackHighlight: 'cylinder' },
  },
  {
    slug: 'poetry-spotlight',
    title: 'یک حکایت از مثنوی یا غزلی از سعدی',
    templateId: 'poetry-spotlight',
    format: 'minimal-poetry',
    enabled: false,
    subject: 'دقیقه‌ای با ادب فارسی در {{week}}',
    intro: 'در شلوغی هفته، چند بیت ناب از مثنوی معنوی یا غزلیات سعدی همراه با معنی روشن بخوانید.',
    footerNote: 'در کتابخانهٔ تاریخ ایران می‌توانید شعرها را در حالت کتاب‌خوان فوکوس دنبال کنید.',
    ctaLabel: 'ادامهٔ خواندن در کتاب‌خوان فوکوس',
    ctaUrl: '',
    segment: 'all_verified',
    scheduleKind: 'biweekly',
    scheduleWeekday: 2, // سه‌شنبه
    scheduleHour: 20,
    scheduleTimezone: 'Asia/Tehran',
    minDaysBetweenSends: 14,
    options: { poetrySource: 'auto' },
  },
  {
    slug: 'welcome-tour',
    title: 'گشت ۵دقیقه‌ای در تاریخ ایران',
    templateId: 'welcome-tour',
    format: 'editorial-light',
    enabled: false,
    subject: 'خوش آمدید {{name}} عزیز — گشت ۵دقیقه‌ای در تاریخ ایران',
    intro: 'از همراهی شما خرسندیم. این چهار ایستگاه بهترین نقطه برای شروع آشنایی با بخش‌های ویژهٔ سایت است.',
    footerNote: 'همیشه می‌توانید با یک کلیک هر زمان که خواستید از صفحهٔ پروفایل یا پایین این نامه اشتراک ایمیل را تغییر دهید.',
    ctaLabel: 'آغاز گشت در تاریخ ایران',
    ctaUrl: '/explore',
    segment: 'new_7d',
    scheduleKind: 'daily_check',
    scheduleWeekday: 6,
    scheduleHour: 11,
    scheduleTimezone: 'Asia/Tehran',
    minDaysBetweenSends: 30,
    options: {},
  },
  {
    slug: 'feature-spotlight',
    title: 'این بخش سایت را دیدی؟',
    templateId: 'feature-spotlight',
    format: 'classic-gold',
    enabled: false,
    subject: 'این بخش تاریخ ایران را دیدی؟ — پیشنهاد ویژهٔ {{week}}',
    intro: 'در تاریخ ایران بخش‌های تعاملی و خواندنی بسیاری هست که شاید میان ده‌ها صفحه از چشمتان دور مانده باشد. پیشنهاد ۳دقیقه‌ای این هفته را ببینید.',
    footerNote: 'همهٔ بخش‌های تازهٔ سایت را می‌توانید به ترتیب تاریخ در صفحهٔ «تازه‌های تاریخ ایران» ببینید.',
    ctaLabel: '',
    ctaUrl: '',
    segment: 'all_verified',
    scheduleKind: 'weekly',
    scheduleWeekday: 3, // چهارشنبه
    scheduleHour: 18,
    scheduleTimezone: 'Asia/Tehran',
    minDaysBetweenSends: 7,
    options: { featureSlug: null },
  },
]

function parseOptions(raw: string): CampaignOptions {
  try {
    const parsed = JSON.parse(raw) as CampaignOptions
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function rowToCampaign(r: CampaignRow): EmailCampaign {
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    templateId: isCampaignTemplate(r.template_id) ? r.template_id : 'hafez-fal',
    format: isCampaignFormat(r.format) ? r.format : 'classic-gold',
    enabled: Boolean(r.enabled),
    subject: r.subject,
    intro: r.intro,
    footerNote: r.footer_note,
    ctaLabel: r.cta_label,
    ctaUrl: r.cta_url,
    segment: isCampaignSegment(r.segment) ? r.segment : 'all_verified',
    scheduleKind: isCampaignSchedule(r.schedule_kind) ? r.schedule_kind : 'manual',
    scheduleWeekday: r.schedule_weekday,
    scheduleHour: r.schedule_hour,
    scheduleTimezone: isCampaignTimezone(r.schedule_timezone) ? r.schedule_timezone : 'Asia/Tehran',
    minDaysBetweenSends: r.min_days_between_sends,
    options: parseOptions(r.options_json),
    lastRunAt: r.last_run_at,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  }
}

const WEEKDAY_MAP: Record<string, number> = {
  Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6,
}

function localClock(now: Date, timeZone: CampaignTimezone): { weekday: number; hour: number } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
    hour: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now)
  const wd = parts.find((p) => p.type === 'weekday')?.value ?? 'Sun'
  const hr = Number(parts.find((p) => p.type === 'hour')?.value ?? '0')
  return { weekday: WEEKDAY_MAP[wd] ?? 0, hour: Number.isFinite(hr) ? hr : 0 }
}

/** Pure schedule due-check so scheduled ticks and unit tests share one exact rule. */
export function isCampaignDue(campaign: EmailCampaign, now: Date = new Date()): boolean {
  if (!campaign.enabled) return false
  if (campaign.scheduleKind === 'manual') return false

  const nowMs = now.getTime()
  const { weekday, hour } = localClock(now, campaign.scheduleTimezone)

  if (campaign.scheduleKind === 'daily_check') {
    if (hour < campaign.scheduleHour) return false
    if (campaign.lastRunAt != null && nowMs - campaign.lastRunAt < 20 * HOUR_MS) return false
    return true
  }

  if (weekday !== campaign.scheduleWeekday) return false
  if (hour < campaign.scheduleHour) return false

  const minGapDays = campaign.scheduleKind === 'biweekly' ? 13 : 6
  if (campaign.lastRunAt != null && nowMs - campaign.lastRunAt < minGapDays * DAY_MS) return false
  return true
}

export interface CampaignServiceDeps {
  store: Store
  mailer: Mailer
  siteUrl: string
  secret: string
  now?: () => Date
}

export interface CampaignService {
  ensureSeeded(): Promise<void>
  listCampaigns(): Promise<EmailCampaign[]>
  getCampaign(id: number): Promise<EmailCampaign | null>
  saveCampaign(input: CampaignUpdateInput): Promise<EmailCampaign>
  segmentRecipients(segment: CampaignSegment, now?: Date): Promise<CampaignRecipient[]>
  segmentCounts(now?: Date): Promise<Record<CampaignSegment, number>>
  dashboard(now?: Date): Promise<AdminCampaignsDashboard>
  preview(campaign: EmailCampaign, sample?: { name?: string; stampCount?: number; now?: Date }): CampaignPreview
  sendTest(campaignId: number, toEmail: string, adminName?: string | null): Promise<{ to: string; subject: string }>
  runCampaign(campaignId: number, triggerKind: 'manual' | 'scheduled', now?: Date): Promise<CampaignRun>
  runDueCampaigns(now?: Date): Promise<CampaignRun[]>
  unsubscribeByToken(token: string, reason?: string): Promise<{ ok: boolean; email?: string }>
  isUnsubscribed(email: string): Promise<boolean>
}

export function createCampaignService(deps: CampaignServiceDeps): CampaignService {
  const { store, mailer, siteUrl, secret } = deps
  const clock = () => (deps.now ? deps.now() : new Date())

  async function ensureSeeded(): Promise<void> {
    const now = clock().getTime()
    for (const seed of DEFAULT_CAMPAIGNS) {
      await store.run(
        `INSERT OR IGNORE INTO email_campaigns (
          slug, title, template_id, format, enabled, subject, intro, footer_note, cta_label, cta_url,
          segment, schedule_kind, schedule_weekday, schedule_hour, schedule_timezone,
          min_days_between_sends, options_json, last_run_at, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?)`,
        [
          seed.slug,
          seed.title,
          seed.templateId,
          seed.format,
          seed.enabled ? 1 : 0,
          seed.subject,
          seed.intro,
          seed.footerNote,
          seed.ctaLabel,
          seed.ctaUrl,
          seed.segment,
          seed.scheduleKind,
          seed.scheduleWeekday,
          seed.scheduleHour,
          seed.scheduleTimezone,
          seed.minDaysBetweenSends,
          JSON.stringify(seed.options),
          now,
          now,
        ],
      )
    }
  }

  async function listCampaigns(): Promise<EmailCampaign[]> {
    await ensureSeeded()
    const rows = await store.all<CampaignRow>('SELECT * FROM email_campaigns ORDER BY id ASC')
    return rows.map(rowToCampaign)
  }

  async function getCampaign(id: number): Promise<EmailCampaign | null> {
    await ensureSeeded()
    const row = await store.get<CampaignRow>('SELECT * FROM email_campaigns WHERE id = ?', [id])
    return row ? rowToCampaign(row) : null
  }

  async function saveCampaign(input: CampaignUpdateInput): Promise<EmailCampaign> {
    await ensureSeeded()
    const existing = await getCampaign(input.id)
    if (!existing) throw new AppError('not_found')

    const title = cleanLine(input.title, 120)
    const subject = cleanLine(input.subject, 180)
    if (!title) throw new AppError('invalid_input')
    if (!subject) throw new AppError('invalid_input')
    if (!isCampaignTemplate(input.templateId)) throw new AppError('invalid_input')
    if (!isCampaignFormat(input.format)) throw new AppError('invalid_input')
    if (!isCampaignSegment(input.segment)) throw new AppError('invalid_input')
    if (!isCampaignSchedule(input.scheduleKind)) throw new AppError('invalid_input')
    if (!isCampaignTimezone(input.scheduleTimezone)) throw new AppError('invalid_input')

    const weekday = Math.max(0, Math.min(6, Math.trunc(Number(input.scheduleWeekday) || 0)))
    const hour = Math.max(0, Math.min(23, Math.trunc(Number(input.scheduleHour) || 0)))
    const minDays = Math.max(1, Math.min(365, Math.trunc(Number(input.minDaysBetweenSends) || 7)))
    const intro = cleanText(input.intro ?? '', 600)
    const footerNote = cleanText(input.footerNote ?? '', 400)
    const ctaLabel = cleanLine(input.ctaLabel ?? '', 80)
    const ctaUrl = cleanLine(input.ctaUrl ?? '', 240)
    if (ctaUrl && !ctaUrl.startsWith('/') && !/^https:\/\//i.test(ctaUrl)) {
      throw new AppError('invalid_input')
    }

    const rawOpt = input.options ?? {}
    const cleanOptions: CampaignOptions = {}
    if (rawOpt.hafezGhazal != null && Number.isFinite(Number(rawOpt.hafezGhazal))) {
      const n = Math.trunc(Number(rawOpt.hafezGhazal))
      if (n >= 1 && n <= 495) cleanOptions.hafezGhazal = n
    } else {
      cleanOptions.hafezGhazal = null
    }
    if (rawOpt.poetrySource === 'auto' || rawOpt.poetrySource === 'masnavi' || rawOpt.poetrySource === 'saadi') {
      cleanOptions.poetrySource = rawOpt.poetrySource
    }
    if (rawOpt.winbackHighlight === 'cylinder' || rawOpt.winbackHighlight === 'monuments') {
      cleanOptions.winbackHighlight = rawOpt.winbackHighlight
    }

    const now = clock().getTime()
    await store.run(
      `UPDATE email_campaigns SET
        title = ?, template_id = ?, format = ?, enabled = ?, subject = ?, intro = ?, footer_note = ?,
        cta_label = ?, cta_url = ?, segment = ?, schedule_kind = ?, schedule_weekday = ?,
        schedule_hour = ?, schedule_timezone = ?, min_days_between_sends = ?, options_json = ?, updated_at = ?
      WHERE id = ?`,
      [
        title,
        input.templateId,
        input.format,
        input.enabled ? 1 : 0,
        subject,
        intro,
        footerNote,
        ctaLabel,
        ctaUrl,
        input.segment,
        input.scheduleKind,
        weekday,
        hour,
        input.scheduleTimezone,
        minDays,
        JSON.stringify(cleanOptions),
        now,
        input.id,
      ],
    )
    const updated = await getCampaign(input.id)
    if (!updated) throw new AppError('not_found')
    return updated
  }

  async function unsubscribedSet(): Promise<Set<string>> {
    const rows = await store.all<{ email: string }>('SELECT email FROM campaign_unsubscribes')
    return new Set(rows.map((r) => normalizeEmail(r.email)).filter((e): e is string => Boolean(e)))
  }

  async function segmentRecipients(segment: CampaignSegment, now: Date = clock()): Promise<CampaignRecipient[]> {
    const unsubs = await unsubscribedSet()
    const nowMs = now.getTime()

    if (segment === 'subscribers') {
      const subRows = await store.all<{
        address: string
        user_id: number | null
        display_name: string | null
        blocked: number | null
        stamps: number | null
      }>(
        `SELECT DISTINCT LOWER(TRIM(rs.address)) AS address,
          u.id AS user_id,
          u.display_name AS display_name,
          u.blocked AS blocked,
          (SELECT COUNT(*) FROM passport_stamps ps WHERE ps.user_id = u.id) AS stamps
        FROM retention_subscriptions rs
        LEFT JOIN users u ON LOWER(u.email) = LOWER(TRIM(rs.address))
        WHERE rs.channel = 'email'`,
      )
      const seen = new Set<string>()
      const out: CampaignRecipient[] = []
      for (const r of subRows) {
        const email = normalizeEmail(r.address)
        if (!email || isPlaceholderEmail(email)) continue
        if (r.blocked) continue
        if (unsubs.has(email) || seen.has(email)) continue
        seen.add(email)
        out.push({
          email,
          userId: r.user_id,
          displayName: r.display_name,
          stampCount: Number(r.stamps ?? 0),
        })
      }
      return out
    }

    let where = 'u.blocked = 0 AND u.email_verified_at IS NOT NULL'
    const args: unknown[] = []
    if (segment === 'inactive_7d') {
      where += ' AND COALESCE(u.last_login_at, u.created_at) <= ?'
      args.push(nowMs - 7 * DAY_MS)
    } else if (segment === 'inactive_14d') {
      where += ' AND COALESCE(u.last_login_at, u.created_at) <= ?'
      args.push(nowMs - 14 * DAY_MS)
    } else if (segment === 'inactive_30d') {
      where += ' AND COALESCE(u.last_login_at, u.created_at) <= ?'
      args.push(nowMs - 30 * DAY_MS)
    } else if (segment === 'new_7d') {
      where += ' AND u.created_at >= ?'
      args.push(nowMs - 7 * DAY_MS)
    }

    const rows = await store.all<{
      id: number
      email: string
      display_name: string | null
      stamps: number
    }>(
      `SELECT u.id, u.email, u.display_name,
        (SELECT COUNT(*) FROM passport_stamps ps WHERE ps.user_id = u.id) AS stamps
      FROM users u
      WHERE ${where}
      ORDER BY u.id ASC`,
      args,
    )

    const seen = new Set<string>()
    const out: CampaignRecipient[] = []
    for (const r of rows) {
      const email = normalizeEmail(r.email)
      if (!email || isPlaceholderEmail(email)) continue
      if (unsubs.has(email) || seen.has(email)) continue
      seen.add(email)
      out.push({
        email,
        userId: r.id,
        displayName: r.display_name,
        stampCount: Number(r.stamps ?? 0),
      })
    }
    return out
  }

  async function segmentCounts(now: Date = clock()): Promise<Record<CampaignSegment, number>> {
    const entries = await Promise.all(
      CAMPAIGN_SEGMENTS.map(async (seg) => [seg, (await segmentRecipients(seg, now)).length] as const),
    )
    return Object.fromEntries(entries) as Record<CampaignSegment, number>
  }

  function preview(campaign: EmailCampaign, sample: { name?: string; stampCount?: number; now?: Date } = {}): CampaignPreview {
    const now = sample.now ?? clock()
    const sampleUnsub = unsubscribeUrl(siteUrl, secret, 'preview@example.com', campaign.id, now.getTime())
    return renderCampaignEmail(campaign, {
      siteUrl,
      recipientName: sample.name ?? 'علی',
      stampCount: sample.stampCount ?? 5,
      unsubscribeUrl: sampleUnsub,
      now,
    })
  }

  async function sendTest(campaignId: number, toEmail: string, adminName?: string | null): Promise<{ to: string; subject: string }> {
    const campaign = await getCampaign(campaignId)
    if (!campaign) throw new AppError('not_found')
    const email = normalizeEmail(toEmail)
    if (!email || isPlaceholderEmail(email)) {
      throw new AppError('invalid_email')
    }
    const now = clock()
    const unsub = unsubscribeUrl(siteUrl, secret, email, campaign.id, now.getTime())
    const rendered = renderCampaignEmail(campaign, {
      siteUrl,
      recipientName: adminName?.trim() || 'مدیر سایت',
      stampCount: 6,
      unsubscribeUrl: unsub,
      now,
    })
    const testSubject = `[آزمایشی] ${rendered.subject}`
    await mailer.send({
      to: email,
      subject: testSubject,
      text: rendered.text,
      html: rendered.html,
      headers: {
        'List-Unsubscribe': `<${unsub}>`,
        'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
      },
    })
    return { to: email, subject: testSubject }
  }

  async function runCampaign(campaignId: number, triggerKind: 'manual' | 'scheduled', now: Date = clock()): Promise<CampaignRun> {
    const campaign = await getCampaign(campaignId)
    if (!campaign) throw new AppError('not_found')

    const recipients = await segmentRecipients(campaign.segment, now)
    const startedAt = now.getTime()

    await store.run(
      `INSERT INTO campaign_runs (
        campaign_id, trigger_kind, status, eligible_count, sent_count, failed_count, skipped_count, started_at
      ) VALUES (?, ?, 'completed', ?, 0, 0, 0, ?)`,
      [campaign.id, triggerKind, recipients.length, startedAt],
    )
    const createdRun = await store.get<{ id: number }>(
      'SELECT id FROM campaign_runs WHERE campaign_id = ? AND started_at = ? ORDER BY id DESC LIMIT 1',
      [campaign.id, startedAt],
    )
    const runId = createdRun?.id ?? 0

    const cooldownCutoff = startedAt - campaign.minDaysBetweenSends * DAY_MS
    let sentCount = 0
    let failedCount = 0
    let skippedCount = 0
    let firstError: string | null = null

    for (const r of recipients) {
      const recent = await store.get<{ id: number }>(
        `SELECT id FROM campaign_deliveries
         WHERE campaign_id = ? AND recipient_email = ? AND status = 'sent' AND sent_at > ?
         LIMIT 1`,
        [campaign.id, r.email, cooldownCutoff],
      )
      if (recent) {
        skippedCount++
        await store.run(
          `INSERT INTO campaign_deliveries (campaign_id, run_id, recipient_email, user_id, status, error, sent_at)
           VALUES (?, ?, ?, ?, 'skipped', 'cooldown', ?)`,
          [campaign.id, runId, r.email, r.userId, startedAt],
        )
        continue
      }

      const unsub = unsubscribeUrl(siteUrl, secret, r.email, campaign.id, startedAt)
      const rendered = renderCampaignEmail(campaign, {
        siteUrl,
        recipientName: r.displayName,
        stampCount: r.stampCount,
        unsubscribeUrl: unsub,
        now,
      })

      try {
        await mailer.send({
          to: r.email,
          subject: rendered.subject,
          text: rendered.text,
          html: rendered.html,
          headers: {
            'List-Unsubscribe': `<${unsub}>`,
            'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
          },
        })
        sentCount++
        await store.run(
          `INSERT INTO campaign_deliveries (campaign_id, run_id, recipient_email, user_id, status, error, sent_at)
           VALUES (?, ?, ?, ?, 'sent', NULL, ?)`,
          [campaign.id, runId, r.email, r.userId, clock().getTime()],
        )
      } catch (e) {
        failedCount++
        const msg = e instanceof Error ? e.message : String(e)
        if (!firstError) firstError = msg.slice(0, 240)
        await store.run(
          `INSERT INTO campaign_deliveries (campaign_id, run_id, recipient_email, user_id, status, error, sent_at)
           VALUES (?, ?, ?, ?, 'failed', ?, ?)`,
          [campaign.id, runId, r.email, r.userId, msg.slice(0, 240), clock().getTime()],
        )
      }
    }

    const finishedAt = clock().getTime()
    const status: CampaignRun['status'] =
      failedCount === 0 ? 'completed' : sentCount > 0 ? 'partial' : 'failed'

    await store.run(
      `UPDATE campaign_runs
       SET status = ?, sent_count = ?, failed_count = ?, skipped_count = ?, finished_at = ?, error_summary = ?
       WHERE id = ?`,
      [status, sentCount, failedCount, skippedCount, finishedAt, firstError, runId],
    )
    await store.run('UPDATE email_campaigns SET last_run_at = ? WHERE id = ?', [finishedAt, campaign.id])

    return {
      id: runId,
      campaignId: campaign.id,
      campaignTitle: campaign.title,
      triggerKind,
      status,
      eligibleCount: recipients.length,
      sentCount,
      failedCount,
      skippedCount,
      startedAt,
      finishedAt,
      errorSummary: firstError,
    }
  }

  async function runDueCampaigns(now: Date = clock()): Promise<CampaignRun[]> {
    const all = await listCampaigns()
    const runs: CampaignRun[] = []
    for (const c of all) {
      if (!isCampaignDue(c, now)) continue
      runs.push(await runCampaign(c.id, 'scheduled', now))
    }
    return runs
  }

  async function unsubscribeByToken(token: string, reason = 'one_click'): Promise<{ ok: boolean; email?: string }> {
    const payload = verifyUnsubscribeToken(secret, token)
    if (!payload) return { ok: false }
    await store.run(
      `INSERT INTO campaign_unsubscribes (email, reason, unsubscribed_at)
       VALUES (?, ?, ?)
       ON CONFLICT (email) DO UPDATE SET reason = excluded.reason, unsubscribed_at = excluded.unsubscribed_at`,
      [payload.email, reason, clock().getTime()],
    )
    return { ok: true, email: payload.email }
  }

  async function isUnsubscribed(email: string): Promise<boolean> {
    const norm = normalizeEmail(email)
    if (!norm) return false
    const row = await store.get<{ email: string }>('SELECT email FROM campaign_unsubscribes WHERE email = ?', [norm])
    return Boolean(row)
  }

  async function dashboard(now: Date = clock()): Promise<AdminCampaignsDashboard> {
    const [campaigns, counts, runsRows, unsubRow] = await Promise.all([
      listCampaigns(),
      segmentCounts(now),
      store.all<RunRow>(
        `SELECT cr.id, cr.campaign_id, ec.title AS campaign_title, cr.trigger_kind, cr.status,
          cr.eligible_count, cr.sent_count, cr.failed_count, cr.skipped_count,
          cr.started_at, cr.finished_at, cr.error_summary
        FROM campaign_runs cr
        JOIN email_campaigns ec ON ec.id = cr.campaign_id
        ORDER BY cr.started_at DESC, cr.id DESC
        LIMIT 25`,
      ),
      store.get<{ c: number }>('SELECT COUNT(*) AS c FROM campaign_unsubscribes'),
    ])

    return {
      campaigns,
      segmentCounts: counts,
      recentRuns: runsRows.map((r) => ({
        id: r.id,
        campaignId: r.campaign_id,
        campaignTitle: r.campaign_title,
        triggerKind: r.trigger_kind,
        status: r.status,
        eligibleCount: Number(r.eligible_count),
        sentCount: Number(r.sent_count),
        failedCount: Number(r.failed_count),
        skippedCount: Number(r.skipped_count),
        startedAt: Number(r.started_at),
        finishedAt: r.finished_at != null ? Number(r.finished_at) : null,
        errorSummary: r.error_summary,
      })),
      unsubscribedCount: Number(unsubRow?.c ?? 0),
      mailConfigured: mailer.name !== 'disabled',
      mailTransport: mailer.name,
    }
  }

  return {
    ensureSeeded,
    listCampaigns,
    getCampaign,
    saveCampaign,
    segmentRecipients,
    segmentCounts,
    dashboard,
    preview,
    sendTest,
    runCampaign,
    runDueCampaigns,
    unsubscribeByToken,
    isUnsubscribed,
  }
}
