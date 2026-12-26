/* The admin's own house: a sidebar, a top bar and a plain work surface, apart from the look of the public site.
 * The layout follows the familiar dashboard pattern (side menu in groups, coloured number cards, cards with a header);
 * every style is the site's own CSS, scoped under `.adm`, so the public pages carry none of it. */
import { Link } from '@tanstack/react-router'
import { useEffect, useState, type ReactNode } from 'react'
import { Avatar } from '../account/Avatar'
import { signOut } from '../account/sync'
import { useSession } from '../comments/session'
import { can, type Permission } from '../../lib/staff'
import { RoleBadge } from './adminUi'
import './adminShell.css'

/** small line icons, drawn here so the panel needs no icon package */
const PATHS = {
  dash: 'M3 3h8v10H3zM13 3h8v6h-8zM13 11h8v10h-8zM3 15h8v6H3z',
  pin: 'M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  steps: 'M4 18h4v-4h4v-4h4V6h4',
  file: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6',
  bars: 'M4 20V10M10 20V4M16 20v-8M22 20H2',
  users: 'M16 20v-1.5A3.5 3.5 0 0 0 12.5 15h-6A3.5 3.5 0 0 0 3 18.5V20M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM21 20v-1.5a3.5 3.5 0 0 0-2.6-3.4M15.5 4.2a3.5 3.5 0 0 1 0 6.6',
  cake: 'M4 21v-8h16v8zM2 21h20M8 13V9M12 13V9M16 13V9M8 6v.01M12 6v.01M16 6v.01',
  bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0',
  mail: 'M4 6h16v12H4zM4 7l8 6 8-6',
  chat: 'M4 5h16v11H9l-5 4z',
  pen: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4',
  city: 'M3 21h18M5 21V8l6-3v16M11 21V11l8 3v7M8 11v.01M8 15v.01M15 17v.01',
  gem: 'M6 3h12l4 6-10 12L2 9zM2 9h20M9 3l-2 6 5 12 5-12-2-6',
  game: 'M6 9h12a4 4 0 0 1 3.9 4.8l-.8 3.6A2.5 2.5 0 0 1 18.6 19a2.5 2.5 0 0 1-2-.9L15 16.5H9L7.4 18.1a2.5 2.5 0 0 1-2 .9 2.5 2.5 0 0 1-2.5-1.6l-.8-3.6A4 4 0 0 1 6 9zM8 12v4M6 14h4M15.5 13h.01M17.5 15h.01',
  shield: 'M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6zM12 8v5M12 16v.01',
  out: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
  menu: 'M4 6h16M4 12h16M4 18h16',
  exit: 'M10 4H5v16h5M15 8l4 4-4 4M19 12H9',
  pulse: 'M3 12h4l2.5-7 4 14 2.5-7h5',
  key: 'M14.5 10a4.5 4.5 0 1 0-4 4.47V21h3v-2h2v-2h2v-3.5M8.5 9.5v.01',
} as const
type IconName = keyof typeof PATHS
function Icon({ name }: { name: IconName }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PATHS[name]} /></svg>
}

/** every door names the right that opens it; the server refuses the same calls without it */
type Item = { to: string; label: string; icon: IconName; perm: Permission; also?: string[] }
export const ADMIN_NAV: { title: string; items: Item[] }[] = [
  { title: 'داشبورد', items: [{ to: '/admin', label: 'نمای کلی', icon: 'dash', perm: 'users.view' }] },
  { title: 'گزارش‌ها', items: [
    { to: '/admin/audience', label: 'مخاطبان', icon: 'pin', perm: 'analytics.view' },
    { to: '/admin/visits', label: 'بازدیدها', icon: 'steps', perm: 'analytics.view' },
    { to: '/admin/pages', label: 'صفحه‌ها', icon: 'file', perm: 'analytics.view' },
    { to: '/admin/features', label: 'قدم‌ها', icon: 'bars', perm: 'analytics.view' },
    { to: '/admin/games', label: 'بازی‌ها', icon: 'game', perm: 'analytics.view' },
  ] },
  { title: 'مردم', items: [
    { to: '/admin/users', label: 'کاربران', icon: 'users', perm: 'users.view', also: ['/admin/reader'] },
    { to: '/admin/roles', label: 'نقش‌ها و دسترسی‌ها', icon: 'key', perm: 'users.view' },
    { to: '/admin/birthdays', label: 'آمار تولدها', icon: 'cake', perm: 'analytics.view' },
    { to: '/admin/retention', label: 'یادآوری‌ها', icon: 'bell', perm: 'analytics.view' },
    { to: '/admin/campaigns', label: 'کمپین‌های ایمیل', icon: 'mail', perm: 'users.manage' },
  ] },
  { title: 'بررسی و محتوا', items: [
    { to: '/admin/comments', label: 'مدیریت نظرها', icon: 'chat', perm: 'moderation.manage' },
    { to: '/admin/contributions', label: 'پیشنهادهای اصلاح', icon: 'pen', perm: 'content.manage' },
    { to: '/admin/cities', label: 'درخواست‌های شهرها', icon: 'city', perm: 'analytics.view' },
    { to: '/admin/ganjnameh', label: 'گنج‌نامه', icon: 'gem', perm: 'content.manage' },
    { to: '/admin/gates', label: 'ویژهٔ اعضا', icon: 'key', perm: 'content.manage' },
  ] },
  { title: 'سامانه', items: [{ to: '/admin/health', label: 'سلامت سامانه', icon: 'pulse', perm: 'system.view' }] },
]
const ALL = ADMIN_NAV.flatMap((g) => g.items.map((i) => ({ ...i, group: g.title })))
const KEY = 'ih.admin.side'

export function AdminShell({ path, children }: { path: string; children: ReactNode }) {
  const { me } = useSession()
  const here = path.replace(/\/$/, '') || '/admin'
  const on = (i: Item) => here === i.to || !!i.also?.includes(here)
  const cur = ALL.find(on)
  // wide screens: the menu can fold to icons (remembered); narrow screens: it slides over the page
  const [mini, setMini] = useState(false)
  const [open, setOpen] = useState(false)
  useEffect(() => { try { setMini(localStorage.getItem(KEY) === 'mini') } catch { /* private mode */ } }, [])
  useEffect(() => { setOpen(false) }, [here])
  useEffect(() => {
    if (!open) return
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [open])
  const toggle = () => {
    if (window.matchMedia('(min-width: 62rem)').matches) setMini((m) => { try { localStorage.setItem(KEY, m ? 'full' : 'mini') } catch { /* private mode */ } return !m })
    else setOpen((o) => !o)
  }
  const name = me?.displayName || me?.username || 'مدیر'
  const staff = me?.staff ?? null
  // the overview is every member's home; the other doors show only with their right
  const nav = ADMIN_NAV.map((g) => ({ ...g, items: g.items.filter((i) => i.to === '/admin' || can(staff, i.perm)) })).filter((g) => g.items.length)
  return (
    <div className="adm ih-c-ui" dir="rtl" data-mini={mini ? '' : undefined} data-open={open ? '' : undefined}>
      <aside className="adm-side" aria-label="منوی پنل مدیریت">
        <Link to="/admin" className="adm-brand"><span className="adm-brand-mark" aria-hidden="true">ا</span><span className="adm-brand-text">تاریخ ایران <small>مدیریت</small></span></Link>
        <nav className="adm-nav">
          {nav.map((g) => (
            <div key={g.title} className="adm-nav-group">
              <p className="adm-nav-title">{g.title}</p>
              <ul>
                {g.items.map((i) => (
                  <li key={i.to}><Link to={i.to} className="adm-nav-link" activeOptions={{ exact: true, includeSearch: false }} activeProps={{}} data-on={on(i) ? '' : undefined} aria-current={on(i) ? 'page' : undefined} title={i.label}><Icon name={i.icon} /><span>{i.label}</span></Link></li>
                ))}
              </ul>
            </div>
          ))}
          <div className="adm-nav-group">
            <p className="adm-nav-title">بیرون از پنل</p>
            <ul>
              {can(staff, 'moderation.manage') && <li><a href="/anjoman/mod" className="adm-nav-link" title="گزارش‌های انجمن"><Icon name="shield" /><span>گزارش‌های انجمن</span></a></li>}
              <li><a href="/anjoman" className="adm-nav-link" title="انجمن"><Icon name="users" /><span>انجمن</span></a></li>
              <li><a href="/" className="adm-nav-link" title="دیدن سایت"><Icon name="out" /><span>دیدن سایت</span></a></li>
            </ul>
          </div>
        </nav>
      </aside>
      <button type="button" className="adm-scrim" aria-label="بستن منو" tabIndex={open ? 0 : -1} onClick={() => setOpen(false)} />
      <div className="adm-main">
        <header className="adm-top">
          <button type="button" className="adm-icon-btn" onClick={toggle} aria-label="باز و بسته کردن منو" aria-expanded={open}><Icon name="menu" /></button>
          <ol className="adm-crumbs" aria-label="جای شما در پنل">
            <li><Link to="/admin">پنل مدیریت</Link></li>
            {cur && cur.to !== '/admin' && <li>{cur.group}</li>}
            {cur && <li aria-current="page">{cur.label}</li>}
          </ol>
          <div className="adm-top-end">
            <a href="/" className="adm-top-link"><Icon name="out" /><span>دیدن سایت</span></a>
            {me && (
              <details className="adm-user">
                <summary><Avatar name={name} palette={me.avatar} seed={me.username || me.email || undefined} size={30} /><span>{name}</span>{staff && <RoleBadge role={staff.role} />}</summary>
                <div className="adm-user-menu">
                  {me.email && <p><bdi dir="ltr">{me.email}</bdi></p>}
                  <a href="/me">پنل من</a>
                  <a href="/me?tab=settings">تنظیمات حساب</a>
                  <button type="button" onClick={() => void signOut()}><Icon name="exit" />خروج</button>
                </div>
              </details>
            )}
          </div>
        </header>
        <div className="adm-content">{children}</div>
        <footer className="adm-foot"><span>پنل مدیریت تاریخ ایران</span><span>همهٔ زمان‌ها به وقت تهران</span></footer>
      </div>
    </div>
  )
}
