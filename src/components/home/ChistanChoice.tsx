/* «چیستان امروز» on the home page: a short invitation, not the game. The day's first clue (cut to a few lines) and
 * one door to /chistan, where the riddle is played; a reader who already played today sees that result instead. */
import { useEffect, useState } from 'react'
import { isoDate } from '../../lib/daily/calendar'
import { EMPTY_STATE, type ChistanState } from '../../lib/chistan/game'
import { fa } from '../../lib/format'
import { trackEvent } from '../../lib/metrics'
import { useProgress } from '../../lib/progress/useProgress'
import { getChistanChoice } from '../../server/dailyApi'
import type { ChoiceQuiz } from '../../server/daily/chistan'
import { useTehranDay } from '../daily/useTehranDay'
import { ArchTop } from './ArchTop'

/** the key of the answer the home page used to keep when the riddle was answered in place (still cleared by the test panel) */
export const HOME_CHISTAN_KEY = 'iiraan-home-chistan'

export function ChistanChoice() {
  const day = useTehranDay()
  const date = day ? isoDate(day.today) : null
  const [game] = useProgress<ChistanState>('chistan', EMPTY_STATE)
  const [quiz, setQuiz] = useState<ChoiceQuiz | null>(null)

  useEffect(() => {
    if (!date) return
    let live = true
    // without the clue the invitation still stands
    getChistanChoice({ data: { date } }).then((q) => { if (live) setQuiz(q) }).catch(() => undefined)
    return () => { live = false }
  }, [date])

  const played = date ? game?.days[date] : undefined
  const go = () => trackEvent('home_section_click', { section: 'chistan', to: '/chistan' })
  return (
    <article className="cv-room hm-chistan" aria-labelledby="hm-ch-h" data-testid="home-chistan">
      <ArchTop />
      <p className="hm-kicker" id="hm-ch-h">چیستان امروز{quiz && <> · شمارهٔ {fa(quiz.number)}</>}</p>
      {played?.done ? (
        <>
          <p className="cv-room-title">{played.won ? `با ${fa(played.guesses.length)} حدس گشودی` : 'تا آخر رفتی'}</p>
          <p className="hm-card-text">{played.won ? 'چیستان امروز را گشوده‌ای. فردا معمای تازه‌ای می‌رسد.' : 'فردا معمای تازه‌ای می‌رسد.'}</p>
          <a className="hm-btn hm-btn-line" href="/chistan" onClick={go}>دیدن بازی</a>
        </>
      ) : (
        <>
          <p className="cv-room-title">من کیستم؟</p>
          <p className="hm-card-text cv-clue">{quiz ? <><span className="hm-clue-label">{quiz.clue.label}</span> {quiz.clue.text}</> : 'هر روز یک چهره از تاریخ ایران، با چند سرنخ. با کمترین سرنخ نامش را بگو.'}</p>
          <a className="hm-btn" href="/chistan" onClick={go}>حدس بزن</a>
        </>
      )}
    </article>
  )
}
