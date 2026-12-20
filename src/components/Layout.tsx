import { Link, useRouterState } from '@tanstack/react-router'
import { lazy, Suspense, useEffect, useState, type CSSProperties } from 'react'
import { localeFromPath, siblingLocalePath } from '../lib/i18n'
import { isLocaleEnabled } from '../lib/locales'
import { ScrollProgress } from './ScrollProgress'
import { openConsent } from './ConsentBanner'
import { gaEnabled } from '../lib/analytics'
import { clarityEnabled } from '../lib/clarity'
import { Shamseh } from './Ornament'
import { AccountButton } from './account/AccountButton'
import { NavIcon } from './nav/NavIcon'
import { Dropdown } from './nav/Dropdown'
import { NavLink } from './nav/NavLink'
import { NavSheet, SHEET_ID } from './nav/NavSheet'
import { activeGroup, FA_BAR, footerColumns, groupItems, isActive, isCurrent, navFor, sheetSections, type NavLinkItem } from './nav/menu'
import './nav/nav.css'

// The search dialog and its index (all dynasties, rulers, events and places) load on first use, not with every page.
const loadSearch = () => import('./Search')
const SearchDialog = lazy(() => loadSearch().then((m) => ({ default: m.SearchDialog })))
const prefetchSearch = () => { void loadSearch().then((m) => m.prefetchSearchIndex()) }

export function Header() {
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const locale = localeFromPath(pathname)
  const [open, setOpen] = useState(false)
  const [searchUsed, setSearchUsed] = useState(false)
  const [menu, setMenu] = useState(false)
  const openSearch = () => { setSearchUsed(true); setOpen(true) }
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !(e.target instanceof HTMLInputElement))) { e.preventDefault(); setSearchUsed(true); setOpen(true) }
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [])
  const nav = navFor(locale)
  // Persian: a bottom bar on phones instead of the drawer; its «فهرست» button opens every section in a sheet
  const bottomBar = locale === 'fa'
  const current = activeGroup(nav, pathname)
  const [dd, setDd] = useState<string | null>(null)
  const [acc, setAcc] = useState<string | null>(current)
  const [sheet, setSheet] = useState(false)
  // a page change closes every menu
  useEffect(() => { setDd(null); setMenu(false); setSheet(false) }, [pathname])
  useEffect(() => {
    if (!menu) return
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setMenu(false); document.getElementById('mobile-nav-toggle')?.focus() } }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [menu])
  const here = (href: string) => (isActive(href, pathname) ? ('page' as const) : undefined)
  const topLinks = nav.filter((e): e is Extract<typeof e, { kind: 'link' }> => e.kind === 'link')
  // the sheet's large tiles: the plain destinations of the top row
  const doors: NavLinkItem[] = topLinks
  // on a page that none of the bar's destinations stands for, «فهرست» is the lit one: the reader is somewhere in the list
  const inList = bottomBar && !FA_BAR.some((l) => isCurrent(l, pathname))
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:right-2 focus:z-[60] glass rounded-lg px-6 py-3 min-w-11 min-h-11">{locale === 'en' ? 'Skip to content' : 'پرش به محتوا'}</a>
      <header className="site-header sticky top-0 z-40 border-b border-gold/15 bg-night/70 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl flex items-center justify-between gap-4 px-4 h-16">
          <Link to="/" className="flex items-center gap-2 font-black text-lg min-h-11"><Shamseh className="size-8" /><span className="text-gilded">{locale === 'en' ? 'Iran History' : 'تاریخ ایران'}</span></Link>
          <nav aria-label={locale === 'en' ? 'Main navigation' : 'ناوبری اصلی'} className="ih-nav hidden lg:flex items-center gap-1">
            {nav.map((e) => e.kind === 'link' ? (
              <NavLink key={e.href} href={e.href} title={e.hint} aria-current={isCurrent(e, pathname) ? 'page' : undefined} className={`ih-dd-trigger ${isCurrent(e, pathname) ? 'ih-dd-active' : ''}`}>{e.icon && <NavIcon kind={e.icon} />}{e.label}</NavLink>
            ) : (
              <Dropdown key={e.id} testId={`nav-${e.id}`} label={<>{e.icon && <NavIcon kind={e.icon} />}{e.label}</>} special={e.special} active={current === e.id} open={dd === e.id} onOpenChange={(o) => setDd(o ? e.id : null)} panelClassName={e.sections.length > 1 ? 'ih-mega' : ''}>
                <div className="ih-mega-grid" style={{ '--cols': e.sections.length } as CSSProperties}>
                  {e.sections.map((sec, n) => (
                    <div key={sec.title ?? n} role="group" aria-label={sec.title} className="ih-mega-sec">
                      {sec.title && <p className="ih-mega-title" aria-hidden="true">{sec.title}</p>}
                      {sec.items.map((i) => (
                        <NavLink key={i.href} role="menuitem" tabIndex={-1} href={i.href} aria-current={here(i.href)} className="ih-dd-item" onClick={() => setDd(null)}>
                          <span>{i.label}{i.isNew && <span className="ih-dd-new">{locale === 'en' ? 'new' : 'تازه'}</span>}</span>
                          {i.hint && <small>{i.hint}</small>}
                        </NavLink>
                      ))}
                    </div>
                  ))}
                </div>
                {locale === 'fa' && <NavLink role="menuitem" tabIndex={-1} href="/explore" className="ih-mega-all" onClick={() => setDd(null)}>همهٔ بخش‌های سایت در «کاوش»</NavLink>}
              </Dropdown>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            {isLocaleEnabled('en') && (
              <a
                href={siblingLocalePath(pathname)}
                className="inline-flex glass rounded-full px-3 sm:px-4 py-2 text-sm hover:border-gold min-h-11 items-center"
                hrefLang={pathname.startsWith('/en') ? 'fa' : 'en'}
                title={pathname.startsWith('/en') ? 'نسخهٔ فارسی' : 'English'}
              >
                {locale === 'en' ? 'فا' : 'EN'}
              </a>
            )}
            <button onClick={openSearch} onPointerEnter={prefetchSearch} onFocus={prefetchSearch} className={`${bottomBar ? 'hidden lg:flex' : 'flex'} glass rounded-full px-5 py-2.5 text-sm items-center gap-2 hover:border-gold/60 transition-colors min-h-11 min-w-11`} aria-label={locale === 'en' ? 'Search (Ctrl+K)' : 'جست‌وجو (Ctrl+K)'}>
              <span aria-hidden="true">⌕</span><span className={`hidden ${bottomBar ? 'xl:inline' : 'sm:inline'} text-ivory/70`}>{locale === 'en' ? 'Search' : 'جست‌وجو'}</span><kbd className="hidden xl:inline text-[0.65rem] text-ivory/40">Ctrl K</kbd>
            </button>
            {locale === 'fa' && <AccountButton open={dd === 'account'} onOpenChange={(o) => setDd(o ? 'account' : null)} />}
            {!bottomBar && <button id="mobile-nav-toggle" type="button" className="lg:hidden glass rounded-full size-11" aria-expanded={menu} aria-controls="mobile-nav" aria-label={locale === 'en' ? 'Menu' : 'منو'} onClick={() => setMenu((m) => !m)}>☰</button>}
          </div>
        </div>
        {menu && !bottomBar && (
          <nav id="mobile-nav" aria-label={locale === 'en' ? 'Mobile navigation' : 'ناوبری موبایل'} className="ih-drawer lg:hidden">
            {nav.map((e) => e.kind === 'link' ? (
              <div key={e.href} className="ih-acc-section"><NavLink href={e.href} aria-current={here(e.href)} className="ih-acc-link" onClick={() => setMenu(false)}>{e.label}</NavLink></div>
            ) : (
              <div key={e.id} className="ih-acc-section">
                <button type="button" className="ih-acc-btn" aria-expanded={acc === e.id} aria-controls={`acc-${e.id}`} data-active={current === e.id || undefined} onClick={() => setAcc((a) => (a === e.id ? null : e.id))}>
                  <span>{e.label}</span>
                  <svg className="ih-dd-chev" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </button>
                <ul id={`acc-${e.id}`} className="ih-acc-list" hidden={acc !== e.id}>
                  {groupItems(e).map((i) => (
                    <li key={i.href}><NavLink href={i.href} aria-current={here(i.href)} onClick={() => setMenu(false)}>{i.label}{i.isNew && <span className="ih-dd-new">{locale === 'en' ? 'new' : 'تازه'}</span>}</NavLink></li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        )}
        <ScrollProgress />
      </header>
      {bottomBar && (
        <nav aria-label="ناوبری پایین" className="ih-bottom lg:hidden">
          {FA_BAR.slice(0, 2).map((e) => (
            <NavLink key={e.href} href={e.href} aria-current={isCurrent(e, pathname) ? 'page' : undefined} className="ih-bottom-item">
              {e.icon && <NavIcon kind={e.icon} />}<span>{e.label}</span>
            </NavLink>
          ))}
          <button id="nav-sheet-toggle" type="button" className="ih-bottom-item ih-bottom-list" data-active={inList || undefined} aria-haspopup="dialog" aria-expanded={sheet} aria-controls={SHEET_ID} onClick={() => setSheet(true)}>
            <NavIcon kind="menu" /><span>فهرست</span>
          </button>
          <button type="button" className="ih-bottom-item" onClick={openSearch} onPointerEnter={prefetchSearch} onFocus={prefetchSearch} aria-label="جست‌وجو">
            <NavIcon kind="search" /><span aria-hidden="true">جست‌وجو</span>
          </button>
          {FA_BAR.slice(2).map((e) => (
            <NavLink key={e.href} href={e.href} aria-current={isCurrent(e, pathname) ? 'page' : undefined} className="ih-bottom-item">
              {e.icon && <NavIcon kind={e.icon} />}<span>{e.label}</span>
            </NavLink>
          ))}
        </nav>
      )}
      {sheet && bottomBar && <NavSheet title="فهرست سایت" closeLabel="بستن فهرست" doors={doors} sections={sheetSections(locale)} pathname={pathname} onClose={() => setSheet(false)} returnTo="nav-sheet-toggle" />}
      {searchUsed && <Suspense fallback={null}><SearchDialog open={open} onClose={() => setOpen(false)} /></Suspense>}
    </>
  )
}

export function BackToTop() {
  const isEn = useRouterState({ select: (s) => s.location.pathname.startsWith('/en') })
  const [show, setShow] = useState(false)
  useEffect(() => {
    const f = () => setShow(window.scrollY > 640)
    window.addEventListener('scroll', f, { passive: true }); f()
    return () => window.removeEventListener('scroll', f)
  }, [])
  return (
    <button
      type="button"
      aria-label={isEn ? 'Back to top' : 'بازگشت به بالا'}
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      tabIndex={show ? 0 : -1}
      className={`fixed bottom-[calc(var(--bottom-nav-h,0px)+6rem)] right-4 lg:bottom-6 sm:right-6 z-40 grid place-items-center size-12 rounded-full bg-gradient-to-br from-gold to-[#9c6f1f] text-night text-xl font-black shadow-lg shadow-gold/30 transition-[opacity,scale] duration-300 motion-reduce:transition-none ${show ? 'opacity-100 scale-100 hover:scale-110 active:scale-[.92]' : 'opacity-0 scale-60 pointer-events-none'}`}
    >↑</button>
  )
}

/** Where readers write to the site. */
export const CONTACT_EMAIL = 'hi@iiraan.com'

export function Footer() {
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const isEn = pathname.startsWith('/en')
  if (pathname === '/') return <HomeFooter />
  const t = isEn
    ? {
        brand: 'Iran History',
        blurb: 'A free, sourced reference for the history of Iran, from Elam to today.',
        explore: 'Explore',
        events: 'Key events',
        about: 'About this site',
        license: 'Text under the MIT licence. Map lines from Natural Earth (public domain). Vazirmatn typeface by Saber Rastikerdar (rest in peace; OFL).',
        contact: 'A thought, a suggestion or a correction? We would be glad to hear from you. Write to us:',
        cookies: 'Cookie settings',
        exploreAria: 'Footer links',
        eventsAria: 'Key events',
      }
    : {
        brand: 'تاریخ ایران',
        blurb: 'مرجعی آزاد و منبع‌دار برای تاریخ ایران، از ایلام تا امروز.',
        explore: 'گشت‌وگذار',
        events: 'رویدادهای کلیدی',
        about: 'دربارهٔ سایت',
        license: 'متن تحت مجوز MIT. خطوط نقشه از Natural Earth (مالکیت عمومی). قلم وزیرمتن از صابر راستی‌کردار (روحش شاد؛ مجوز OFL).',
        contact: 'حرفی، پیشنهادی یا نکته‌ای دارید؟ خوشحال می‌شویم از شما بشنویم. برای تماس با ما ایمیل بزنید:',
        cookies: 'تنظیمات کوکی',
        exploreAria: 'پیوندهای پانویس',
        eventsAria: 'رویدادهای کلیدی',
      }
  const explore = isEn
    ? [
        { href: '/en/shahnameh', label: 'Shahnameh' },
        { href: '/en/cylinder', label: 'Cyrus Cylinder' },
        { href: '/en/archives', label: 'Persepolis archives' },
        { href: '/en/kings', label: 'English ruler pages' },
        { href: '/timeline', label: 'Timeline' },
        { href: '/kings', label: 'Rulers at a glance' },
        { href: '/en/property', label: 'Property rights' },
        { href: '/en/about', label: 'Method and sources' },
      ]
    : []
  // Persian: the same sections as the header's panels and the phone's list, as columns
  const columns = isEn ? [] : footerColumns()
  const events = isEn
    ? [
        { href: '/en/event/mashruteh', title: 'The Constitutional Revolution', kicker: '1905–1911' },
        { href: '/en/event/28-mordad', title: '19 August 1953', kicker: '28 Mordad 1332' },
        { href: '/en/event/jashn-2500', title: 'The 2,500-year celebrations', kicker: 'October 1971' },
        { href: '/en/battle/carrhae', title: 'The Battle of Carrhae', kicker: '53 BCE' },
      ]
    : [
        { href: '/event/dey-1404', title: 'جاویدنامان ۱۸ و ۱۹ دی', kicker: 'دی ۱۴۰۴' },
        { href: '/event/mashruteh', title: 'انقلاب مشروطه', kicker: '۱۲۸۵ خورشیدی' },
        { href: '/event/28-mordad', title: '۲۸ مرداد ۱۳۳۲', kicker: 'کودتای ۱۹۵۳' },
        { href: '/event/jashn-2500', title: 'جشن‌های ۲۵۰۰ ساله', kicker: 'مهر ۱۳۵۰' },
        { href: '/battle/carrhae', title: 'نبرد حران', kicker: '۵۳ پیش از میلاد' },
      ]
  const cookies = (gaEnabled() || clarityEnabled()) && (
    <button type="button" onClick={openConsent} className="hover:text-gold py-2 min-h-11 text-start shrink-0">
      {t.cookies}
    </button>
  )
  return (
    <footer className="site-footer mt-24 relative border-t border-gold/20 bg-gradient-to-b from-lapis/25 via-[#0a1733] to-[#070f24]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-gold/60 to-transparent" aria-hidden="true" />
      <div className="mx-auto max-w-7xl px-4 pt-14 pb-40 sm:pb-28">
        <div className={`grid gap-10 sm:grid-cols-2 text-sm text-ivory/65 ${isEn ? 'lg:grid-cols-4' : 'lg:grid-cols-[1.15fr_1fr_1fr_1fr_1.15fr]'}`}>
          <div>
            <p className="flex items-center gap-2.5 text-gilded font-black text-lg">
              <Shamseh className="size-8 opacity-90" />
              <span>{t.brand}</span>
            </p>
            <p className="mt-4 leading-8 max-w-xs">{t.blurb}</p>
            <p className="mt-4 leading-8 max-w-xs">{t.contact}</p>
            <a href={`mailto:${CONTACT_EMAIL}`} dir="ltr" className="mt-2 inline-flex min-h-11 items-center break-all text-gold hover:underline">{CONTACT_EMAIL}</a>
          </div>
          {isEn ? (
            <nav aria-label={t.exploreAria}>
              <p className="text-[0.7rem] font-bold tracking-[0.18em] uppercase text-gold mb-4">{t.explore}</p>
              <ul className="flex flex-col">
                {explore.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} className="hover:text-gold py-2 inline-block min-h-11 transition-colors">{l.label}</a>
                  </li>
                ))}
              </ul>
            </nav>
          ) : (
            <nav aria-label={t.exploreAria} className="ft-cols sm:col-span-2 lg:col-span-3 grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-8">
              {columns.map((c) => (
                <div key={c.title}>
                  <p className="ft-title text-[0.78rem] font-extrabold text-gold mb-3">{c.title}</p>
                  <ul className="flex flex-col">
                    {c.items.map((l) => (
                      <li key={l.href}>
                        <a href={l.href} aria-current={isActive(l.href, pathname) ? 'page' : undefined} className="ft-link inline-flex items-center min-h-11 py-1.5 leading-7 hover:text-gold aria-[current=page]:text-gold-bright transition-colors">{l.label}</a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          )}
          <nav aria-label={t.eventsAria}>
            <p className="text-[0.7rem] font-bold tracking-[0.18em] uppercase text-gold mb-4">{t.events}</p>
            <ul className="flex flex-col gap-2">
              {events.map((e) => (
                <li key={e.href}>
                  <a href={e.href} aria-current={pathname === e.href ? 'page' : undefined} className={`group block rounded-2xl border px-4 py-3 hover:border-gold/50 hover:bg-gold/5 transition-colors min-h-11 ${pathname === e.href ? 'border-gold/60 bg-gold/10' : 'border-gold/15 bg-night/20'}`}>
                    <span className="block text-[0.7rem] font-bold tracking-wide text-turquoise-soft">{e.kicker}</span>
                    <span className="mt-1 block font-black text-gold-bright group-hover:text-gold">{e.title}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          {isEn && (
            <div>
              <p className="text-[0.7rem] font-bold tracking-[0.18em] uppercase text-gold mb-4">{t.about}</p>
              <p className="leading-8">{t.license}</p>
              {cookies}
            </div>
          )}
        </div>
        {!isEn && (
          <div className="mt-12 flex flex-col gap-2 border-t border-gold/15 pt-6 text-[0.8rem] leading-7 text-ivory/55 md:flex-row md:items-center md:justify-between md:gap-8">
            <p className="max-w-3xl">{t.license}</p>
            {cookies}
          </div>
        )}
      </div>
    </footer>
  )
}

/** The home page's own footer: five doors and nothing more (the full list lives on /explore). There is no contact
 * page; «تماس» opens a letter to the site's address. */
export const HOME_FOOTER_LINKS = [
  { href: '/explore', label: 'کاوش' },
  { href: '/whats-new', label: 'تازه‌های سایت' },
  { href: '/about', label: 'دربارهٔ ما' },
  { href: '/about#refs-h', label: 'منابع' },
  { href: '/about#privacy', label: 'حریم خصوصی' },
  { href: `mailto:${CONTACT_EMAIL}`, label: 'تماس' },
] as const

function HomeFooter() {
  return (
    <footer className="site-footer home-footer border-t border-gold/20 bg-[#071b1d]">
      <nav aria-label="پیوندهای پانویس" className="mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-x-2 px-4 py-6 text-sm text-ivory/75">
        {HOME_FOOTER_LINKS.map((l) => (
          <a key={l.href} href={l.href} className="inline-flex min-h-11 items-center px-3 hover:text-gold">{l.label}</a>
        ))}
        {(gaEnabled() || clarityEnabled()) && <button type="button" onClick={openConsent} className="inline-flex min-h-11 items-center px-3 hover:text-gold">تنظیمات کوکی</button>}
      </nav>
    </footer>
  )
}
