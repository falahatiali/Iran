/* The one-time code email: Persian first, English below, plain-text twin for every client. */

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
const faDigits = (s: string) => s.replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)])

export function codeEmail(opts: { code: string; minutes: number; siteUrl: string }) {
  const { code, minutes, siteUrl } = opts
  const host = siteUrl.replace(/^https?:\/\//, '')
  const subject = `کد ورود شما: ${code} · Your sign-in code`
  const text = [
    `کد ورود شما به «تاریخ ایران»: ${code}`,
    `این کد تا ${faDigits(String(minutes))} دقیقه معتبر است و فقط یک بار به کار می‌آید.`,
    'اگر شما درخواست نکرده‌اید، این نامه را نادیده بگیرید.',
    '',
    `Your sign-in code for Iran History: ${code}`,
    `It works once and expires in ${minutes} minutes. If you did not ask for it, ignore this email.`,
    '',
    siteUrl,
  ].join('\n')
  const digits = code.split('').map((d) => `<span style="display:inline-block;min-width:34px;margin:0 3px;padding:10px 0;border-radius:10px;background:#0f1f4b;border:1px solid #d9b45a55;color:#f2d68b;font:700 28px/1 Menlo,Consolas,monospace;text-align:center">${esc(d)}</span>`).join('')
  const html = `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:#070d1f;color:#f6efe1;font-family:Vazirmatn,Tahoma,Arial,sans-serif">
<div style="display:none;max-height:0;overflow:hidden">کد ورود: ${esc(code)} · Code: ${esc(code)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#070d1f;padding:32px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#0b1530;border:1px solid #d9b45a40;border-radius:20px;padding:32px 28px">
<tr><td style="text-align:center;font-size:22px;font-weight:900;color:#f2d68b;padding-bottom:6px">تاریخ ایران</td></tr>
<tr><td style="text-align:center;font-size:15px;line-height:1.9;color:#f6efe1cc;padding:8px 0 18px">کد ورود شما:</td></tr>
<tr><td dir="ltr" style="text-align:center;padding-bottom:18px">${digits}</td></tr>
<tr><td style="text-align:center;font-size:14px;line-height:2;color:#f6efe1b3">این کد تا ${esc(faDigits(String(minutes)))} دقیقه معتبر است و فقط یک بار به کار می‌آید.<br>اگر شما درخواست نکرده‌اید، این نامه را نادیده بگیرید.</td></tr>
<tr><td style="padding:22px 0 0"><hr style="border:0;border-top:1px solid #d9b45a33;margin:0"></td></tr>
<tr><td dir="ltr" lang="en" style="text-align:center;font-family:Georgia,'Times New Roman',serif;font-size:14px;line-height:1.8;color:#f6efe1b3;padding-top:16px">Your sign-in code for <b style="color:#f2d68b">Iran History</b> is <b style="color:#f2d68b">${esc(code)}</b>.<br>It works once and expires in ${minutes} minutes. If you did not ask for it, ignore this email.</td></tr>
<tr><td style="text-align:center;padding-top:22px"><a href="${esc(siteUrl)}" style="color:#2ec4b6;font-size:13px;text-decoration:none">${esc(host)}</a></td></tr>
</table></td></tr></table></body></html>`
  return { subject, text, html }
}

/* ---------------- account mail: one layout, one call-to-action each ---------------- */

export interface LinkMail { title: string; preheader: string; lines: string[]; button?: { href: string; label: string }; foot: string[]; en: string }

export function linkEmail(siteUrl: string, m: LinkMail) {
  const host = siteUrl.replace(/^https?:\/\//, '')
  const subject = `${m.title} · تاریخ ایران`
  const text = [m.title, '', ...m.lines, ...(m.button ? ['', `${m.button.label}:`, m.button.href] : []), '', ...m.foot, '', m.en, '', siteUrl].join('\n')
  const button = m.button
    ? `<tr><td align="center" style="padding:8px 0 22px"><a href="${esc(m.button.href)}" style="display:inline-block;padding:14px 34px;border-radius:999px;background:#d9b45a;background-image:linear-gradient(135deg,#f2d68b,#b8892f);color:#070d1f;font-weight:900;font-size:16px;text-decoration:none">${esc(m.button.label)}</a></td></tr>
<tr><td style="text-align:center;font-size:12px;line-height:1.9;color:#f6efe199;padding-bottom:6px">اگر دکمه کار نکرد، این نشانی را در مرورگر باز کنید:<br><a dir="ltr" href="${esc(m.button.href)}" style="color:#2ec4b6;word-break:break-all">${esc(m.button.href)}</a></td></tr>`
    : ''
  const html = `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark light"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:#070d1f;color:#f6efe1;font-family:Vazirmatn,Tahoma,Arial,sans-serif">
<div style="display:none;max-height:0;overflow:hidden">${esc(m.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#070d1f;padding:32px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#0b1530;border:1px solid #d9b45a40;border-radius:22px;padding:34px 28px">
<tr><td style="text-align:center;font-size:30px;line-height:1;color:#d9b45a;padding-bottom:6px">✺</td></tr>
<tr><td style="text-align:center;font-size:14px;font-weight:900;letter-spacing:.5px;color:#f2d68b;padding-bottom:16px">تاریخ ایران</td></tr>
<tr><td style="text-align:center;font-size:22px;font-weight:900;color:#f6efe1;padding-bottom:14px">${esc(m.title)}</td></tr>
${m.lines.map((l) => `<tr><td style="text-align:center;font-size:15px;line-height:2;color:#f6efe1d9;padding-bottom:8px">${esc(l)}</td></tr>`).join('\n')}
${button}
<tr><td style="padding:10px 0 0"><hr style="border:0;border-top:1px solid #d9b45a33;margin:0"></td></tr>
${m.foot.map((l) => `<tr><td style="text-align:center;font-size:13px;line-height:1.9;color:#f6efe1a6;padding-top:10px">${esc(l)}</td></tr>`).join('\n')}
<tr><td dir="ltr" lang="en" style="text-align:center;font-family:Georgia,'Times New Roman',serif;font-size:13px;line-height:1.8;color:#f6efe199;padding-top:14px">${esc(m.en)}</td></tr>
<tr><td style="text-align:center;padding-top:20px"><a href="${esc(siteUrl)}" style="color:#2ec4b6;font-size:13px;text-decoration:none">${esc(host)}</a></td></tr>
</table></td></tr></table></body></html>`
  return { subject, text, html }
}

const hours = (ms: number) => faDigits(String(Math.round(ms / 3_600_000)))
const minutes = (ms: number) => faDigits(String(Math.round(ms / 60_000)))
const ignore = 'اگر شما این درخواست را نداده‌اید، این نامه را نادیده بگیرید؛ هیچ تغییری در حساب شما داده نمی‌شود.'

export function verifyEmail(o: { siteUrl: string; link: string; name: string | null; ttl: number }) {
  return linkEmail(o.siteUrl, {
    title: 'ایمیل خود را تأیید کنید',
    preheader: 'یک کلیک تا ساختن حساب شما در تاریخ ایران مانده است.',
    lines: [`${o.name ? `${o.name} عزیز، ` : ''}به «تاریخ ایران» خوش آمدید.`, 'برای فعال شدن حساب، فقط کافی است ایمیل خود را تأیید کنید.'],
    button: { href: o.link, label: 'تأیید ایمیل و ورود' },
    foot: [`این پیوند تا ${hours(o.ttl)} ساعت معتبر است و فقط یک بار کار می‌کند.`, ignore],
    en: 'Confirm your email to activate your Iran History account. The link works once.',
  })
}

export function resetEmail(o: { siteUrl: string; link: string; ttl: number }) {
  return linkEmail(o.siteUrl, {
    title: 'بازیابی رمز عبور',
    preheader: 'پیوند ساختن رمز عبور تازه برای حساب شما.',
    lines: ['کسی (امیدواریم خودتان) خواسته است رمز عبور حساب شما در «تاریخ ایران» عوض شود.', 'با دکمهٔ زیر رمز تازه‌ای بگذارید.'],
    button: { href: o.link, label: 'ساختن رمز تازه' },
    foot: [`این پیوند تا ${minutes(o.ttl)} دقیقه معتبر است و فقط یک بار کار می‌کند.`, ignore],
    en: 'Use the button to choose a new password for your Iran History account. The link works once.',
  })
}

export function alreadyRegisteredEmail(o: { siteUrl: string }) {
  return linkEmail(o.siteUrl, {
    title: 'شما از پیش حساب دارید',
    preheader: 'کسی با ایمیل شما خواست ثبت‌نام کند.',
    lines: ['کسی با این ایمیل خواست در «تاریخ ایران» ثبت‌نام کند، ولی این ایمیل از پیش حساب دارد.', 'اگر خودتان بودید، وارد شوید؛ اگر رمز را به یاد ندارید، از «فراموشی رمز» استفاده کنید.'],
    button: { href: `${o.siteUrl}/account/login`, label: 'ورود به حساب' },
    foot: [`فراموشی رمز: ${o.siteUrl}/account/forgot`, 'اگر شما نبودید، کاری لازم نیست؛ حساب شما دست‌نخورده است.'],
    en: 'Someone tried to register with your email, which already has an account. Sign in, or reset your password.',
  })
}

export function passwordChangedEmail(o: { siteUrl: string }) {
  return linkEmail(o.siteUrl, {
    title: 'رمز عبور شما عوض شد',
    preheader: 'رمز عبور حساب شما در تاریخ ایران تغییر کرد.',
    lines: ['رمز عبور حساب شما در «تاریخ ایران» همین حالا عوض شد و از دستگاه‌های دیگر خارج شدید.'],
    button: { href: `${o.siteUrl}/account/forgot`, label: 'من نبودم؛ رمز را عوض کن' },
    foot: ['اگر خودتان این کار را کرده‌اید، کاری لازم نیست.'],
    en: 'Your Iran History password was just changed. If this was not you, reset it now.',
  })
}

export function emailChangeEmail(o: { siteUrl: string; link: string; ttl: number; newEmail: string }) {
  return linkEmail(o.siteUrl, {
    title: 'ایمیل تازه را تأیید کنید',
    preheader: 'برای تغییر ایمیل حساب، این نشانی را تأیید کنید.',
    lines: ['خواسته‌اید ایمیل حساب شما در «تاریخ ایران» به این نشانی تغییر کند:', o.newEmail],
    button: { href: o.link, label: 'تأیید ایمیل تازه' },
    foot: [`این پیوند تا ${hours(o.ttl)} ساعت معتبر است.`, ignore],
    en: 'Confirm this address to make it the email of your Iran History account.',
  })
}

export function emailChangedNotice(o: { siteUrl: string; newEmail: string }) {
  return linkEmail(o.siteUrl, {
    title: 'ایمیل حساب شما عوض شد',
    preheader: 'ایمیل حساب شما در تاریخ ایران تغییر کرد.',
    lines: ['ایمیل حساب شما در «تاریخ ایران» به نشانی تازه‌ای تغییر کرد:', o.newEmail],
    foot: ['اگر شما این کار را نکرده‌اید، به این نامه پاسخ دهید یا با ویراستاران تماس بگیرید.'],
    en: 'The email of your Iran History account was changed. If this was not you, reply to this message.',
  })
}

export function accountDeletedEmail(o: { siteUrl: string }) {
  return linkEmail(o.siteUrl, {
    title: 'حساب شما پاک شد',
    preheader: 'حساب و داده‌های شما در تاریخ ایران پاک شد.',
    lines: ['حساب شما و همهٔ داده‌هایش (نظرها، پیشرفت خواندن، شخصیت‌های محبوب و دنبال‌شده‌ها) پاک شد.', 'از همراهی‌تان سپاسگزاریم. هر وقت خواستید، دوباره خوش آمدید.'],
    foot: [],
    en: 'Your Iran History account and its data were deleted.',
  })
}
