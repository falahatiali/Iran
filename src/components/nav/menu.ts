/* The header menu as data: a few top-level entries, the rest grouped under dropdowns (desktop) or an accordion (mobile drawer).
 * Keep the top level short; a new page goes into a group, not next to «خانه». */
import type { Locale } from '../../lib/i18n'

export type NavIcon = 'today' | 'caravan' | 'explore' | 'me'
export interface NavLinkItem { href: string; label: string; isNew?: boolean; hint?: string; /** sub-pages that live under another path, as path segments, e.g. ['province'] for /province/… */ under?: string[]; /** other sections this destination stands for (marked current there too) */ also?: string[]; icon?: NavIcon }
export type NavEntry =
  | ({ kind: 'link'; special?: boolean } & NavLinkItem)
  | { kind: 'group'; id: string; label: string; special?: boolean; items: NavLinkItem[] }

/** At most this many entries sit in the top row. */
export const MAX_TOP_LEVEL = 6

/** The Persian header: exactly the four destinations (search is the fifth, a button). Everything else is on /explore. */
const FA: NavEntry[] = [
  { kind: 'link', href: '/today', label: 'امروز', icon: 'today' },
  { kind: 'link', href: '/', label: 'کاروان', icon: 'caravan' },
  { kind: 'link', href: '/explore', label: 'کاوش', icon: 'explore' },
  { kind: 'link', href: '/passport', label: 'من', icon: 'me', hint: 'گذرنامه، تولد و دنبال‌شده‌ها', also: ['/birthday', '/name', '/city', '/following', '/me'] },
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

/** Whether a top-level link is the current destination: its own page or one of the sections it stands for. */
export const isCurrent = (e: NavLinkItem, pathname: string) => isActive(e.href, pathname) || (e.also ?? []).some((h) => isActive(h, pathname))

/** A group is active when one of its links is. */
export function activeGroup(entries: NavEntry[], pathname: string): string | null {
  for (const e of entries) if (e.kind === 'group' && e.items.some((i) => isActive(i.href, pathname) || (!!i.under && isActive(`/${i.under.join('/')}`, pathname)))) return e.id
  return null
}
