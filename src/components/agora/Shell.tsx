/* The frame of every «انجمن» page: the title band, the tabs, the bell, and (on wide screens) the rail with the house rules. */
import { useEffect, useState, type ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { fa } from '../../lib/format'
import { Shamseh } from '../Ornament'
import { useSession } from '../comments/session'
import { agoraUnread } from '../../server/agoraApi'
import { BellIcon } from './Icons'
import './agora.css'

export type Tab = 'latest' | 'hot' | 'following' | 'bookmarks'
const TABS: { id: Tab; label: string; needsMe?: boolean }[] = [
  { id: 'latest', label: 'تازه‌ها' },
  { id: 'hot', label: 'داغ‌ها' },
  { id: 'following', label: 'دنبال‌شده‌ها', needsMe: true },
  { id: 'bookmarks', label: 'نشان‌شده‌ها', needsMe: true },
]

export function Shell({ children, tab, rail, title, kicker, back }: {
  children: ReactNode; tab?: Tab; rail?: ReactNode; title?: string; kicker?: string; back?: boolean
}) {
  const { me } = useSession()
  const [unread, setUnread] = useState(0)
  useEffect(() => {
    if (!me) { setUnread(0); return }
    let live = true
    agoraUnread().then((r) => { if (live && r.ok) setUnread(r.unread) }).catch(() => undefined)
    return () => { live = false }
  }, [me])
  return (
    <div className="ag-root" data-testid="agora-page">
      <header className="ag-band">
        <Shamseh className="ag-band-mark" />
        <div className="ag-band-text">
          <p className="ag-kicker">{kicker ?? 'گفت‌وگوی خوانندگان'}</p>
          <h1 className="ag-title"><Link to="/anjoman" search={{}}>{title ?? 'انجمن'}</Link></h1>
          {!title ? <p className="ag-lede">جایی برای گفتن، پرسیدن و پاسخ دادن دربارهٔ تاریخ ایران. کوتاه بنویس، منبع بیاور، مؤدب بمان.</p> : null}
        </div>
        {me ? (
          <Link to="/anjoman/notices" className="ag-bell" aria-label={unread ? `اعلان‌ها، ${fa(unread)} تازه` : 'اعلان‌ها'}>
            <BellIcon />{unread > 0 ? <b data-testid="agora-unread">{unread > 99 ? '۹۹+' : fa(unread)}</b> : null}
          </Link>
        ) : null}
      </header>
      <div className="ag-layout">
        <main className="ag-col">
          {tab ? (
            <nav className="ag-tabs" aria-label="بخش‌های انجمن">
              {TABS.filter((t) => !t.needsMe || me).map((t) => (
                <Link key={t.id} to="/anjoman" search={t.id === 'latest' ? {} : { scope: t.id }} className="ag-tab" aria-current={tab === t.id ? 'page' : undefined}>{t.label}</Link>
              ))}
            </nav>
          ) : null}
          {back ? <Link to="/anjoman" search={{}} className="ag-back"><span aria-hidden="true">›</span> بازگشت به انجمن</Link> : null}
          {children}
        </main>
        <aside className="ag-rail" aria-label="کنار صفحه">
          {rail}
          <section className="ag-card">
            <h2>آیین انجمن</h2>
            <ul>
              <li>دربارهٔ تاریخ بنویس، نه دربارهٔ آدم‌ها.</li>
              <li>ادعا داری؟ منبعش را هم بگذار.</li>
              <li>مخالفت بی‌ادبی نیست؛ توهین و نفرت‌پراکنی است.</li>
              <li>تبلیغ و پیوند پیاپی پذیرفته نیست.</li>
              <li>پست آزارنده را گزارش کن؛ ما می‌بینیم.</li>
            </ul>
            <p>خطایی در خودِ سایت دیدی؟ <Link to="/contribute" search={{}}>پیشنهاد اصلاح بفرست</Link>.</p>
            {can(me?.staff, 'moderation.manage') ? <p><Link to="/anjoman/mod">صف بررسی گزارش‌ها</Link></p> : null}
          </section>
        </aside>
      </div>
    </div>
  )
}

import { can } from '../../lib/staff'