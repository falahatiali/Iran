/* Header entry to the account: «ورود» for guests; the reader's avatar with a small menu once signed in. */
import './account.css'
import { useEffect, useRef, useState } from 'react'
import { Link, useRouter } from '@tanstack/react-router'
import { useSession } from '../comments/session'
import { Avatar } from './Avatar'
import { signOut } from './sync'

export function AccountButton() {
  const { me, loaded } = useSession()
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const router = useRouter()
  useEffect(() => {
    if (!open) return
    const off = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', off)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('pointerdown', off); document.removeEventListener('keydown', esc) }
  }, [open])
  if (!loaded || !me) {
    return (
      <Link to="/account/login" className="glass rounded-full px-4 py-2.5 text-sm min-h-11 inline-flex items-center gap-2 hover:border-gold/60 transition-colors" aria-label="ورود یا ثبت‌نام">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>
        <span className="hidden sm:inline">ورود</span>
      </Link>
    )
  }
  const name = me.displayName || 'خواننده'
  return (
    <div ref={box} className="relative">
      <button type="button" className="rounded-full min-h-11 min-w-11 grid place-items-center hover:scale-105 transition-transform" aria-haspopup="menu" aria-expanded={open} aria-label={`حساب ${name}`} onClick={() => setOpen((o) => !o)}>
        <Avatar name={name} palette={me.avatar} seed={me.username || me.email} size={38} ring />
      </button>
      {open && (
        <div role="menu" className="ih-a-menu" dir="rtl">
          <div className="ih-a-menu-head">
            <Avatar name={name} palette={me.avatar} seed={me.username || me.email} size={44} />
            <div className="min-w-0"><p className="font-bold truncate">{name}</p>{me.username && <p className="text-xs text-ivory/60" dir="ltr">@{me.username}</p>}</div>
          </div>
          <Link role="menuitem" to="/me" className="ih-a-menu-item" onClick={() => setOpen(false)}>پنل من</Link>
          <Link role="menuitem" to="/me" search={{ tab: 'reading' }} className="ih-a-menu-item" onClick={() => setOpen(false)}>خوانده‌ها</Link>
          {me.username && <Link role="menuitem" to="/u/$username" params={{ username: me.username }} className="ih-a-menu-item" onClick={() => setOpen(false)}>نمایهٔ عمومی</Link>}
          <Link role="menuitem" to="/me" search={{ tab: 'settings' }} className="ih-a-menu-item" onClick={() => setOpen(false)}>تنظیمات</Link>
          {me.isAdmin && <a role="menuitem" href="/admin/comments" className="ih-a-menu-item">مدیریت نظرها</a>}
          <button role="menuitem" type="button" className="ih-a-menu-item ih-a-menu-out" onClick={async () => { setOpen(false); if (await signOut()) void router.navigate({ to: '/' }) }}>خروج</button>
        </div>
      )}
    </div>
  )
}
