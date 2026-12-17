/* /admin: a greeting with the doors the member may open, the traffic overview, and people, team and system. */
import { Link } from '@tanstack/react-router'
import { useSession } from '../comments/session'
import { ROLE_LABEL } from '../../lib/staff'
import { ADMIN_NAV } from './AdminShell'
import { AdminInsights } from './AdminInsights'
import { AdminOverview } from './AdminJourney'
import { RoleBadge, useStaff } from './adminUi'
import './adminPanel.css'

function greeting(now: Date) {
  const h = Number(new Intl.DateTimeFormat('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Asia/Tehran' }).format(now))
  return h < 5 ? 'شب بخیر' : h < 12 ? 'صبح بخیر' : h < 17 ? 'روز بخیر' : h < 21 ? 'عصر بخیر' : 'شب بخیر'
}

export function AdminHome() {
  const { me } = useSession()
  const { staff, can } = useStaff()
  const now = new Date()
  const doors = ADMIN_NAV.flatMap((g) => g.items).filter((i) => i.to !== '/admin' && can(i.perm))
  return (
    <div className="adm-home">
      <section className="adm-hero" aria-label="خوشامد">
        <div>
          <p className="adm-hero-day">{new Intl.DateTimeFormat('fa-IR', { dateStyle: 'full', timeZone: 'Asia/Tehran' }).format(now)}</p>
          <p className="adm-hero-hello">{greeting(now)}، {me?.displayName || me?.username || 'مدیر'}</p>
          <p className="adm-muted">{staff ? <>شما در پنل <RoleBadge role={staff.role} /> هستید{staff.role === 'super_admin' ? '؛ نقش شما همیشه محافظت‌شده است.' : '.'}</> : null}</p>
        </div>
        <nav className="adm-doors" aria-label="بخش‌های در دسترس">
          {doors.map((d) => <Link key={d.to} to={d.to} className="adm-door">{d.label}</Link>)}
        </nav>
      </section>
      {can('analytics.view') ? <AdminOverview /> : (
        <p className="adm-note">گزارش‌های آمار برای نقش «{staff ? ROLE_LABEL[staff.role] : ''}» باز نیست؛ از بخش‌های بالا شروع کنید.</p>
      )}
      <AdminInsights />
    </div>
  )
}
