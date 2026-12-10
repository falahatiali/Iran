/* /passport/s/<n>: what a shared passport link opens. The count only, and the way to start one's own. */
import { fa } from '../../lib/format'
import { Shamseh } from '../Ornament'
import './passport.css'

export function PassportShare({ have, total }: { have: number; total: number }) {
  const pct = total ? Math.round((have / total) * 100) : 0
  return (
    <div className="pp-landing" data-testid="passport-share">
      <Shamseh className="pp-cover-emblem" />
      <p className="pp-kicker">گذرنامهٔ تاریخ ایران</p>
      <h1 className="pp-title">{fa(have)} مُهر از {fa(total)}</h1>
      <div className="pp-bar" style={{ inlineSize: 'min(100%, 24rem)' }} aria-hidden="true"><span style={{ inlineSize: `${pct}%` }} /></div>
      <p className="read pp-lead">
        کسی که این پیوند را برایت فرستاده، تا امروز صفحهٔ {fa(have)} دودمان از {fa(total)} دودمان و دورهٔ تاریخ ایران را خوانده و مُهرشان را در گذرنامه‌اش دارد.
        گذرنامهٔ تو هم با خواندن نخستین دودمان آغاز می‌شود؛ بی‌نیاز از ثبت‌نام.
      </p>
      <a className="pp-btn" href="/passport">گذرنامهٔ خودت را ببین</a>
    </div>
  )
}
