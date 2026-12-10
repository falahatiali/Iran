/* The header menu as data: a few top-level entries, the rest grouped under dropdowns (desktop) or an accordion (mobile drawer).
 * Keep the top level short; a new page goes into a group, not next to «خانه». */
import type { Locale } from '../../lib/i18n'

export interface NavLinkItem { href: string; label: string; isNew?: boolean; hint?: string; /** sub-pages that live under another path, as path segments, e.g. ['province'] for /province/… */ under?: string[] }
export type NavEntry =
  | ({ kind: 'link'; special?: boolean } & NavLinkItem)
  | { kind: 'group'; id: string; label: string; special?: boolean; items: NavLinkItem[] }

/** At most this many entries sit in the top row. */
export const MAX_TOP_LEVEL = 6

const FA: NavEntry[] = [
  { kind: 'link', href: '/', label: 'خانه' },
  { kind: 'group', id: 'explore', label: 'کاوش', items: [
    { href: '/start', label: 'از اینجا شروع کنید', hint: 'راه ورود به سایت' },
    { href: '/chistan', label: 'چیستان تاریخ', isNew: true, hint: 'هر روز یک معما' },
    { href: '/birthday', label: 'تولد تو در تاریخ', isNew: true, hint: 'روز تولدت در تاریخ ایران' },
    { href: '/journeys', label: 'سفرها', hint: 'مسیرهای خواندن' },
    { href: '/passport', label: 'گذرنامهٔ تاریخ', isNew: true, hint: 'مُهر هر دودمانی که می‌خوانی' },
    { href: '/provinces', label: 'ایران من', hint: '۳۱ استان', under: ['province'] },
    { href: '/following', label: 'دنبال‌شده‌ها', isNew: true, hint: 'سالگردها در تقویم شما' },
  ] },
  { kind: 'group', id: 'library', label: 'ادبیات و اسناد', special: true, items: [
    { href: '/library', label: 'کتابخانهٔ ادبیات', hint: 'حافظ، سعدی، مولوی…' },
    { href: '/shahnameh', label: 'شاهنامه' },
    { href: '/cylinder', label: 'استوانهٔ کوروش' },
    { href: '/archives', label: 'بایگانی تخت‌جمشید' },
  ] },
  { kind: 'group', id: 'history', label: 'تاریخ', items: [
    { href: '/timeline', label: 'گاه‌شمار سراسری' },
    { href: '/kings', label: 'فرمانروایان', under: ['king'] },
    { href: '/king/darius-i', label: 'داریوش بزرگ' },
    { href: '/civilizations', label: 'تمدن‌های کهن' },
    { href: '/festivals', label: 'جشن‌های ایرانی', isNew: true, hint: 'از نوروز تا سده' },
    { href: '/property', label: 'حقوق مالکیت' },
  ] },
  { kind: 'group', id: 'events', label: 'رویدادها', items: [
    { href: '/event/dey-1404', label: 'جاویدنامان ۱۸ و ۱۹ دی' },
    { href: '/event/mashruteh', label: 'انقلاب مشروطه' },
    { href: '/event/28-mordad', label: '۲۸ مرداد ۱۳۳۲' },
    { href: '/event/jashn-2500', label: 'جشن‌های ۲۵۰۰ ساله' },
    { href: '/battle/carrhae', label: 'نبرد حران' },
  ] },
  { kind: 'link', href: '/about', label: 'درباره' },
]

const EN: NavEntry[] = [
  { kind: 'link', href: '/', label: 'Home' },
  { kind: 'group', id: 'library', label: 'Sources', special: true, items: [
    { href: '/en/shahnameh', label: 'Shahnameh' },
    { href: '/en/cylinder', label: 'Cyrus Cylinder' },
    { href: '/en/archives', label: 'Persepolis archives' },
  ] },
  { kind: 'group', id: 'history', label: 'History', items: [
    { href: '/timeline', label: 'Timeline' },
    { href: '/en/kings', label: 'Rulers', under: ['en', 'king'] },
    { href: '/en/king/darius-i', label: 'Darius the Great' },
    { href: '/en/property', label: 'Property rights' },
  ] },
  { kind: 'group', id: 'events', label: 'Events', items: [
    { href: '/en/event/mashruteh', label: 'The Constitutional Revolution' },
    { href: '/en/event/28-mordad', label: '19 August 1953' },
    { href: '/en/event/jashn-2500', label: 'The 2,500-year celebrations' },
    { href: '/en/battle/carrhae', label: 'The Battle of Carrhae' },
  ] },
  { kind: 'link', href: '/en/about', label: 'About' },
]

export function navFor(locale: Locale): NavEntry[] {
  return locale === 'en' ? EN : FA
}

const clean = (p: string) => (p.length > 1 ? p.replace(/\/+$/, '') : p)

/** Whether a menu link is the current page (home only matches exactly; others also match their sub-pages). */
export function isActive(href: string, pathname: string): boolean {
  const h = clean(href)
  const p = clean(pathname)
  if (h === '/' || h === '/en') return p === h
  return p === h || p.startsWith(`${h}/`)
}

/** A group is active when one of its links is. */
export function activeGroup(entries: NavEntry[], pathname: string): string | null {
  for (const e of entries) if (e.kind === 'group' && e.items.some((i) => isActive(i.href, pathname) || (!!i.under && isActive(`/${i.under.join('/')}`, pathname)))) return e.id
  return null
}
