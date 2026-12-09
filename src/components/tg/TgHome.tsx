import { Link, useNavigate } from '@tanstack/react-router'
import { dualLabel, isoDate } from '../../lib/daily/calendar'
import { puzzleNumber } from '../../lib/chistan/game'
import { fa, range } from '../../lib/format'
import { festivals } from '../../data/festivals/repository'
import type { MiniAppHome } from '../../lib/telegram/types'
import { Shamseh } from '../Ornament'
import { GameTeaser } from '../daily/GameTeaser'
import { TodayInHistory } from '../daily/TodayInHistory'
import { useTehranDay } from '../daily/useTehranDay'
import { MainAction, useMiniApp } from './MiniApp'
import { TgFestival } from './TgFestival'
import { ReminderCard } from '../retention/ReminderCard'
import '../library/naskh.css'
import '../daily/daily.css'


const DOORS = [
  { to: '/tg/birthday', icon: '✦', title: 'تولد تو در تاریخ', hint: 'روز تولدت در تاریخ ایران' },
  { to: '/kings', icon: '♛', title: 'فرمانروایان', hint: 'از ایلام تا امروز' },
  { to: '/festivals', icon: '✺', title: 'جشن‌های ایرانی', hint: `${fa(festivals.list().length)} جشن، از نوروز تا سده` },
  { to: '/event/dey-1404', icon: '❋', title: 'جاویدنامان', hint: '۱۸ و ۱۹ دی' },
  { to: '/timeline', icon: '⌛', title: 'گاه‌شمار سراسری', hint: 'همهٔ تاریخ بر یک محور' },
] as const

/** The Mini App's home: a greeting, today's riddle, the next festival, the ways in, and the day in history. */
export function TgHome({ data }: { data: MiniAppHome }) {
  const day = useTehranDay()
  const { launch, select } = useMiniApp()
  const navigate = useNavigate()
  const name = launch?.ok ? launch.user?.firstName : undefined
  const label = day ? dualLabel(day.today) : null

  return (
    <div className="tg-home">
      <header className="tg-hero">
        <Shamseh className="tg-hero-sun" />
        <p className="tg-hello" aria-live="polite">{name ? `درود، ${name}` : 'درود'}</p>
        <h1 className="tg-brand">تاریخ ایران</h1>
        <p className="tg-date">{label ? `${label.weekday} ${label.jalali} · ${label.gregorian}` : '\u00a0'}</p>
      </header>

      <section className="tg-block" aria-label="بازی روزانه">
        {day ? <GameTeaser today={day.today} to="/tg/chistan" /> : <div className="daily-game is-skel" aria-hidden="true" />}
      </section>

      <TgFestival />

      <section className="tg-block" aria-labelledby="tg-doors-h">
        <h2 id="tg-doors-h" className="tg-h2">درگاه‌ها</h2>
        <ul className="tg-doors">
          {DOORS.map((d) => (
            <li key={d.to}>
              <Link to={d.to} className="tg-door" onClick={select}>
                <span className="tg-door-icon" aria-hidden="true">{d.icon}</span>
                <span className="tg-door-title">{d.title}</span>
                <span className="tg-door-hint">{d.hint}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {data.dynasties.length > 0 && (
        <section className="tg-block" aria-labelledby="tg-dyn-h">
          <div className="tg-h2-row">
            <h2 id="tg-dyn-h" className="tg-h2">دودمان‌ها</h2>
            <Link to="/kings" className="tg-more" onClick={select}>{fa(data.rulers)} فرمانروا ←</Link>
          </div>
          <ul className="tg-dyn" aria-label="دودمان‌ها به ترتیب زمان">
            {data.dynasties.map((d) => (
              <li key={d.slug}>
                <Link to="/dynasty/$slug" params={{ slug: d.slug }} className="tg-dyn-chip" style={{ ['--c' as string]: d.accent }} onClick={select}>
                  <span className="tg-dyn-name">{d.name}</span>
                  <span className="tg-dyn-years">{range(d.start, d.end)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="tg-block" aria-label="امروز در تاریخ ایران">
        {day && <TodayInHistory today={day.today} />}
      </section>

      <div className="tg-block bd-root rt-embed"><ReminderCard kind="daily" /></div>

      <footer className="tg-foot">
        <p>همهٔ نوشته‌ها منبع دارند؛ نسخهٔ کامل در <Link to="/">iiraan.com</Link></p>
      </footer>

      <MainAction text={day ? `چیستان امروز · شمارهٔ ${fa(puzzleNumber(isoDate(day.today)))}` : null} onClick={() => void navigate({ to: '/tg/chistan' })} shine />
    </div>
  )
}
