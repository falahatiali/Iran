import { Link } from '@tanstack/react-router'
import { track } from '../../lib/engagement'

/** The way into «تولد تو در تاریخ ایران» from the homepage and the Mini App. */
export function BirthdayDoor({ to = '/birthday' }: { to?: '/birthday' | '/tg/birthday' }) {
  return (
    <Link to={to} className="bd-door" onClick={() => track('daily_click', { feature: 'birthday', to })}>
      <span className="bd-door-seal" aria-hidden="true">✦</span>
      <span className="bd-door-body">
        <span className="daily-kicker">تازه</span>
        <span className="bd-door-title">تولد تو در تاریخ ایران</span>
        <span className="bd-door-hint">در روز تولدت در تاریخ ایران چه گذشته؟ ماهت چه معنایی دارد و کدام جشن هم‌روز توست؟</span>
      </span>
      <span className="bd-door-cta">ببین ←</span>
    </Link>
  )
}
