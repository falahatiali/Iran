/* RTL HTML + plain-text email renderer for the 5 dynamic templates and 3 visual styles.
 * Uses inline styles and table-safe layout for broad email client compatibility. */
import { fa } from '../../lib/format'
import type { CampaignFormat, CampaignPreview, EmailCampaign } from '../../lib/campaigns'
import {
  loadFeatureSpotlightPick,
  loadHafezPick,
  loadPoetrySpotlightPick,
  loadWeekInHistoryPick,
  loadWelcomeTourPick,
  loadWinbackPick,
  persianWeekLabel,
} from './content'

export interface RenderContext {
  siteUrl: string
  recipientName?: string | null
  stampCount?: number
  unsubscribeUrl: string
  now?: Date
}

interface ThemePalette {
  outerBg: string
  cardBg: string
  cardBorder: string
  headerBg: string
  headerText: string
  headerSub: string
  accent: string
  accentBg: string
  text: string
  muted: string
  verseBg: string
  verseBorder: string
  btnBg: string
  btnText: string
}

const THEMES: Record<CampaignFormat, ThemePalette> = {
  'classic-gold': {
    outerBg: '#f4f0e6',
    cardBg: '#ffffff',
    cardBorder: '#e2d5b7',
    headerBg: '#16233a',
    headerText: '#f6d47f',
    headerSub: '#d8e1f0',
    accent: '#9a6b16',
    accentBg: '#fbf6e8',
    text: '#1f2430',
    muted: '#5e6573',
    verseBg: '#faf6ec',
    verseBorder: '#d9bc7a',
    btnBg: '#16233a',
    btnText: '#f6d47f',
  },
  'editorial-light': {
    outerBg: '#f3f5f8',
    cardBg: '#ffffff',
    cardBorder: '#dce2ec',
    headerBg: '#ffffff',
    headerText: '#14213d',
    headerSub: '#5b667a',
    accent: '#1d4ed8',
    accentBg: '#eff6ff',
    text: '#18202c',
    muted: '#5a6577',
    verseBg: '#f8fafc',
    verseBorder: '#93c5fd',
    btnBg: '#1d4ed8',
    btnText: '#ffffff',
  },
  'minimal-poetry': {
    outerBg: '#f7f5f0',
    cardBg: '#fffdf9',
    cardBorder: '#e6dfd3',
    headerBg: '#f7f3ea',
    headerText: '#2c251d',
    headerSub: '#716556',
    accent: '#7c5329',
    accentBg: '#f6efe4',
    text: '#2a241d',
    muted: '#6e6357',
    verseBg: '#fbf8f2',
    verseBorder: '#c9b393',
    btnBg: '#2c251d',
    btnText: '#fdf8ef',
  },
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')

function absUrl(siteUrl: string, href: string): string {
  const base = siteUrl.replace(/\/+$/, '')
  if (!href) return base
  if (/^https?:\/\//i.test(href)) return href
  return `${base}${href.startsWith('/') ? href : `/${href}`}`
}

function applyTokens(template: string, tokens: Record<string, string>): string {
  return template.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_, key: string) => tokens[key] ?? '')
}

function renderCoupletsHtml(couplets: { a: string; b: string; meaning: string | null }[], theme: ThemePalette): string {
  return couplets.map((c) => `
    <div style="margin:0 0 14px;padding:14px 16px;background:${theme.verseBg};border-right:3px solid ${theme.verseBorder};border-radius:8px;">
      <p style="margin:0 0 6px;font-size:16px;line-height:2;color:${theme.text};font-weight:600;text-align:center;">
        ${esc(c.a)}<br/>${esc(c.b)}
      </p>
      ${c.meaning ? `<p style="margin:8px 0 0;padding-top:8px;border-top:1px dashed ${theme.cardBorder};font-size:13px;line-height:1.85;color:${theme.muted};">${esc(c.meaning)}</p>` : ''}
    </div>
  `).join('')
}

function wrapEmail(o: {
  format: CampaignFormat
  siteUrl: string
  preheader: string
  kicker: string
  heading: string
  greeting: string
  intro?: string
  bodyHtml: string
  ctaLabel: string
  ctaHref: string
  footerNote?: string
  unsubscribeUrl: string
}): string {
  const theme = THEMES[o.format]
  const font = "'Vazirmatn', 'Vazir', 'Tahoma', 'Segoe UI', Arial, sans-serif"
  const headerBorder = o.format === 'editorial-light' ? `border-bottom:2px solid ${theme.cardBorder};` : ''

  return `<!doctype html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(o.heading)}</title>
</head>
<body style="margin:0;padding:0;background:${theme.outerBg};font-family:${font};color:${theme.text};direction:rtl;text-align:right;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${esc(o.preheader)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${theme.outerBg};padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:${theme.cardBg};border:1px solid ${theme.cardBorder};border-radius:14px;overflow:hidden;">
          <tr>
            <td style="background:${theme.headerBg};padding:24px 28px;${headerBorder}">
              <div style="font-size:12px;letter-spacing:0.4px;color:${theme.headerSub};margin-bottom:6px;">تاریخ ایران · ${esc(o.kicker)}</div>
              <h1 style="margin:0;font-size:21px;line-height:1.5;color:${theme.headerText};font-weight:800;">${esc(o.heading)}</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 28px;font-size:15px;line-height:1.95;color:${theme.text};">
              <p style="margin:0 0 14px;font-weight:600;">${esc(o.greeting)}</p>
              ${o.intro ? `<p style="margin:0 0 18px;color:${theme.text};">${esc(o.intro)}</p>` : ''}
              ${o.bodyHtml}
              <div style="margin:24px 0 8px;text-align:center;">
                <a href="${esc(o.ctaHref)}" style="display:inline-block;padding:12px 26px;background:${theme.btnBg};color:${theme.btnText};text-decoration:none;border-radius:10px;font-weight:700;font-size:14px;">${esc(o.ctaLabel)}</a>
              </div>
              ${o.footerNote ? `<p style="margin:18px 0 0;padding:12px 14px;background:${theme.accentBg};border-radius:8px;font-size:13px;line-height:1.8;color:${theme.muted};">${esc(o.footerNote)}</p>` : ''}
            </td>
          </tr>
          <tr>
            <td style="padding:16px 28px;border-top:1px solid ${theme.cardBorder};background:${theme.outerBg};font-size:12px;line-height:1.8;color:${theme.muted};text-align:center;">
              <div>این نامه از وب‌سایت <a href="${esc(o.siteUrl)}" style="color:${theme.accent};text-decoration:none;font-weight:600;">تاریخ ایران</a> برای شما فرستاده شده است.</div>
              <div style="margin-top:6px;">دیگر مایل به دریافت این نامه‌ها نیستید؟ <a href="${esc(o.unsubscribeUrl)}" style="color:${theme.accent};text-decoration:underline;">لغو اشتراک با یک کلیک</a></div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

export function renderCampaignEmail(campaign: EmailCampaign, ctx: RenderContext): CampaignPreview {
  const now = ctx.now ?? new Date()
  const theme = THEMES[campaign.format]
  const cleanName = ctx.recipientName?.trim() || 'همراه گرامی'
  const greeting = ctx.recipientName?.trim() ? `سلام ${ctx.recipientName.trim()} عزیز،` : 'سلام همراه گرامی تاریخ ایران،'
  const week = persianWeekLabel(now)
  const intro = campaign.intro.trim() || undefined
  const footerNote = campaign.footerNote.trim() || undefined

  let kicker: string
  let heading: string
  let preheader: string
  let bodyHtml: string
  const textLines: string[] = [greeting]
  if (intro) textLines.push('', intro)
  let defaultCtaLabel: string
  let defaultCtaPath: string
  let contentNote: string
  const tokens: Record<string, string> = {
    name: cleanName,
    week,
    ghazal: '',
    stamps: fa(ctx.stampCount ?? 0),
  }

  if (campaign.templateId === 'hafez-fal') {
    const pick = loadHafezPick(campaign.options, now)
    tokens.ghazal = fa(pick.n)
    kicker = 'فال حافظ هفتگی'
    heading = `غزل شمارهٔ ${fa(pick.n)} · ${pick.title}`
    preheader = pick.gist.slice(0, 110)
    defaultCtaLabel = 'خواندن غزل کامل در کتاب‌خوان'
    defaultCtaPath = pick.href
    contentNote = `غزل شمارهٔ ${fa(pick.n)} دیوان حافظ (${fa(pick.couplets.length)} بیت با معنی)`

    bodyHtml = `
      <div style="margin:0 0 18px;padding:14px 16px;background:${theme.accentBg};border-radius:10px;">
        <div style="font-size:12px;color:${theme.accent};font-weight:700;margin-bottom:4px;">اشارهٔ فال این هفته</div>
        <p style="margin:0;font-size:14px;line-height:1.9;color:${theme.text};">${esc(pick.gist)}</p>
      </div>
      ${renderCoupletsHtml(pick.couplets, theme)}
      ${pick.metre ? `<p style="margin:6px 0 0;font-size:12px;color:${theme.muted};">وزن عروضی: ${esc(pick.metre)}</p>` : ''}
    `
    textLines.push('', `فال حافظ — غزل شمارهٔ ${fa(pick.n)}: ${pick.title}`, pick.gist, '')
    for (const c of pick.couplets) {
      textLines.push(`${c.a} / ${c.b}`)
      if (c.meaning) textLines.push(`معنی: ${c.meaning}`)
      textLines.push('')
    }
  } else if (campaign.templateId === 'week-in-history') {
    const pick = loadWeekInHistoryPick(now)
    kicker = 'این هفته در تاریخ ایران'
    heading = `${pick.weekLabel} + چیستان امروز`
    preheader = pick.events[0]?.title ?? 'رویدادهای مستند این هفته در تاریخ ایران و چیستان روز'
    defaultCtaLabel = 'پاسخ به چیستان و دیدن امروز در تاریخ'
    defaultCtaPath = '/today'
    contentNote = `${fa(pick.events.length)} رویداد مستند + چیستان شمارهٔ ${fa(pick.chistan.number)}`

    const eventsHtml = pick.events.map((ev) => `
      <div style="margin:0 0 12px;padding:12px 14px;border:1px solid ${theme.cardBorder};border-radius:10px;background:${theme.verseBg};">
        <div style="font-size:12px;color:${theme.accent};font-weight:700;">${esc(ev.when)} · ${esc(ev.yearLabel)}</div>
        <div style="margin:4px 0;font-size:15px;font-weight:700;color:${theme.text};">
          <a href="${esc(absUrl(ctx.siteUrl, ev.href))}" style="color:${theme.text};text-decoration:none;">${esc(ev.title)}</a>
        </div>
        <div style="font-size:12px;color:${theme.muted};">${esc(ev.page)}${ev.source ? ` · منبع: ${esc(ev.source)}` : ''}</div>
      </div>
    `).join('')

    bodyHtml = `
      <h2 style="margin:0 0 12px;font-size:16px;color:${theme.accent};">رویدادهای ماندگار این هفته</h2>
      ${eventsHtml || `<p style="margin:0 0 14px;color:${theme.muted};">رویدادهای تازه در صفحهٔ امروز در تاریخ ایران آماده است.</p>`}
      <div style="margin:18px 0 0;padding:16px;background:${theme.accentBg};border:1px solid ${theme.verseBorder};border-radius:10px;">
        <div style="font-size:12px;color:${theme.accent};font-weight:700;margin-bottom:4px;">چیستان روز · شمارهٔ ${fa(pick.chistan.number)}</div>
        ${pick.chistan.clueLead ? `<p style="margin:0 0 6px;font-size:13px;color:${theme.muted};font-style:italic;">${esc(pick.chistan.clueLead)}</p>` : ''}
        <p style="margin:0 0 10px;font-size:14px;line-height:1.9;color:${theme.text};">${esc(pick.chistan.clueText)}</p>
        <a href="${esc(absUrl(ctx.siteUrl, pick.chistan.href))}" style="font-size:13px;font-weight:700;color:${theme.accent};text-decoration:underline;">حدس بزنید و مُهر گذرنامه بگیرید ←</a>
      </div>
    `
    textLines.push('', 'رویدادهای این هفته در تاریخ ایران:')
    for (const ev of pick.events) {
      textLines.push(`- ${ev.when} (${ev.yearLabel}): ${ev.title} — ${absUrl(ctx.siteUrl, ev.href)}`)
    }
    textLines.push('', `چیستان روز (شمارهٔ ${fa(pick.chistan.number)}): ${pick.chistan.clueText}`, absUrl(ctx.siteUrl, pick.chistan.href))
  } else if (campaign.templateId === 'winback-passport') {
    const pick = loadWinbackPick(ctx.stampCount ?? 0, campaign.options)
    tokens.stamps = fa(pick.stampCount)
    kicker = 'گذرنامهٔ تاریخ ایران'
    heading = 'دلتنگ حضور شما در تاریخ ایران هستیم'
    preheader = pick.stampCount > 0
      ? `تاکنون ${fa(pick.stampCount)} مُهر از ${fa(pick.totalDynasties)} دودمان در گذرنامه‌تان ثبت شده است.`
      : 'سفر خود را در گذرنامهٔ تاریخ ایران آغاز کنید.'
    defaultCtaLabel = 'بازگشت به گذرنامهٔ تاریخ'
    defaultCtaPath = '/me'
    contentNote = `گذرنامه (${fa(pick.stampCount)} از ${fa(pick.totalDynasties)} مُهر) + پیشنهاد ${pick.highlight.kind === 'monuments' ? 'بناهای سه‌بعدی' : 'منشور کوروش'}`

    const progressMsg = pick.stampCount > 0
      ? `در گذرنامهٔ تاریخ شما تا اینجا <strong>${fa(pick.stampCount)} مُهر</strong> از ${fa(pick.totalDynasties)} دودمان ثبت شده است و ${fa(pick.remaining)} دودمان دیگر در انتظار کشف شماست.`
      : `گذرنامهٔ تاریخ شما آماده است تا با خواندن هر دودمان یا حل چیستان روز، نخستین مُهرهای خود را از میان ${fa(pick.totalDynasties)} دودمان ایران ثبت کنید.`

    bodyHtml = `
      <div style="margin:0 0 16px;padding:16px;background:${theme.accentBg};border-radius:10px;border-right:3px solid ${theme.accent};">
        <div style="font-size:13px;font-weight:700;color:${theme.accent};margin-bottom:6px;">وضعیت گذرنامهٔ شما</div>
        <p style="margin:0;font-size:14px;line-height:1.9;color:${theme.text};">${progressMsg}</p>
      </div>
      <div style="margin:0 0 12px;padding:16px;border:1px solid ${theme.cardBorder};border-radius:10px;background:${theme.verseBg};">
        <div style="font-size:15px;font-weight:800;color:${theme.text};margin-bottom:6px;">${esc(pick.highlight.title)}</div>
        <p style="margin:0 0 10px;font-size:14px;line-height:1.85;color:${theme.muted};">${esc(pick.highlight.body)}</p>
        <a href="${esc(absUrl(ctx.siteUrl, pick.highlight.href))}" style="font-size:13px;font-weight:700;color:${theme.accent};text-decoration:underline;">${esc(pick.highlight.cta)} ←</a>
      </div>
    `
    textLines.push(
      '',
      pick.stampCount > 0
        ? `در گذرنامهٔ تاریخ شما ${fa(pick.stampCount)} مُهر از ${fa(pick.totalDynasties)} دودمان ثبت شده است.`
        : `گذرنامهٔ تاریخ شما آمادهٔ ثبت نخستین مُهرهاست.`,
      '',
      `پیشنهاد ویژه: ${pick.highlight.title}`,
      pick.highlight.body,
      absUrl(ctx.siteUrl, pick.highlight.href),
    )
  } else if (campaign.templateId === 'poetry-spotlight') {
    const pick = loadPoetrySpotlightPick(campaign.options, now)
    kicker = pick.workLabel
    heading = pick.heading
    preheader = pick.summary?.slice(0, 110) ?? `گزیده‌ای از ${pick.workLabel} با معنی بیت‌به‌بیت`
    defaultCtaLabel = 'ادامهٔ خواندن در کتاب‌خوان فوکوس'
    defaultCtaPath = pick.href
    contentNote = `${pick.workLabel} — ${pick.heading}`

    bodyHtml = `
      <div style="font-size:13px;color:${theme.accent};font-weight:700;margin-bottom:8px;">${esc(pick.poetLabel)} · ${esc(pick.workLabel)}</div>
      ${pick.summary ? `<p style="margin:0 0 16px;font-size:14px;line-height:1.9;color:${theme.muted};">${esc(pick.summary)}</p>` : ''}
      ${renderCoupletsHtml(pick.couplets, theme)}
    `
    textLines.push('', `${pick.poetLabel} — ${pick.heading}`)
    if (pick.summary) textLines.push(pick.summary)
    textLines.push('')
    for (const c of pick.couplets) {
      textLines.push(`${c.a} / ${c.b}`)
      if (c.meaning) textLines.push(`معنی: ${c.meaning}`)
      textLines.push('')
    }
  } else if (campaign.templateId === 'feature-spotlight') {
    const pick = loadFeatureSpotlightPick(campaign.options, now)
    kicker = `این بخش سایت را دیدی؟ · ${pick.category}`
    heading = pick.title
    preheader = pick.subtitle.slice(0, 115)
    defaultCtaLabel = `مشاهدهٔ «${pick.title}»`
    defaultCtaPath = pick.path
    contentNote = `معرفی بخش «${pick.title}» (${pick.path}) — افزوده‌شده در ${pick.jalaliDate}`

    const bulletsHtml = pick.highlights
      .map(
        (h) =>
          `<li style="margin:0 0 8px;font-size:13px;line-height:1.85;color:${theme.text};">${esc(h)}</li>`,
      )
      .join('')

    bodyHtml = `
      <div style="padding:18px 20px;border:1px solid ${theme.cardBorder};border-radius:12px;background:${theme.verseBg};margin-bottom:16px;">
        <div style="font-size:12px;color:${theme.accent};font-weight:700;margin-bottom:6px;">${esc(pick.category)} · افزوده‌شده در ${esc(pick.jalaliDate)}</div>
        <div style="font-size:17px;font-weight:900;color:${theme.text};margin-bottom:6px;">${esc(pick.title)}</div>
        <div style="font-size:13px;font-weight:700;color:${theme.accent};margin-bottom:10px;">${esc(pick.subtitle)}</div>
        <p style="margin:0 0 12px;font-size:14px;line-height:1.9;color:${theme.text};">${esc(pick.pitch)}</p>
        <div style="font-size:12px;font-weight:800;color:${theme.muted};margin-bottom:6px;">چرا ارزش ۳ دقیقه وقت گذاشتن را دارد؟</div>
        <ul style="margin:0;padding:0 18px 0 0;">${bulletsHtml}</ul>
      </div>
      <p style="margin:0;font-size:13px;line-height:1.85;color:${theme.muted};">
        می‌خواهید ببینید چه بخش‌های تازهٔ دیگری به سایت اضافه شده است؟
        <a href="${esc(absUrl(ctx.siteUrl, '/whats-new'))}" style="color:${theme.accent};font-weight:700;text-decoration:none;">تایملاین تازه‌های تاریخ ایران را ببینید ←</a>
      </p>
    `

    textLines.push(
      '',
      `این بخش تاریخ ایران را دیدی؟ — ${pick.title}`,
      pick.subtitle,
      '',
      pick.pitch,
      '',
      'ویژگی‌های این بخش:',
      ...pick.highlights.map((h) => `- ${h}`),
      '',
      `نشانی صفحه: ${absUrl(ctx.siteUrl, pick.path)}`,
      `تایملاین تازه‌های سایت: ${absUrl(ctx.siteUrl, '/whats-new')}`,
    )
  } else {
    const pick = loadWelcomeTourPick()
    kicker = 'خوش‌آمدگویی'
    heading = 'گشت ۵دقیقه‌ای در تاریخ ایران'
    preheader = 'چهار ایستگاه خواندنی برای آغاز سفر شما در تاریخ ایران: منشور کوروش، بناهای سه‌بعدی، آزمون چهره و کتابخانه.'
    defaultCtaLabel = 'آغاز گشت در تاریخ ایران'
    defaultCtaPath = '/explore'
    contentNote = '۴ ایستگاه معرفی بخش‌های اصلی سایت'

    bodyHtml = pick.stops.map((stop) => `
      <div style="margin:0 0 12px;padding:14px 16px;border:1px solid ${theme.cardBorder};border-radius:10px;background:${theme.verseBg};">
        <div style="font-size:12px;color:${theme.accent};font-weight:700;margin-bottom:4px;">${esc(stop.badge)}</div>
        <div style="font-size:15px;font-weight:800;color:${theme.text};margin-bottom:4px;">
          <a href="${esc(absUrl(ctx.siteUrl, stop.href))}" style="color:${theme.text};text-decoration:none;">${esc(stop.title)}</a>
        </div>
        <p style="margin:0;font-size:13px;line-height:1.85;color:${theme.muted};">${esc(stop.summary)}</p>
      </div>
    `).join('')

    textLines.push('', 'چهار ایستگاه برای آغاز گشت ۵دقیقه‌ای در تاریخ ایران:')
    for (const stop of pick.stops) {
      textLines.push(`- ${stop.title}: ${stop.summary} (${absUrl(ctx.siteUrl, stop.href)})`)
    }
  }

  const ctaLabel = campaign.ctaLabel.trim() || defaultCtaLabel
  const ctaHref = absUrl(ctx.siteUrl, campaign.ctaUrl.trim() || defaultCtaPath)
  const subject = applyTokens(campaign.subject.trim() || heading, tokens).replace(/\s+/g, ' ').trim()

  const html = wrapEmail({
    format: campaign.format,
    siteUrl: ctx.siteUrl,
    preheader,
    kicker,
    heading,
    greeting,
    intro,
    bodyHtml,
    ctaLabel,
    ctaHref,
    footerNote,
    unsubscribeUrl: ctx.unsubscribeUrl,
  })

  if (footerNote) textLines.push('', footerNote)
  textLines.push('', `${ctaLabel}: ${ctaHref}`, '', `لغو اشتراک: ${ctx.unsubscribeUrl}`)

  return {
    subject,
    preheader,
    html,
    text: textLines.join('\n'),
    contentNote,
  }
}
