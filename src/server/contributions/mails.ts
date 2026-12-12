/* The three mails of «پیشنهاد اصلاح»: a receipt for the reader, a heads-up for the admins, and the decision. Plain data in,
 * the site's account-mail layout out. They are sent only when a mail transport is set up (see service.ts). */
import { linkEmail } from '../comments/emailTemplate'
import { KINDS, type Kind } from '../../lib/contributions/rules'
import type { Contribution } from '../comments/storage/types'

const kindName = (c: Contribution) => KINDS[c.kind as Kind] ?? c.kind
const pageUrl = (siteUrl: string, c: Contribution) => `${siteUrl.replace(/\/$/, '')}${c.page}`

export function receivedMail(siteUrl: string, c: Contribution) {
  return linkEmail(siteUrl, {
    title: 'پیشنهادت رسید',
    preheader: 'پیشنهاد اصلاح تو را دریافت کردیم.',
    lines: [`پیشنهاد «${kindName(c)}» برای صفحهٔ ${c.page} را گرفتیم.`, 'یکی از ما آن را با منبع‌ها می‌سنجد و نتیجه را همین‌جا برایت می‌نویسیم.'],
    button: { href: `${siteUrl.replace(/\/$/, '')}/contribute`, label: 'پیشنهادهای من' },
    foot: ['سپاس که به درست‌تر شدن این سایت کمک می‌کنی.'],
    en: 'We received your suggestion and will review it against the sources.',
  })
}

export function adminMail(siteUrl: string, c: Contribution) {
  return linkEmail(siteUrl, {
    title: 'پیشنهاد اصلاحِ تازه',
    preheader: `${kindName(c)} برای ${c.page}`,
    lines: [`گونه: ${kindName(c)}`, `صفحه: ${c.page}`, 'برای دیدن و تصمیم‌گرفتن به پنل مدیریت برو.'],
    button: { href: `${siteUrl.replace(/\/$/, '')}/admin/contributions`, label: 'پیشنهادهای اصلاح' },
    foot: [],
    en: 'A new correction was suggested. Review it in the admin panel.',
  })
}

export function decidedMail(siteUrl: string, c: Contribution) {
  const accepted = c.status === 'accepted'
  return linkEmail(siteUrl, {
    title: accepted ? 'پیشنهادت پذیرفته شد' : 'پیشنهادت این بار پذیرفته نشد',
    preheader: accepted ? 'سپاس! پیشنهاد اصلاحت پذیرفته شد.' : 'دربارهٔ پیشنهاد اصلاحت تصمیم گرفتیم.',
    lines: [
      accepted ? `پیشنهاد «${kindName(c)}» تو برای صفحهٔ ${c.page} پذیرفته شد و در نوبت اصلاح است.` : `پیشنهاد «${kindName(c)}» تو برای صفحهٔ ${c.page} پذیرفته نشد.`,
      ...(c.adminNote ? [`یادداشت ما: ${c.adminNote}`] : []),
      ...(accepted ? ['هر پیشنهاد پذیرفته‌شده به «نشان بیهقی» تو می‌افزاید.'] : ['باز هم می‌توانی پیشنهاد بفرستی، بهتر است منبع را هم بنویسی.']),
    ],
    button: { href: accepted ? `${siteUrl.replace(/\/$/, '')}/medals/grand-beyhaqi` : pageUrl(siteUrl, c), label: accepted ? 'نشان بیهقی' : 'صفحه' },
    foot: ['سپاس که به درست‌تر شدن این سایت کمک می‌کنی.'],
    en: accepted ? 'Your suggestion was accepted. Thank you.' : 'Your suggestion was not accepted this time. Thank you for helping.',
  })
}
