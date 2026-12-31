/* The site's navigation as data. The header shows a few top-level entries; a group opens a panel of titled sections
 * (desktop), and the same sections fill the phone's «فهرست» sheet and the footer columns. Labels and hints of the
 * Persian links come from the /explore catalog, so a page is named the same way everywhere.
 * Keep the top level short; a new page goes into a section, not next to «امروز». */
import type { Locale } from '../../lib/i18n'
import { EXPLORE_GROUPS } from '../explore/catalog'
import { FRESH_PATHS } from '../../data/menuFresh'

export type NavIcon = 'today' | 'caravan' | 'explore' | 'me' | 'history' | 'culture' | 'menu'
export interface NavLinkItem { href: string; label: string; isNew?: boolean; hint?: string; /** sub-pages that live under another path, as path segments, e.g. ['province'] for /province/… */ under?: string[]; /** other sections this destination stands for (marked current there too) */ also?: string[]; icon?: NavIcon }
export interface NavSection { title?: string; items: NavLinkItem[] }
export interface NavGroup { kind: 'group'; id: string; label: string; special?: boolean; icon?: NavIcon; sections: NavSection[]; /** page families that belong to this group without being in its lists, each as path segments: ['king'] for /king/… */ covers?: string[][] }
export type NavEntry = ({ kind: 'link'; special?: boolean } & NavLinkItem) | NavGroup

/** At most this many entries sit in the top row. */
export const MAX_TOP_LEVEL = 6

const CATALOG = new Map(EXPLORE_GROUPS.flatMap((g) => g.links).map((l) => [l.href, l]))
/** A page as the /explore catalog names it. */
const FRESH = new Set(FRESH_PATHS)
/** The «تازه» mark is not written by hand: a page has it while its entry in «تازه‌ها» is recent (data/menuFresh.ts). */
function page(href: string, extra: Partial<NavLinkItem> = {}): NavLinkItem {
  const l = CATALOG.get(href)
  if (!l) throw new Error(`menu: ${href} is not in the explore catalog`)
  return { href: l.href, label: l.label, hint: l.hint, ...extra, ...(FRESH.has(href) ? { isNew: true } : {}) }
}
/** A section shows this many choices at once; the rest wait behind «بیشتر». Fresh pages come first (three at most). */
export const MAIN_VISIBLE = 7
const MAX_FRESH_UP = 3
function arrange(items: NavLinkItem[]): NavLinkItem[] {
  const fresh = items.filter((i) => i.isNew).slice(0, MAX_FRESH_UP)
  return [...fresh, ...items.filter((i) => !fresh.includes(i))]
}
/** The choices a section shows at once, and those behind «بیشتر». */
export const splitSection = (s: NavSection) => ({ main: s.items.slice(0, MAIN_VISIBLE), more: s.items.slice(MAIN_VISIBLE) })

/** The section of /explore that lists every dynasty with its rulers. */
export const DYNASTIES_HREF = '/explore#dynasties'

const HISTORY: NavGroup = {
  kind: 'group', id: 'history', label: 'تاریخ', icon: 'history',
  covers: [['dynasty'], ['king'], ['era'], ['event'], ['battle'], ['luminary']],
  sections: [
    { title: 'فرمانروایان و دودمان‌ها', items: arrange([
      { href: DYNASTIES_HREF, label: 'دودمان‌ها و فرمانروایان', hint: 'همه، به ترتیب زمان' },
      page('/timeline'),
      page('/kings'),
      page('/luminaries'),
      page('/lineage'),
      page('/civilizations'),
      page('/houses'),
      page('/king/cyrus-ii'),
      page('/king/darius-i'),
      page('/property'),
    ]) },
    { title: 'رویدادها و نبردها', items: arrange([
      page('/event/dey-1404'),
      page('/event/mashruteh'),
      page('/event/28-mordad'),
      page('/event/jashn-2500'),
      page('/battle/carrhae'),
      page('/battles'),
      page('/decisions'),
      page('/capitals'),
      page('/qabaleh'),
      page('/house'),
    ]) },
    { title: 'دوره‌ها و سال‌ها', items: arrange([
      page('/era/ancient'),
      page('/era/classical'),
      page('/era/medieval'),
      page('/era/early-modern'),
      page('/era/modern'),
      page('/contemporaries'),
      page('/sync'),
      page('/myths'),
      page('/everyday'),
      page('/rights-ledger'),
    ]) },
  ],
}

const CULTURE: NavGroup = {
  kind: 'group', id: 'culture', label: 'فرهنگ و ادب', icon: 'culture',
  covers: [['province'], ['place'], ['monuments']],
  sections: [
    { title: 'ادبیات و اسناد', items: arrange([
      page('/library'),
      page('/shahnameh'),
      page('/library/safarnameh'),
      page('/cylinder'),
      page('/archives'),
      page('/inscriptions'),
      page('/letters'),
      page('/nuqal'),
      page('/music'),
      page('/arts'),
    ]) },
    { title: 'مردم، واژه‌ها و پول', items: arrange([
      page('/women'),
      page('/words'),
      page('/loanwords'),
      page('/coins'),
      page('/purchasing-power'),
      page('/trade-routes'),
      page('/chapar'),
      page('/engineering'),
      page('/astronomy'),
      page('/monuments'),
    ]) },
    { title: 'جشن‌ها و جاها', items: arrange([
      page('/festivals'),
      page('/weddings'),
      page('/heritage'),
      page('/geometry'),
      page('/cuisine'),
      page('/roads'),
      page('/provinces'),
      page('/atlas'),
      page('/place/bisotun'),
      page('/scripts'),
    ]) },
  ],
}

const ME: NavGroup = {
  kind: 'group', id: 'me', label: 'من', icon: 'me',
  covers: [['me'], ['anjoman']],
  sections: [
    { title: 'سفر من', items: arrange([
      page('/start'),
      page('/passport'),
      page('/journeys'),
      page('/following'),
      page('/weekly'),
      page('/notebook'),
      page('/pocket'),
      page('/ask'),
      page('/medals'),
    ]) },
    { title: 'تو در تاریخ', items: arrange([
      page('/compass'),
      page('/versus'),
      page('/birthday'),
      page('/birthday/year'),
      page('/name'),
      page('/city'),
      page('/family-scroll'),
      page('/birthday/compare'),
      page('/between'),
      page('/greeting'),
    ]) },
    { title: 'بازی و هر روز', items: arrange([
      page('/whats-new'),
      page('/anjoman'),
      page('/chistan'),
      page('/quiz'),
      page('/dilemma'),
      page('/ancient-games'),
      page('/calendar'),
      page('/today/daftar'),
      page('/abjad'),
      page('/name-poem'),
    ]) },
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
