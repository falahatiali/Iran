/* The account entry in the header. Guests get «ورود / ثبت‌نام» with both pages; a signed-in reader sees their name
 * (or email) opening «پنل من», «پروفایل», «کامنت‌های من», «تنظیمات» and «خروج». `AccountDrawer` is the same list for
 * the mobile drawer. */
import './account.css'
import { useRouter } from '@tanstack/react-router'
import { useSession } from '../comments/session'
import { Dropdown } from '../nav/Dropdown'
import { NavLink } from '../nav/NavLink'
import { Avatar } from './Avatar'
import { signOut } from './sync'

type Me = NonNullable<ReturnType<typeof useSession>['me']>

/** The name shown for the reader: the display name, else the email. */
export const shownName = (me: Pick<Me, 'displayName' | 'email'>) => me.displayName?.trim() || me.email

export function accountLinks(me: Pick<Me, 'username' | 'isAdmin'>): { href: string; label: string }[] {
  return [
    { href: '/me', label: 'پنل من' },
    me.username ? { href: `/u/${me.username}`, label: 'پروفایل' } : null,
    { href: '/me?tab=comments', label: 'کامنت‌های من' },
    { href: '/me?tab=settings', label: 'تنظیمات' },
    me.isAdmin ? { href: '/admin/users', label: 'کاربران ثبت‌نام‌شده' } : null,
    me.isAdmin ? { href: '/admin/birthdays', label: 'آمار تولدها' } : null,
    me.isAdmin ? { href: '/admin/comments', label: 'مدیریت نظرها' } : null,
  ].filter((x): x is { href: string; label: string } => !!x)
}

export const GUEST_LINKS = [
  { href: '/account/login', label: 'ورود' },
  { href: '/account/register', label: 'ثبت‌نام' },
]

function useSignOut(done: () => void) {
  const router = useRouter()
  return async () => { done(); if (await signOut()) void router.navigate({ to: '/' }) }
}

const PersonIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>
)

export function AccountButton({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { me, loaded } = useSession()
  const out = useSignOut(() => onOpenChange(false))
  const close = () => onOpenChange(false)
  if (!loaded || !me) {
    return (
      <Dropdown
        testId="account-menu"
        align="end"
        open={open}
        onOpenChange={onOpenChange}
        ariaLabel="ورود یا ثبت‌نام"
        triggerClassName="glass !text-ivory"
        label={<><PersonIcon /><span className="hidden sm:inline">ورود / ثبت‌نام</span></>}
      >
        {GUEST_LINKS.map((l) => <NavLink key={l.href} role="menuitem" tabIndex={-1} href={l.href} className="ih-dd-item" onClick={close}>{l.label}</NavLink>)}
      </Dropdown>
    )
  }
  const name = shownName(me)
  return (
    <Dropdown
      testId="account-menu"
      align="end"
      open={open}
      onOpenChange={onOpenChange}
      ariaLabel={`حساب ${name}`}
      triggerClassName="ih-acct-trigger !ps-1"
      label={<><Avatar name={name} palette={me.avatar} seed={me.username || me.email} size={34} ring /><span className="ih-acct-name hidden sm:inline">{name}</span></>}
      head={
        <div className="ih-a-menu-head">
          <Avatar name={name} palette={me.avatar} seed={me.username || me.email} size={44} />
          <div className="min-w-0"><p className="font-bold truncate">{name}</p>{me.username && <p className="text-xs text-ivory/60" dir="ltr">@{me.username}</p>}</div>
        </div>
      }
    >
      {accountLinks(me).map((l) => <NavLink key={l.href} role="menuitem" tabIndex={-1} href={l.href} className="ih-dd-item" onClick={close}>{l.label}</NavLink>)}
      <div className="ih-dd-sep" role="separator" />
      <button role="menuitem" tabIndex={-1} type="button" className="ih-dd-item ih-a-menu-out" onClick={out}>خروج</button>
    </Dropdown>
  )
}

/** The account part of the mobile drawer. */
export function AccountDrawer({ onNavigate }: { onNavigate: () => void }) {
  const { me, loaded } = useSession()
  const out = useSignOut(onNavigate)
  if (!loaded || !me) {
    return (
      <div className="ih-drawer-account" aria-label="حساب کاربری" role="group">
        <NavLink href="/account/login" className="ih-drawer-primary" onClick={onNavigate}>ورود</NavLink>
        <NavLink href="/account/register" onClick={onNavigate}>ثبت‌نام</NavLink>
      </div>
    )
  }
  const name = shownName(me)
  return (
    <div className="ih-drawer-account" aria-label="حساب کاربری" role="group">
      <p className="ih-drawer-who"><Avatar name={name} palette={me.avatar} seed={me.username || me.email} size={34} /><span className="truncate">{name}</span></p>
      {accountLinks(me).map((l) => <NavLink key={l.href} href={l.href} onClick={onNavigate}>{l.label}</NavLink>)}
      <button type="button" className="ih-a-menu-out" onClick={out}>خروج</button>
    </div>
  )
}
