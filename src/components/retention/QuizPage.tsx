/* /quiz: «آزمونک روز». The question is fetched on the device, for the reader's own Tehran day. */
import { BirthdayHero } from '../birthday/BirthdayHero'
import { DailyQuiz } from './DailyQuiz'
import '../birthday/birthday.css'
import './retention.css'

export function QuizPage() {
  return (
    <div className="bd-root">
      <div className="bd-sky" aria-hidden="true" />
      <BirthdayHero title="آزمونک روز" lead="هر روز یک پرسش از رویدادی منبع‌دار در تاریخ ایران، تا جای ممکن از همان روز سال. سالش را حدس بزن، پاسخ و منبعش را ببین و پیاپی بمان." />
      <section className="bd-card" aria-label="آزمونک روز"><DailyQuiz /></section>
      <div className="rt-actions"><a className="bd-btn" href="/today">امروز در تاریخ ایران</a><a className="bd-btn" href="/birthday">تولد تو در تاریخ ایران</a></div>
    </div>
  )
}
