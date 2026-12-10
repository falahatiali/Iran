/* «چیستان امروز» on the home page: the day's first clue and three names, answered in place. The answer stays on the
 * server (judged by judgeChistan, as in the game). A reader who already played the full game today sees that result. */
import { useEffect, useState } from 'react'
import { isoDate } from '../../lib/daily/calendar'
import { EMPTY_STATE, type ChistanState } from '../../lib/chistan/game'
import { fa } from '../../lib/format'
import { readJson, browserStorage, writeJson } from '../../lib/safeStorage'
import { trackEvent } from '../../lib/metrics'
import { useProgress } from '../../lib/progress/useProgress'
import { getChistanChoice, judgeChistan, revealChistan } from '../../server/dailyApi'
import type { ChoiceQuiz } from '../../server/daily/chistan'
import { useTehranDay } from '../daily/useTehranDay'

export const HOME_CHISTAN_KEY = 'iiraan-home-chistan'
interface HomeAnswer { date: string; picked: string; correct: boolean; answer: string }

function readAnswer(date: string): HomeAnswer | null {
  const o = readJson(browserStorage(), HOME_CHISTAN_KEY) as Partial<HomeAnswer> | null
  return o && o.date === date && typeof o.picked === 'string' && typeof o.answer === 'string' ? { date, picked: o.picked, correct: !!o.correct, answer: o.answer } : null
}

export function ChistanChoice() {
  const day = useTehranDay()
  const date = day ? isoDate(day.today) : null
  const [game] = useProgress<ChistanState>('chistan', EMPTY_STATE)
  const [quiz, setQuiz] = useState<ChoiceQuiz | null>(null)
  const [mine, setMine] = useState<HomeAnswer | null>(null)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!date) return
    let live = true
    setMine(readAnswer(date))
    getChistanChoice({ data: { date } }).then((q) => { if (live) setQuiz(q) }).catch(() => { if (live) setFailed(true) })
    return () => { live = false }
  }, [date])

  const played = date ? game?.days[date] : undefined
  async function pick(id: string) {
    if (!date || busy || mine) return
    setBusy(true)
    try {
      const f = await judgeChistan({ data: { date, id } })
      if (!f) throw new Error('no puzzle')
      const answer = f.correct ? f.name : (await revealChistan({ data: { date } }))?.name ?? ''
      const a = { date, picked: id, correct: f.correct, answer }
      writeJson(browserStorage(), HOME_CHISTAN_KEY, a)
      setMine(a)
      trackEvent('chistan_answer', { correct: f.correct, where: 'home' })
    } catch { setFailed(true) } finally { setBusy(false) }
  }

  return (
    <article className="hm-card hm-chistan" aria-labelledby="hm-ch-h" data-testid="home-chistan">
      <p className="hm-kicker" id="hm-ch-h">چیستان امروز{quiz && <> · شمارهٔ {fa(quiz.number)}</>}</p>
      {played?.done ? (
        <p className="hm-card-text">{played.won ? `امروز چیستان را با ${fa(played.guesses.length)} حدس گشودی.` : 'امروز چیستان را تا آخر رفتی؛ فردا معمای تازه‌ای می‌رسد.'} <a href="/chistan">دیدن بازی</a></p>
      ) : !quiz ? (
        failed ? <p className="hm-card-text">چیستان امروز باز نشد. <a href="/chistan">در صفحهٔ چیستان</a> ببین.</p> : <div className="hm-card-wait" aria-busy="true" />
      ) : (
        <>
          <p className="hm-card-text"><span className="hm-clue-label">{quiz.clue.label}</span> {quiz.clue.text} <strong>من کیستم؟</strong></p>
          <div className="hm-q-opts hm-q-opts-sm" role="group" aria-label="سه پاسخ">
            {quiz.options.map((o) => (
              <button key={o.id} type="button" className={`hm-opt ${mine && o.name === mine.answer ? 'is-right' : ''} ${mine && mine.picked === o.id && !mine.correct ? 'is-wrong' : ''}`}
                aria-pressed={mine?.picked === o.id} disabled={!!mine || busy} onClick={() => void pick(o.id)}>{o.name}</button>
            ))}
          </div>
          {mine && (
            <p className="hm-verdict" role="status">
              {mine.correct ? <><strong>آفرین!</strong> درست حدس زدی.</> : <>این بار نه؛ پاسخ «{mine.answer}» بود.</>} <a href="/chistan" onClick={() => trackEvent('home_section_click', { section: 'chistan', to: '/chistan' })}>سرنخ‌های دیگر</a>
            </p>
          )}
        </>
      )}
    </article>
  )
}
