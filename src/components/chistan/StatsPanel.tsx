import { stats, type ChistanState } from '../../lib/chistan/game'
import { standing, weekOf, type DayMark } from '../../lib/chistan/journey'
import { dualLabel, parseIso } from '../../lib/daily/calendar'
import { fa } from '../../lib/format'
import { FlameIcon, StarIcon } from './icons'

const DAY: Record<string, string> = { 'شنبه': 'ش', 'یکشنبه': 'ی', 'دوشنبه': 'د', 'سه‌شنبه': 'س', 'چهارشنبه': 'چ', 'پنجشنبه': 'پ', 'جمعه': 'ج' }
const MARK: Record<DayMark, string> = { won: 'گشوده', lost: 'ناگشوده ماند', open: 'نیمه‌کاره', none: 'بازی نشده' }

/** The reader's record: the week as seven lamps, the run, the title their treasury of points has earned and the way
 * to the next one, and how many guesses their wins took. */
export function StatsPanel({ state, today, signedIn }: { state: ChistanState; today: string; signedIn: boolean }) {
  const s = stats(state, today)
  const max = Math.max(1, ...s.dist)
  const st = standing(s.points)
  return (
    <section className="ch-stats" aria-labelledby="ch-stats-h">
      <h2 id="ch-stats-h">کارنامهٔ شما</h2>
      <div className="ch-week-row">
        <ol className="ch-week" aria-label="هفت روز گذشته">
          {weekOf(state, today).map((d) => {
            const l = dualLabel(parseIso(d.date)!)
            return (
              <li key={d.date} className={`is-${d.mark}${d.today ? ' is-today' : ''}`}>
                <span className="ch-lamp" role="img" aria-label={`${l.weekday}: ${MARK[d.mark]}`} />
                <span aria-hidden="true">{d.today ? 'امروز' : DAY[l.weekday] ?? ''}</span>
              </li>
            )
          })}
        </ol>
        <p className={`ch-run${s.streak > 0 ? ' is-on' : ''}`}><FlameIcon size={22} /><b>{fa(s.streak)}</b><span>روز پیاپی</span></p>
      </div>

      <div className="ch-standing">
        <p className="ch-treasury"><span>گنجینهٔ امتیاز شما</span><b><StarIcon size={16} /> {fa(s.points)}</b></p>
        <p className="ch-title-now"><span>پایگاه شما</span><b>{st.title}</b></p>
        <div className="ch-ladder" role="img" aria-label={st.next ? `${fa(Math.round(st.progress * 100))} درصد راه تا «${st.next.title}»` : 'بالاترین پایگاه'}><i style={{ inlineSize: `${Math.round(st.progress * 100)}%` }} /></div>
        <p className="ch-ladder-note">{st.next ? <>تا «{st.next.title}» {fa(st.next.at - s.points)} امتیاز مانده</> : 'به بالاترین پایگاه رسیده‌اید.'}</p>
      </div>

      <dl className="ch-stat-grid">
        <div><dt>بازی</dt><dd>{fa(s.played)}</dd></div>
        <div><dt>درصد برد</dt><dd>{fa(s.played ? Math.round((100 * s.won) / s.played) : 0)}</dd></div>
        <div><dt>پیاپی</dt><dd>{fa(s.streak)}</dd></div>
        <div><dt>بیشترین پیاپی</dt><dd>{fa(s.best)}</dd></div>
      </dl>
      <h3 className="ch-dist-h">بردها با چند حدس</h3>
      <ol className="ch-dist" aria-label="پخش شمار حدس‌ها در بردها">
        {s.dist.map((n, i) => (
          <li key={i}><span>{fa(i + 1)}</span><b style={{ inlineSize: `${Math.max(8, (100 * n) / max)}%` }}>{fa(n)}</b></li>
        ))}
      </ol>
      <p className="ch-note" data-testid="ch-keep">{signedIn ? 'کارنامهٔ شما در حسابتان نگه داشته می‌شود و روی دستگاه‌های دیگرتان هم می‌آید.' : <>کارنامه روی همین دستگاه نگه داشته می‌شود. با <a href="/account">ورود به حساب</a>، روی دستگاه‌های دیگرتان هم می‌آید.</>}</p>
    </section>
  )
}
