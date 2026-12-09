/* «تا تولدت»: how many days to the next birthday, and one sourced event of that day to open then. Uses the reader's
 * own Tehran day, so it shows only after the page is on the device. */
import { toJalali } from '../../data/festivals/calendar'
import type { BirthdayDay } from '../../lib/birthday/types'
import { countdown, teaser } from '../../lib/retention/countdown'
import { formatJalali } from '../../data/festivals/calendar'
import { fa } from '../../lib/format'
import { useTehranDay } from '../daily/useTehranDay'

export function CountdownCard({ day }: { day: BirthdayDay }) {
  const tehran = useTehranDay()
  if (!tehran) return null
  const c = countdown(day.birthday.jalali, toJalali(tehran.today))
  const exact = day.history.match === 'exact' ? day.history.entries : []
  const t = teaser(exact, c.date.y)
  return (
    <section className="bd-card rt-countdown" aria-label="تا تولدت">
      <p className="bd-kicker">{c.isToday ? 'امروز' : 'تا تولدت'}</p>
      {c.isToday
        ? <p className="rt-big">تولدت مبارک! 🎂</p>
        : <p className="rt-big" data-testid="countdown-days">{fa(c.days)} <small className="rt-big-unit">روز</small></p>}
      <p className="bd-text">{c.isToday ? 'امروز زادروز توست.' : `زادروز بعدی‌ات ${c.weekday}، ${formatJalali(c.date, true)} است.`}</p>
      {t && (
        <div className="rt-teaser">
          <p className="rt-teaser-lead">{c.isToday ? 'برگ امسالِ زادروزت:' : 'برگی که آن روز برایت باز می‌شود:'}</p>
          <a className="bd-event-title" href={t.href}><span className="bd-event-page">{t.page}:</span> {t.title}</a>
        </div>
      )}
    </section>
  )
}
