/* /quiz: «آزمونک روز». The question is fetched on the device, for the reader's own Tehran day. The page wears the
 * daily games' own look (quiz.css), the same night-and-gold scene as «چیستان تاریخ». */
import { DailyQuiz } from './DailyQuiz'
import { GameLeaderboard } from '../games/GameLeaderboard'
import '../birthday/birthday.css'
import './retention.css'
import './quiz.css'

export function QuizPage() {
  return (
    <div className="qz-root">
      <header className="qz-head">
        <p className="qz-kicker">بازی روزانه · یک پرسش، یک سال</p>
        <h1 className="qz-title">آزمونک روز</h1>
        <p className="qz-lead">هر روز یک رویداد منبع‌دار از تاریخ ایران، تا جای ممکن از همان روز سال. سالش را حدس بزن، پاسخ و منبعش را ببین و پیاپی بمان.</p>
      </header>
      <section className="qz-stage" aria-label="آزمونک روز"><DailyQuiz /></section>
      <GameLeaderboard game="quiz" />
      <nav className="qz-more" aria-label="بازی‌ها و صفحه‌های دیگر امروز">
        <a className="qz-door is-game" href="/chistan"><span>بازی دیگر امروز</span><b>چیستان تاریخ: من کیستم؟</b></a>
        <a className="qz-door" href="/today"><span>امروز</span><b>امروز در تاریخ ایران</b></a>
        <a className="qz-door" href="/birthday"><span>زادروز</span><b>تولد تو در تاریخ ایران</b></a>
      </nav>
    </div>
  )
}
