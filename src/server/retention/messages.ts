/* Every message «یادآوری تولد» and «امروز در تاریخ ایران» send, in each channel's form. Pure: content in, text out.
 * Only sourced facts go in (each event with its first source); nothing is generated. */
import { linkEmail } from '../comments/emailTemplate'
import { fa } from '../../lib/format'
import type { DayHighlights } from '../../lib/retention/compare'
import type { DailyPick } from './content'
import type { Outbound } from './channels'
import type { OptInKind } from '../../lib/retention/remind'
import type { Anniversary } from '../../lib/following/types'
import { anniversaryNumber } from '../../lib/following/occurrence'
import { MONTHS } from '../../data/festivals/calendar'

type Event = { y: number; title: string; page: string; sources: { title: string }[] }

const tg = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)
const year = (y: number) => (y < 0 ? `${fa(-y)} پ.م` : `${fa(y)} م`)
const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s)
const source = (e: Event) => (e.sources[0] ? `منبع: ${e.sources[0].title}` : null)
const NEAR = 'برای خود این روز رویدادی در داده‌های ما نیست؛ این‌ها نزدیک‌ترین‌اند.'
const MATCH_NOTE = { exact: null, near: 'در روزهای نزدیک به امروز', month: 'در همین ماه' } as const

function compose(o: {
  siteUrl: string; subject: string; title: string; preheader: string; lines: string[]
  button: { href: string; label: string }; telegram: string[]; unsubscribe: string; stopLabel: string; en: string
}): Outbound {
  const mail = linkEmail(o.siteUrl, {
    title: o.title, preheader: o.preheader, lines: o.lines, button: o.button,
    foot: [`${o.stopLabel}: ${o.unsubscribe}`], en: o.en,
  })
  const telegram = [...o.telegram, '', `<a href="${tg(o.button.href)}">${tg(o.button.label)}</a>`, '', `<a href="${tg(o.unsubscribe)}">${tg(o.stopLabel)}</a>`].join('\n')
  return { subject: o.subject, text: mail.text, html: mail.html, telegram, unsubscribe: o.unsubscribe }
}

/** «زادروزت فرخنده»: the birthday's own page in a few sourced lines. */
export function birthdayMessage(o: { siteUrl: string; day: DayHighlights; unsubscribe: string }): Outbound {
  const { day } = o
  const events = day.events.map((e) => ({ line: `${year(e.y)} · ${e.page}: ${e.title}`, src: source(e) }))
  const extra = [
    day.twin ? `هم‌زادروز تو: ${day.twin.name}، ${day.twin.role}` : null,
    day.festival ? `امروز ${day.festival.name} هم هست.` : null,
  ].filter((s): s is string => !!s)
  const intro = `امروز ${day.labels.jalali} است، زادروز تو. این روز در تاریخ ایران:`
  return compose({
    siteUrl: o.siteUrl,
    subject: `زادروزت فرخنده! ${day.labels.jalali} در تاریخ ایران`,
    title: 'زادروزت فرخنده!',
    preheader: intro,
    lines: [intro, ...(day.match === 'exact' ? [] : [NEAR]), ...events.flatMap((e) => [e.line, ...(e.src ? [e.src] : [])]), ...extra],
    button: { href: `${o.siteUrl}/birthday/${day.key}`, label: 'برگ تاریخ زادروزت' },
    telegram: [
      '<b>زادروزت فرخنده!</b>', '', tg(intro), ...(day.match === 'exact' ? [] : [`<i>${tg(NEAR)}</i>`]), '',
      ...events.flatMap((e) => [`• ${tg(e.line)}`, ...(e.src ? [`<i>${tg(e.src)}</i>`] : [])]),
      ...(extra.length ? ['', ...extra.map(tg)] : []),
    ],
    unsubscribe: o.unsubscribe,
    stopLabel: 'لغو یادآوری تولد',
    en: 'Happy birthday from Iran History: your day in Iranian history, from sourced records. One click unsubscribes.',
  })
}

/** «امروز در تاریخ ایران»: one sourced event of the day. `label` is the day as the reader reads it. */
export function dailyMessage(o: { siteUrl: string; pick: DailyPick; label: { weekday: string; jalali: string }; unsubscribe: string }): Outbound {
  const { entry: e, match } = o.pick
  const note = MATCH_NOTE[match]
  const head = `${o.label.weekday} ${o.label.jalali}`
  const line = `${e.when} · ${e.page}: ${e.title}`
  const body = e.body ? clip(e.body, 420) : null
  const src = source(e)
  return compose({
    siteUrl: o.siteUrl,
    subject: `امروز در تاریخ ایران: ${clip(e.title, 80)}`,
    title: 'امروز در تاریخ ایران',
    preheader: clip(e.title, 110),
    lines: [head, ...(note ? [note] : []), line, ...(body ? [body] : []), ...(src ? [src] : [])],
    button: { href: `${o.siteUrl}${e.href}`, label: `بیشتر دربارهٔ ${e.page}` },
    telegram: [
      `<b>امروز در تاریخ ایران</b> · ${tg(head)}`, ...(note ? [`<i>${tg(note)}</i>`] : []), '',
      `<b>${tg(line)}</b>`, ...(body ? ['', tg(body)] : []), ...(src ? ['', `<i>${tg(src)}</i>`] : []),
      '', `<a href="${tg(`${o.siteUrl}/today`)}">همهٔ رویدادهای امروز</a>`,
    ],
    unsubscribe: o.unsubscribe,
    stopLabel: 'لغو «امروز در تاریخ ایران»',
    en: 'Today in Iranian history: one sourced event a day from Iran History. One click unsubscribes.',
  })
}

/** «یادآوری سالگردها»: the followed entries' anniversaries that come round today, each with the date as the source
 * writes it and its first source. `year` is today's Gregorian year, to say which anniversary it is. */
export function anniversaryMessage(o: { siteUrl: string; items: Anniversary[]; label: { weekday: string; jalali: string }; year: number; unsubscribe: string }): Outbound {
  const head = `${o.label.weekday} ${o.label.jalali}`
  const lines = o.items.map((a) => {
    const n = anniversaryNumber(a.y, o.year)
    const what = a.title.includes(a.page) ? a.title : `${a.title} (${a.page})`
    return { line: `${n ? `${fa(n)}مین سالگرد: ` : ''}${what}`, when: `تاریخ در منبع: ${a.when}`, src: source(a), href: `${o.siteUrl}${a.href}` }
  })
  const first = o.items[0]
  const more = o.items.length > 1 ? ` و ${fa(o.items.length - 1)} سالگرد دیگر` : ''
  return compose({
    siteUrl: o.siteUrl,
    subject: `سالگرد امروز: ${clip(first.title, 70)}${more}`,
    title: 'سالگردهای امروز',
    preheader: clip(lines[0].line, 110),
    lines: [`امروز، ${head}، سالگرد این روزهاست از آنچه دنبال می‌کنی:`, ...lines.flatMap((l) => [l.line, l.when, ...(l.src ? [l.src] : []), l.href])],
    button: { href: `${o.siteUrl}/following`, label: 'دنبال‌شده‌های من' },
    telegram: [
      `<b>سالگردهای امروز</b> · ${tg(head)}`, '',
      ...lines.flatMap((l) => [`• <b><a href="${tg(l.href)}">${tg(l.line)}</a></b>`, tg(l.when), ...(l.src ? [`<i>${tg(l.src)}</i>`] : [])]),
    ],
    unsubscribe: o.unsubscribe,
    stopLabel: 'لغو یادآوری سالگردها',
    en: 'Anniversaries of what you follow on Iran History, from sourced records. One click unsubscribes.',
  })
}

/** The double opt-in mail: nothing is stored until this link is opened. */
export function confirmMail(o: { siteUrl: string; kind: OptInKind; link: string; m: number | null; d: number | null; ttlDays: number }) {
  const what = o.kind === 'birthday' && o.m && o.d
    ? `هر سال در زادروزت (${fa(o.d)} ${MONTHS[o.m - 1]}) برگ تاریخ همان روز را برایت بفرستیم`
    : 'هر روز یک رویداد منبع‌دار از تاریخ ایران در همان روز برایت بفرستیم'
  return linkEmail(o.siteUrl, {
    title: o.kind === 'birthday' ? 'یادآوری تولد را تأیید کن' : '«امروز در تاریخ ایران» را تأیید کن',
    preheader: 'یک کلیک تا تأیید مانده است.',
    lines: [`خواسته‌ای ${what}.`, 'تا این پیوند را باز نکنی، چیزی فرستاده نمی‌شود و نشانی‌ات جایی نگه داشته نمی‌شود.'],
    button: { href: o.link, label: 'تأیید می‌کنم' },
    foot: [`این پیوند تا ${fa(o.ttlDays)} روز معتبر است. هر نامه پیوند لغو یک‌کلیکی دارد.`, 'اگر تو نخواسته‌ای، این نامه را نادیده بگیر.'],
    en: 'Confirm your Iran History reminder. Nothing is sent or stored until you click.',
  })
}
