/* The site's navigation as data. The header shows a few top-level entries; a group opens a panel of titled sections
 * (desktop), and the same sections fill the phone's «فهرست» sheet and the footer columns. Labels and hints of the
 * Persian links come from the /explore catalog, so a page is named the same way everywhere.
 * Keep the top level short; a new page goes into a section, not next to «امروز». */
import type { Locale } from '../../lib/i18n'
import { EXPLORE_GROUPS } from '../explore/catalog'

export type NavIcon = 'today' | 'caravan' | 'explore' | 'me' | 'history' | 'culture' | 'menu'
export interface NavLinkItem { href: string; label: string; isNew?: boolean; hint?: string; /** sub-pages that live under another path, as path segments, e.g. ['province'] for /province/… */ under?: string[]; /** other sections this destination stands for (marked current there too) */ also?: string[]; icon?: NavIcon }
export interface NavSection { title?: string; items: NavLinkItem[] }
export interface NavGroup { kind: 'group'; id: string; label: string; special?: boolean; icon?: NavIcon; sections: NavSection[]; /** page families that belong to this group without being in its lists, each as path segments: ['king'] for /king/… */ covers?: string[][] }
export type NavEntry = ({ kind: 'link'; special?: boolean } & NavLinkItem) | NavGroup

/** At most this many entries sit in the top row. */
export const MAX_TOP_LEVEL = 6

const CATALOG = new Map(EXPLORE_GROUPS.flatMap((g) => g.links).map((l) => [l.href, l]))
/** A page as the /explore catalog names it. */
function page(href: string, extra: Partial<NavLinkItem> = {}): NavLinkItem {
  const l = CATALOG.get(href)
  if (!l) throw new Error(`menu: ${href} is not in the explore catalog`)
  return { href: l.href, label: l.label, hint: l.hint, ...extra }
}

/** The section of /explore that lists every dynasty with its rulers. */
export const DYNASTIES_HREF = '/explore#dynasties'

const HISTORY: NavGroup = {
  kind: 'group', id: 'history', label: 'تاریخ', icon: 'history',
  covers: [['dynasty'], ['king'], ['era'], ['event'], ['battle'], ['luminary']],
  sections: [
    { title: 'از آغاز تا امروز', items: [
      { href: DYNASTIES_HREF, label: 'دودمان‌ها و فرمانروایان', hint: 'همه، به ترتیب زمان' },
      page('/timeline'),
      page('/kings'),
      page('/luminaries', { isNew: true }),
      page('/lineage', { isNew: true }),
      page('/civilizations'),
      page('/houses', { isNew: true }),
      page('/king/cyrus-ii'),
      page('/king/darius-i'),
      page('/property'),
    ] },
    { title: 'رویدادهای کلیدی', items: [
      page('/event/dey-1404'),
      page('/event/mashruteh'),
      page('/event/28-mordad'),
      page('/event/jashn-2500'),
      page('/battle/carrhae'),
      page('/battles', { isNew: true }),
      page('/decisions', { isNew: true }),
      page('/capitals', { isNew: true }),
      page('/qabaleh', { isNew: true }),
      page('/house', { isNew: true }),
    ] },
    { title: 'دوره‌ها و سال‌ها', items: [
      page('/era/ancient'),
      page('/era/classical'),
      page('/era/medieval'),
      page('/era/early-modern'),
      page('/era/modern'),
      page('/contemporaries'),
      page('/sync', { isNew: true }),
      page('/myths', { isNew: true }),
      page('/everyday'),
      page('/rights-ledger', { isNew: true }),
    ] },
  ],
}

const CULTURE: NavGroup = {
  kind: 'group', id: 'culture', label: 'فرهنگ و ادب', icon: 'culture',
  covers: [['province'], ['place'], ['monuments']],
  sections: [
    { title: 'ادبیات و اسناد', items: [
      page('/library'),
      page('/shahnameh'),
      page('/cylinder'),
      page('/archives'),
      page('/inscriptions'),
      page('/nuqal'),
      page('/music', { isNew: true }),
      page('/arts', { isNew: true }),
      page('/letters', { isNew: true }),
      page('/scripts', { isNew: true }),
    ] },
    { title: 'مردم، واژه‌ها و پول', items: [
      page('/women'),
      page('/words'),
      page('/loanwords', { isNew: true }),
      page('/coins', { isNew: true }),
      page('/purchasing-power', { isNew: true }),
      page('/trade-routes', { isNew: true }),
      page('/chapar', { isNew: true }),
      page('/engineering', { isNew: true }),
      page('/astronomy', { isNew: true }),
      page('/monuments'),
    ] },
    { title: 'جشن‌ها و جاها', items: [
      page('/library/safarnameh', { isNew: true }),
      page('/festivals'),
      page('/greeting'),
      page('/heritage'),
      page('/geometry', { isNew: true }),
      page('/cuisine', { isNew: true }),
      page('/roads'),
      page('/provinces'),
      page('/atlas'),
      page('/place/bisotun'),
    ] },
  ],
}

const ME: NavGroup = {
  kind: 'group', id: 'me', label: 'من', icon: 'me',
  covers: [['me'], ['anjoman']],
  sections: [
    { title: 'سفر من', items: [
      page('/passport'),
      page('/following'),
      page('/journeys'),
      page('/weekly'),
      page('/ask'),
      page('/notebook'),
      page('/pocket'),
      page('/medals'),
      page('/start'),
    ] },
    { title: 'تو در تاریخ', items: [
      page('/compass'),
      page('/versus'),
      page('/birthday'),
      page('/birthday/year'),
      page('/birthday/compare'),
      page('/name'),
      page('/city'),
      page('/family-scroll', { isNew: true }),
    ] },
    { title: 'هر روز', items: [
      page('/anjoman', { isNew: true }),
      page('/ancient-games', { isNew: true }),
      page('/chistan'),
      page('/quiz'),
      page('/dilemma'),
      page('/calendar'),
      page('/today/daftar'),
      page('/whats-new', { isNew: true }),
    ] },
  ],
}

/** The Persian header: two plain destinations, three groups that open a panel, and «کاوش» for the whole list. */
const FA: NavEntry[] = [
  { kind: 'link', href: '/today', label: 'امروز', icon: 'today', hint: 'هر روز یک برگ از تاریخ' },
  { kind: 'link', href: '/', label: 'کاروان', icon: 'caravan', hint: 'خانه و سفر روزانه' },
  HISTORY,
  CULTURE,
  ME,
  { kind: 'link', href: '/explore', label: 'کاوش', icon: 'explore', hint: 'همهٔ بخش‌های سایت در یک صفحه' },
]

/** The phone's bottom bar: three destinations; «فهرست» and search are buttons beside them. */
export const FA_BAR: readonly NavLinkItem[] = [
  { href: '/today', label: 'امروز', icon: 'today' },
  { href: '/', label: 'کاروان', icon: 'caravan' },
  { href: '/passport', label: 'من', icon: 'me', also: ME.sections.flatMap((s) => s.items.map((i) => i.href)).concat('/me') },
]

/** Pages that close the full list: about the site itself. */
export const FA_ABOUT: NavSection = { title: 'دربارهٔ سایت', items: [page('/about'), page('/about#privacy'), page('/contribute')] }

const EN: NavEntry[] = [
  { kind: 'link', href: '/', label: 'Home' },
  { kind: 'group', id: 'library', label: 'Sources', special: true, sections: [{ items: [
    { href: '/en/shahnameh', label: 'Shahnameh' },
    { href: '/en/cylinder', label: 'Cyrus Cylinder' },
    { href: '/en/archives', label: 'Persepolis archives' },
  ] }] },
  { kind: 'group', id: 'history', label: 'History', sections: [{ items: [
    { href: '/timeline', label: 'Timeline' },
    { href: '/en/kings', label: 'Rulers', under: ['en', 'king'] },
    { href: '/en/king/darius-i', label: 'Darius the Great' },
    { href: '/en/property', label: 'Property rights' },
  ] }] },
  { kind: 'group', id: 'events', label: 'Events', sections: [{ items: [
    { href: '/en/event/mashruteh', label: 'The Constitutional Revolution' },
    { href: '/en/event/28-mordad', label: '19 August 1953' },
    { href: '/en/event/jashn-2500', label: 'The 2,500-year celebrations' },
    { href: '/en/battle/carrhae', label: 'The Battle of Carrhae' },
  ] }] },
  { kind: 'link', href: '/en/about', label: 'About' },
]

export function navFor(locale: Locale): NavEntry[] {
  return locale === 'en' ? EN : FA
}

export const groupItems = (g: NavGroup): NavLinkItem[] => g.sections.flatMap((s) => s.items)

/** The phone's full list: every section of every group, with today and the about pages around them. */
export function sheetSections(locale: Locale): NavSection[] {
  const groups = navFor(locale).filter((e): e is NavGroup => e.kind === 'group')
  if (locale === 'en') return groups.map((g) => ({ title: g.label, items: groupItems(g) }))
  return [...groups.flatMap((g) => g.sections), FA_ABOUT]
}

const clean = (p: string) => (p.length > 1 ? p.replace(/\/+$/, '') : p)
const hasHash = (href: string) => href.includes('#')

/** Whether a menu link is the current page (home only matches exactly; others also match their sub-pages). A link
 * to a part of a page (`/explore#dynasties`) is never «the current page». */
export function isActive(href: string, pathname: string): boolean {
  if (hasHash(href)) return false
  const h = clean(href)
  const p = clean(pathname)
  if (h === '/' || h === '/en') return p === h
  return p === h || p.startsWith(`${h}/`)
}

/** Whether a top-level link is the current destination: its own page or one of the sections it stands for. */
export const isCurrent = (e: NavLinkItem, pathname: string) => isActive(e.href, pathname) || (e.also ?? []).some((h) => isActive(h, pathname))

const inGroup = (g: NavGroup, pathname: string) =>
  groupItems(g).some((i) => isActive(i.href, pathname) || (!!i.under && isActive(`/${i.under.join('/')}`, pathname)))
  || (g.covers ?? []).some((c) => isActive(`/${c.join('/')}`, pathname))

/** A group is active when one of its links, or a page family it covers, is. */
export function activeGroup(entries: NavEntry[], pathname: string): string | null {
  for (const e of entries) if (e.kind === 'group' && inGroup(e, pathname)) return e.id
  return null
}

/** The Persian footer's link columns: the header's sections, regrouped into four lists. Key events have their own
 * cards beside them, so that section is left out here. */
export function footerColumns(): { title: string; items: NavLinkItem[] }[] {
  const sec = (id: string, n: number) => {
    const g = FA.find((e) => e.kind === 'group' && e.id === id)
    return g?.kind === 'group' ? g.sections[n]?.items ?? [] : []
  }
  return [
    { title: 'تاریخ', items: sec('history', 0) },
    { title: 'فرهنگ و ادب', items: [...sec('culture', 0), ...sec('culture', 1), ...sec('culture', 2)] },
    { title: 'سفر من', items: [...sec('me', 0), ...sec('me', 1)] },
    { title: 'هر روز', items: [{ href: '/today', label: 'امروز در تاریخ ایران' }, ...sec('me', 2), { href: '/explore', label: 'کاوش: همهٔ بخش‌ها' }, ...FA_ABOUT.items] },
  ]
}
