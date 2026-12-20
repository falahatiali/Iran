/* Admin Email Campaigns Studio (/admin/campaigns):
 * Full control over the 5 dynamic email templates, audience segments, scheduling, live RTL HTML preview,
 * test send, manual run with recipient confirmation, and run history. */
import { getSpotlightEntries } from '../../data/whatsNew'
import { useCallback, useEffect, useState } from 'react'
import {
  CAMPAIGN_FORMATS,
  CAMPAIGN_SCHEDULES,
  CAMPAIGN_SEGMENTS,
  CAMPAIGN_TEMPLATES,
  CAMPAIGN_TIMEZONES,
  FORMAT_META,
  PERSIAN_WEEKDAYS,
  SCHEDULE_META,
  SEGMENT_META,
  SUBJECT_TOKENS,
  TEMPLATE_META,
  TIMEZONE_LABEL,
  type AdminCampaignsDashboard,
  type CampaignFormat,
  type CampaignPreview,
  type CampaignScheduleKind,
  type CampaignSegment,
  type CampaignTemplateId,
  type CampaignTimezone,
  type EmailCampaign,
} from '../../lib/campaigns'
import {
  adminCampaignsDashboard,
  adminPreviewCampaign,
  adminRunCampaignNow,
  adminSaveCampaign,
  adminSendTestCampaign,
} from '../../server/campaignsApi'
import { mutate } from '../comments/call'
import { useSession } from '../comments/session'
import { faDate, useStaff } from './adminUi'
import { n } from './charts'
import './adminCampaigns.css'

const HOURS = Array.from({ length: 24 }, (_, i) => i)
const COOLDOWN_OPTIONS = [
  { value: 1, label: 'هر ۱ روز' },
  { value: 3, label: 'هر ۳ روز' },
  { value: 7, label: 'هر ۷ روز' },
  { value: 14, label: 'هر ۱۴ روز' },
  { value: 30, label: 'هر ۳۰ روز' },
]

export function AdminCampaigns() {
  const { can } = useStaff()
  const canManage = can('users.manage')
  const { me } = useSession()
  const [dash, setDash] = useState<AdminCampaignsDashboard | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [draft, setDraft] = useState<EmailCampaign | null>(null)
  const [preview, setPreview] = useState<CampaignPreview | null>(null)
  const [previewLoading, setPreviewLoading] = useState(false)
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop')
  const [saving, setSaving] = useState(false)
  const [testEmail, setTestEmail] = useState('')
  const [sendingTest, setSendingTest] = useState(false)
  const [confirmRun, setConfirmRun] = useState(false)
  const [runningNow, setRunningNow] = useState(false)
  const [flash, setFlash] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null)

  const refreshPreview = useCallback(async (campaign: EmailCampaign) => {
    setPreviewLoading(true)
    try {
      const res = await adminPreviewCampaign({ data: { campaign } })
      if (res.ok) setPreview(res.preview)
    } finally {
      setPreviewLoading(false)
    }
  }, [])

  const loadDashboard = useCallback(async (keepSelectedId?: number | null) => {
    setLoading(true)
    setError(null)
    try {
      const res = await adminCampaignsDashboard()
      if (!res.ok) {
        setError(res.error)
        return
      }
      setDash(res)
      const pick = res.campaigns.find((c) => c.id === keepSelectedId) ?? res.campaigns[0] ?? null
      setSelectedId(pick?.id ?? null)
      setDraft(pick)
      if (pick) void refreshPreview(pick)
    } catch {
      setError('بارگذاری کمپین‌ها انجام نشد.')
    } finally {
      setLoading(false)
    }
  }, [refreshPreview])

  useEffect(() => {
    if (me?.email && !testEmail) setTestEmail(me.email)
  }, [me?.email, testEmail])

  useEffect(() => {
    if (canManage) void loadDashboard(null)
  }, [canManage, loadDashboard])

  if (!canManage) {
    return (
      <div className="adm-page">
        <p className="adm-note">دسترسی مدیریت کمپین‌های ایمیل برای نقش شما باز نیست.</p>
      </div>
    )
  }

  const selectCampaign = (c: EmailCampaign) => {
    setSelectedId(c.id)
    setDraft(c)
    setConfirmRun(false)
    setFlash(null)
    void refreshPreview(c)
  }

  const patchDraft = <K extends keyof EmailCampaign>(key: K, value: EmailCampaign[K]) => {
    setDraft((prev) => (prev ? { ...prev, [key]: value } : prev))
    setConfirmRun(false)
  }

  const handleSave = async () => {
    if (!draft) return
    setSaving(true)
    setFlash(null)
    try {
      const res = await mutate(adminSaveCampaign, {
          id: draft.id,
          title: draft.title,
          templateId: draft.templateId,
          format: draft.format,
          enabled: draft.enabled,
          subject: draft.subject,
          intro: draft.intro,
          footerNote: draft.footerNote,
          ctaLabel: draft.ctaLabel,
          ctaUrl: draft.ctaUrl,
          segment: draft.segment,
          scheduleKind: draft.scheduleKind,
          scheduleWeekday: draft.scheduleWeekday,
          scheduleHour: draft.scheduleHour,
          scheduleTimezone: draft.scheduleTimezone,
          minDaysBetweenSends: draft.minDaysBetweenSends,
          options: draft.options,
        })
      if (!res.ok) {
        setFlash({ kind: 'err', text: res.error })
        return
      }
      setDraft(res.campaign)
      setDash((prev) =>
        prev
          ? { ...prev, campaigns: prev.campaigns.map((c) => (c.id === res.campaign.id ? res.campaign : c)) }
          : prev,
      )
      setFlash({ kind: 'ok', text: 'تنظیمات کمپین ذخیره شد.' })
      void refreshPreview(res.campaign)
    } finally {
      setSaving(false)
    }
  }

  const handleSendTest = async () => {
    if (!draft) return
    setSendingTest(true)
    setFlash(null)
    try {
      const res = await mutate(adminSendTestCampaign, { campaignId: draft.id, toEmail: testEmail })
      if (!res.ok) {
        setFlash({ kind: 'err', text: res.error })
        return
      }
      setFlash({ kind: 'ok', text: `ایمیل آزمایشی با موضوع «${res.subject}» به ${res.to} فرستاده شد.` })
    } finally {
      setSendingTest(false)
    }
  }

  const handleRunNow = async () => {
    if (!draft) return
    setRunningNow(true)
    setFlash(null)
    try {
      const res = await mutate(adminRunCampaignNow, { campaignId: draft.id })
      if (!res.ok) {
        setFlash({ kind: 'err', text: res.error })
        return
      }
      const r = res.run
      setConfirmRun(false)
      setFlash({
        kind: r.failedCount > 0 ? 'err' : 'ok',
        text: `ارسال انجام شد: ${n(r.sentCount)} موفق، ${n(r.skippedCount)} ردشده (بازهٔ تکرار)، ${n(r.failedCount)} ناموفق.`,
      })
      await loadDashboard(draft.id)
    } finally {
      setRunningNow(false)
    }
  }

  const activeCount = dash?.campaigns.filter((c) => c.enabled).length ?? 0
  const recentSentTotal = dash?.recentRuns.reduce((sum, r) => sum + r.sentCount, 0) ?? 0
  const eligibleForDraft = draft && dash ? dash.segmentCounts[draft.segment] : 0

  return (
    <div className="adm-page adm-camp" data-testid="admin-campaigns">
      <div className="adm-section-head">
        <div>
          <h1 className="ih-admin-title">کمپین‌های ایمیل</h1>
          <p className="adm-muted">
            قالب‌های داینامیک ایمیل، انتخاب مخاطبان، زمان‌بندی خودکار، پیش‌نمایش زنده و ارسال آزمایشی. همهٔ قالب‌ها تا وقتی فعالشان نکنید متوقف می‌مانند.
          </p>
        </div>
        {dash && (
          <span className="adm-camp-pill" data-tone={dash.mailConfigured ? 'on' : 'warn'}>
            {dash.mailConfigured ? `سرویس ایمیل آماده (${dash.mailTransport})` : 'سرویس ایمیل پیکربندی نشده (فقط پیش‌نمایش)'}
          </span>
        )}
      </div>

      {error && <div className="adm-camp-flash" data-kind="err">{error}</div>}
      {flash && <div className="adm-camp-flash" data-kind={flash.kind} role="status">{flash.text}</div>}

      {loading && !dash && <p className="adm-muted">در حال بارگذاری استودیوی ایمیل…</p>}

      {dash && (
        <>
          <div className="adm-camp-kpis">
            <div className="adm-camp-kpi">
              <span className="adm-camp-kpi-label">کمپین‌های فعال</span>
              <span className="adm-camp-kpi-val">{n(activeCount)} از {n(dash.campaigns.length)}</span>
              <span className="adm-camp-kpi-sub">پیش‌فرض همه متوقف هستند</span>
            </div>
            <div className="adm-camp-kpi">
              <span className="adm-camp-kpi-label">کاربران با ایمیل تأییدشده</span>
              <span className="adm-camp-kpi-val">{n(dash.segmentCounts.all_verified)}</span>
              <span className="adm-camp-kpi-sub">ایمیل‌های ساختگی و مسدود حذف شده‌اند</span>
            </div>
            <div className="adm-camp-kpi">
              <span className="adm-camp-kpi-label">ارسال‌شده در اجراهای اخیر</span>
              <span className="adm-camp-kpi-val">{n(recentSentTotal)}</span>
              <span className="adm-camp-kpi-sub">در {n(dash.recentRuns.length)} اجرای ثبت‌شده</span>
            </div>
            <div className="adm-camp-kpi">
              <span className="adm-camp-kpi-label">لغو اشتراک‌ها</span>
              <span className="adm-camp-kpi-val">{n(dash.unsubscribedCount)}</span>
              <span className="adm-camp-kpi-sub">به‌طور خودکار از ارسال حذف می‌شوند</span>
            </div>
          </div>

          <div className="adm-camp-list" role="tablist" aria-label="فهرست کمپین‌ها">
            {dash.campaigns.map((c) => (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={c.id === selectedId}
                className="adm-camp-card"
                data-active={c.id === selectedId}
                onClick={() => selectCampaign(c)}
              >
                <div className="adm-camp-card-top">
                  <span className="adm-camp-pill" data-tone={c.enabled ? 'on' : 'off'}>
                    {c.enabled ? 'فعال' : 'متوقف'}
                  </span>
                  <span className="adm-camp-pill" data-tone="info">
                    {n(dash.segmentCounts[c.segment])} مخاطب
                  </span>
                </div>
                <span className="adm-camp-card-title">{c.title}</span>
                <div className="adm-camp-card-meta">
                  <span>{SCHEDULE_META[c.scheduleKind].label}</span>
                  <span>·</span>
                  <span>{FORMAT_META[c.format].label}</span>
                </div>
              </button>
            ))}
          </div>

          {draft && (
            <div className="adm-camp-studio">
              <section className="adm-camp-panel" aria-label="ویرایش کمپین">
                <div className="adm-camp-panel-head">
                  <h2>تنظیمات کمپین</h2>
                  <label className="adm-camp-toggle">
                    <input
                      type="checkbox"
                      checked={draft.enabled}
                      onChange={(e) => patchDraft('enabled', e.target.checked)}
                    />
                    <span>{draft.enabled ? 'کمپین فعال است' : 'کمپین متوقف است'}</span>
                  </label>
                </div>

                <div className="adm-camp-grid">
                  <div className="adm-camp-field adm-camp-field-full">
                    <label htmlFor="camp-title">عنوان کمپین</label>
                    <input
                      id="camp-title"
                      value={draft.title}
                      onChange={(e) => patchDraft('title', e.target.value)}
                    />
                  </div>

                  <div className="adm-camp-field">
                    <label htmlFor="camp-template">قالب داینامیک</label>
                    <select
                      id="camp-template"
                      value={draft.templateId}
                      onChange={(e) => patchDraft('templateId', e.target.value as CampaignTemplateId)}
                    >
                      {CAMPAIGN_TEMPLATES.map((tpl) => (
                        <option key={tpl} value={tpl}>{TEMPLATE_META[tpl].label}</option>
                      ))}
                    </select>
                    <p className="adm-camp-hint">{TEMPLATE_META[draft.templateId].summary}</p>
                  </div>

                  <div className="adm-camp-field">
                    <label htmlFor="camp-format">فرمت ظاهری ایمیل</label>
                    <select
                      id="camp-format"
                      value={draft.format}
                      onChange={(e) => patchDraft('format', e.target.value as CampaignFormat)}
                    >
                      {CAMPAIGN_FORMATS.map((fmt) => (
                        <option key={fmt} value={fmt}>{FORMAT_META[fmt].label}</option>
                      ))}
                    </select>
                    <p className="adm-camp-hint">{FORMAT_META[draft.format].hint}</p>
                  </div>

                  {draft.templateId === 'hafez-fal' && (
                    <div className="adm-camp-field adm-camp-field-full">
                      <label htmlFor="camp-hafez">شمارهٔ غزل حافظ (خالی = چرخش خودکار هفتگی)</label>
                      <input
                        id="camp-hafez"
                        type="number"
                        min={1}
                        max={495}
                        placeholder="خودکار بر اساس هفته"
                        value={draft.options.hafezGhazal ?? ''}
                        onChange={(e) => {
                          const v = e.target.value.trim()
                          patchDraft('options', { ...draft.options, hafezGhazal: v ? Number(v) : null })
                        }}
                      />
                    </div>
                  )}

                  {draft.templateId === 'poetry-spotlight' && (
                    <div className="adm-camp-field adm-camp-field-full">
                      <label htmlFor="camp-poetry">منبع شعر</label>
                      <select
                        id="camp-poetry"
                        value={draft.options.poetrySource ?? 'auto'}
                        onChange={(e) => patchDraft('options', { ...draft.options, poetrySource: e.target.value as 'auto' | 'masnavi' | 'saadi' })}
                      >
                        <option value="auto">چرخش خودکار (یک هفته مثنوی، یک هفته سعدی)</option>
                        <option value="masnavi">فقط مثنوی معنوی مولانا</option>
                        <option value="saadi">فقط غزلیات سعدی</option>
                      </select>
                    </div>
                  )}

                  {draft.templateId === 'winback-passport' && (
                    <div className="adm-camp-field adm-camp-field-full">
                      <label htmlFor="camp-winback">بخش پیشنهادی ویژه در ایمیل بازگشت</label>
                      <select
                        id="camp-winback"
                        value={draft.options.winbackHighlight ?? 'cylinder'}
                        onChange={(e) => patchDraft('options', { ...draft.options, winbackHighlight: e.target.value as 'cylinder' | 'monuments' })}
                      >
                        <option value="cylinder">منشور کوروش و میراث آزادی (/cylinder)</option>
                        <option value="monuments">بناهای سه‌بعدی ایران (/monuments)</option>
                      </select>
                    </div>
                  )}

                  {draft.templateId === 'feature-spotlight' && (
                    <div className="adm-camp-field adm-camp-field-full">
                      <label htmlFor="camp-feature">بخش معرفی‌شده در ایمیل «این بخش سایت را دیدی؟»</label>
                      <select
                        id="camp-feature"
                        value={draft.options.featureSlug ?? ''}
                        onChange={(e) => patchDraft('options', { ...draft.options, featureSlug: e.target.value || null })}
                      >
                        <option value="">چرخش خودکار هفتگی میان بخش‌های برگزیده</option>
                        {getSpotlightEntries().map((entry) => (
                          <option key={entry.slug} value={entry.slug}>
                            {entry.title} ({entry.path})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="adm-camp-field adm-camp-field-full">
                    <label htmlFor="camp-subject">موضوع ایمیل (Subject)</label>
                    <input
                      id="camp-subject"
                      value={draft.subject}
                      onChange={(e) => patchDraft('subject', e.target.value)}
                    />
                    <div className="adm-camp-tokens">
                      {SUBJECT_TOKENS.map((tk) => (
                        <button
                          key={tk.token}
                          type="button"
                          className="adm-camp-token"
                          onClick={() => patchDraft('subject', `${draft.subject} ${tk.token}`.trim())}
                        >
                          + {tk.label} ({tk.token})
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="adm-camp-field adm-camp-field-full">
                    <label htmlFor="camp-intro">متن آغازین دلخواه (اختیاری)</label>
                    <textarea
                      id="camp-intro"
                      value={draft.intro}
                      onChange={(e) => patchDraft('intro', e.target.value)}
                    />
                  </div>

                  <div className="adm-camp-field">
                    <label htmlFor="camp-cta-label">متن دکمهٔ اصلی (CTA)</label>
                    <input
                      id="camp-cta-label"
                      placeholder={TEMPLATE_META[draft.templateId].defaultCta}
                      value={draft.ctaLabel}
                      onChange={(e) => patchDraft('ctaLabel', e.target.value)}
                    />
                  </div>

                  <div className="adm-camp-field">
                    <label htmlFor="camp-cta-url">نشانی دکمهٔ اصلی (خالی = پیوند خودکار محتوا)</label>
                    <input
                      id="camp-cta-url"
                      dir="ltr"
                      placeholder={TEMPLATE_META[draft.templateId].defaultUrl}
                      value={draft.ctaUrl}
                      onChange={(e) => patchDraft('ctaUrl', e.target.value)}
                    />
                  </div>

                  <div className="adm-camp-field adm-camp-field-full">
                    <label htmlFor="camp-footer">یادداشت پایانی دلخواه (اختیاری)</label>
                    <textarea
                      id="camp-footer"
                      value={draft.footerNote}
                      onChange={(e) => patchDraft('footerNote', e.target.value)}
                    />
                  </div>

                  <div className="adm-camp-field adm-camp-field-full">
                    <label htmlFor="camp-segment">مخاطبان (برای چه کسانی برود؟)</label>
                    <select
                      id="camp-segment"
                      value={draft.segment}
                      onChange={(e) => patchDraft('segment', e.target.value as CampaignSegment)}
                    >
                      {CAMPAIGN_SEGMENTS.map((seg) => (
                        <option key={seg} value={seg}>
                          {SEGMENT_META[seg].label} ({n(dash.segmentCounts[seg])} نفر)
                        </option>
                      ))}
                    </select>
                    <p className="adm-camp-hint">
                      {SEGMENT_META[draft.segment].hint} — اکنون <strong>{n(eligibleForDraft)} نفر</strong> در این گروه واجد شرایط هستند.
                    </p>
                  </div>

                  <div className="adm-camp-field">
                    <label htmlFor="camp-schedule">زمان‌بندی (چه زمانی برود؟)</label>
                    <select
                      id="camp-schedule"
                      value={draft.scheduleKind}
                      onChange={(e) => patchDraft('scheduleKind', e.target.value as CampaignScheduleKind)}
                    >
                      {CAMPAIGN_SCHEDULES.map((sk) => (
                        <option key={sk} value={sk}>{SCHEDULE_META[sk].label}</option>
                      ))}
                    </select>
                  </div>

                  <div className="adm-camp-field">
                    <label htmlFor="camp-cooldown">حداقل فاصلهٔ ارسال مجدد به یک کاربر</label>
                    <select
                      id="camp-cooldown"
                      value={draft.minDaysBetweenSends}
                      onChange={(e) => patchDraft('minDaysBetweenSends', Number(e.target.value))}
                    >
                      {COOLDOWN_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>{o.label}</option>
                      ))}
                    </select>
                  </div>

                  {draft.scheduleKind !== 'manual' && (
                    <>
                      {draft.scheduleKind !== 'daily_check' && (
                        <div className="adm-camp-field">
                          <label htmlFor="camp-weekday">روز هفته</label>
                          <select
                            id="camp-weekday"
                            value={draft.scheduleWeekday}
                            onChange={(e) => patchDraft('scheduleWeekday', Number(e.target.value))}
                          >
                            {PERSIAN_WEEKDAYS.map((wd) => (
                              <option key={wd.value} value={wd.value}>{wd.label}</option>
                            ))}
                          </select>
                        </div>
                      )}

                      <div className="adm-camp-field">
                        <label htmlFor="camp-hour">ساعت ارسال</label>
                        <select
                          id="camp-hour"
                          value={draft.scheduleHour}
                          onChange={(e) => patchDraft('scheduleHour', Number(e.target.value))}
                        >
                          {HOURS.map((h) => (
                            <option key={h} value={h}>{n(h)}:۰۰</option>
                          ))}
                        </select>
                      </div>

                      <div className="adm-camp-field">
                        <label htmlFor="camp-tz">منطقهٔ زمانی</label>
                        <select
                          id="camp-tz"
                          value={draft.scheduleTimezone}
                          onChange={(e) => patchDraft('scheduleTimezone', e.target.value as CampaignTimezone)}
                        >
                          {CAMPAIGN_TIMEZONES.map((tz) => (
                            <option key={tz} value={tz}>{TIMEZONE_LABEL[tz]}</option>
                          ))}
                        </select>
                      </div>
                    </>
                  )}
                </div>

                <div className="adm-camp-actions">
                  <button type="button" className="adm-camp-btn adm-camp-btn-primary" disabled={saving} onClick={handleSave}>
                    {saving ? 'در حال ذخیره…' : 'ذخیرهٔ تنظیمات'}
                  </button>
                  <button type="button" className="adm-camp-btn" disabled={previewLoading} onClick={() => void refreshPreview(draft)}>
                    {previewLoading ? 'در حال ساخت پیش‌نمایش…' : 'به‌روزرسانی پیش‌نمایش'}
                  </button>
                  <button
                    type="button"
                    className="adm-camp-btn adm-camp-btn-danger"
                    disabled={runningNow}
                    onClick={() => setConfirmRun((v) => !v)}
                  >
                    ارسال دستی الان ({n(eligibleForDraft)} نفر)
                  </button>
                </div>

                {confirmRun && (
                  <div className="adm-camp-box" role="alert">
                    <strong>تأیید ارسال دستی کمپین «{draft.title}»</strong>
                    <p className="adm-camp-hint">
                      این کمپین برای حداکثر <strong>{n(eligibleForDraft)} مخاطب</strong> در گروه «{SEGMENT_META[draft.segment].label}» فرستاده می‌شود (کاربرانی که در {n(draft.minDaysBetweenSends)} روز اخیر این کمپین را گرفته‌اند یا لغو اشتراک کرده‌اند به‌طور خودکار رد می‌شوند).
                    </p>
                    <div className="adm-camp-actions" style={{ borderTop: 0, paddingTop: 0 }}>
                      <button type="button" className="adm-camp-btn adm-camp-btn-danger" disabled={runningNow} onClick={handleRunNow}>
                        {runningNow ? 'در حال ارسال…' : 'بله، همین الان ارسال کن'}
                      </button>
                      <button type="button" className="adm-camp-btn" onClick={() => setConfirmRun(false)}>انصراف</button>
                    </div>
                  </div>
                )}

                <div className="adm-camp-box">
                  <strong>ارسال آزمایشی (حتی وقتی کمپین متوقف است)</strong>
                  <div className="adm-camp-test-row">
                    <input
                      type="email"
                      dir="ltr"
                      aria-label="نشانی ایمیل آزمایشی"
                      placeholder="you@example.com"
                      value={testEmail}
                      onChange={(e) => setTestEmail(e.target.value)}
                    />
                    <button type="button" className="adm-camp-btn" disabled={sendingTest || !testEmail.trim()} onClick={handleSendTest}>
                      {sendingTest ? 'در حال ارسال…' : 'ارسال آزمایشی'}
                    </button>
                  </div>
                </div>
              </section>

              <section className="adm-camp-panel" aria-label="پیش‌نمایش زنده ایمیل">
                <div className="adm-camp-panel-head">
                  <h2>پیش‌نمایش زندهٔ ایمیل</h2>
                  <div style={{ display: 'flex', gap: '.4rem' }}>
                    <button
                      type="button"
                      className="adm-camp-btn"
                      aria-pressed={previewDevice === 'desktop'}
                      onClick={() => setPreviewDevice('desktop')}
                    >
                      دسکتاپ
                    </button>
                    <button
                      type="button"
                      className="adm-camp-btn"
                      aria-pressed={previewDevice === 'mobile'}
                      onClick={() => setPreviewDevice('mobile')}
                    >
                      موبایل
                    </button>
                  </div>
                </div>

                {preview ? (
                  <>
                    <div className="adm-camp-preview-meta">
                      <div><strong>موضوع:</strong> {preview.subject}</div>
                      <div><strong>پیش‌متن:</strong> <span className="adm-muted">{preview.preheader}</span></div>
                      <div><strong>محتوای زندهٔ برگزیده:</strong> <span className="adm-muted">{preview.contentNote}</span></div>
                    </div>
                    <div className="adm-camp-iframe-wrap">
                      <iframe
                        className="adm-camp-iframe"
                        data-device={previewDevice}
                        title="پیش‌نمایش ایمیل"
                        sandbox=""
                        srcDoc={preview.html}
                      />
                    </div>
                  </>
                ) : (
                  <p className="adm-muted">در حال ساخت پیش‌نمایش زنده…</p>
                )}
              </section>
            </div>
          )}

          <section className="adm-camp-panel" aria-label="تاریخچهٔ اجراها">
            <div className="adm-camp-panel-head">
              <h2>تاریخچهٔ ارسال‌ها و آمار</h2>
              <span className="adm-muted adm-small">{n(dash.recentRuns.length)} اجرای اخیر</span>
            </div>
            {dash.recentRuns.length === 0 ? (
              <p className="adm-muted">هنوز هیچ کمپینی ارسال نشده است.</p>
            ) : (
              <div className="adm-camp-table-wrap">
                <table className="adm-camp-table">
                  <thead>
                    <tr>
                      <th>زمان</th>
                      <th>کمپین</th>
                      <th>نحوهٔ اجرا</th>
                      <th>واجد شرایط</th>
                      <th>موفق</th>
                      <th>ردشده</th>
                      <th>ناموفق</th>
                      <th>وضعیت</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dash.recentRuns.map((r) => (
                      <tr key={r.id}>
                        <td>{faDate(r.startedAt)}</td>
                        <td>{r.campaignTitle}</td>
                        <td>{r.triggerKind === 'manual' ? 'دستی' : 'زمان‌بندی‌شده'}</td>
                        <td>{n(r.eligibleCount)}</td>
                        <td>{n(r.sentCount)}</td>
                        <td>{n(r.skippedCount)}</td>
                        <td>{n(r.failedCount)}</td>
                        <td>
                          <span className="adm-camp-pill" data-tone={r.status === 'completed' ? 'on' : r.status === 'partial' ? 'warn' : 'err'}>
                            {r.status === 'completed' ? 'کامل' : r.status === 'partial' ? 'ناقص' : 'ناموفق'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}
