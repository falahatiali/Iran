/* /today: «امروز در تاریخ ایران» on a page of its own, for the reader's own Tehran day (the page is prerendered, so
 * the day is read on the device), with the daily reminder and the day's quiz. */
import { TodayInHistory } from '../daily/TodayInHistory'
import { useTehranDay } from '../daily/useTehranDay'
import { BirthdayHero } from '../birthday/BirthdayHero'
import { ReminderCard } from './ReminderCard'
import '../daily/daily.css'
import '../birthday/birthday.css'
import './retention.css'

export function TodayPage() {
  const day = useTehranDay()
  return (
    <div className="bd-root">
      <div className="bd-sky" aria-hidden="true" />
      <BirthdayHero title="امروز در تاریخ ایران" lead="آنچه پرونده‌های منبع‌دار این سایت برای همین روز سال ثبت کرده‌اند، هر کدام با تاریخش همان‌گونه که منبع نوشته و با منبعش." />
      {day ? <TodayInHistory today={day.today} /> : <article className="daily-card daily-today" aria-busy="true"><ul className="daily-skeleton">{[0, 1, 2].map((i) => <li key={i} />)}</ul></article>}
      <div className="rt-hub-grid rt-today-more">
        <ReminderCard kind="daily" />
        <section className="bd-card" aria-label="آزمونک روز">
          <p className="bd-kicker">هر روز یک پرسش</p>
          <h3 className="bd-h3">آزمونک روز</h3>
          <p className="bd-text">یک رویداد منبع‌دار، چهار سال؛ درست را حدس بزن و روزهای پیاپی‌ات را نگه دار.</p>
          <div className="rt-actions"><a className="bd-btn is-primary" href="/quiz">بازی امروز</a><a className="bd-btn" href="/birthday">تولد تو در تاریخ ایران</a></div>
        </section>
      </div>
    </div>
  )
}
