/* «آزمونک روز»: one question a day about a sourced event. Pick a year; the answer and its source come back from the
 * server only after the pick. The streak lives on the reader's device (localStorage), never on the server. */
import { offerJoin } from '../join/offer'
import { useEffect, useState } from 'react'
import { isoDate } from '../../lib/daily/calendar'
import { fa } from '../../lib/format'
import { EMPTY_QUIZ, quizStats, quizWeek, recordAnswer, type DailyQuiz as Quiz, type QuizState, type QuizVerdict } from '../../lib/retention/quiz'
import { quizStore } from '../../lib/retention/quizStore'
import { track } from '../../lib/engagement'
import { startGamePlay } from '../../lib/games/track'
import { getDailyQuiz, judgeDailyQuiz } from '../../server/retentionApi'
import { useTehranDay } from '../daily/useTehranDay'
import { Countdown } from '../chistan/Countdown'
import { CheckIcon, CrossIcon } from '../chistan/icons'
import { useSession } from '../comments/session'
import { Cites } from './Cites'
import { ShareLinks } from './ShareLinks'
import { earnQuizStamps } from '../passport/earn'

const yearText = (y: number) => (y < 0 ? `${fa(-y)} پ.م` : `${fa(y)} م`)

const load = () => quizStore.read()
const save = (s: QuizState) => quizStore.write(s)

export function DailyQuiz() {
  const tehran = useTehranDay()
  const date = tehran ? isoDate(tehran.today) : null
  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [failed, setFailed] = useState(false)
  const [state, setState] = useState<QuizState>(EMPTY_QUIZ)
  const [verdict, setVerdict] = useState<QuizVerdict | null>(null)
  const [busy, setBusy] = useState(false)
  const signedIn = !!useSession().me

  useEffect(() => {
    if (!date) return
    let live = true
    const s = load()
    setState(s); setVerdict(null); setFailed(false)
    // the account may bring this reader's days from another device after the page has opened
    const off = quizStore.subscribe(() => { if (live) setState(quizStore.read()) })
    getDailyQuiz({ data: { date } }).then((q) => {
      if (!live) return
      if (!q) { setFailed(true); return }
      setQuiz(q)
    }).catch(() => { if (live) setFailed(true) })
    return () => { live = false; off() }
  }, [date])

  // a day already answered (on this device, or brought by the account): show its verdict, for the choice that was kept
  const kept = date && quiz ? state.days[date]?.choice : undefined
  useEffect(() => {
    if (!date || kept === undefined || verdict) return
    let live = true
    judgeDailyQuiz({ data: { date, choice: kept } }).then((v) => { if (live && v) setVerdict(v) }).catch(() => undefined)
    return () => { live = false }
  }, [date, kept, verdict])

  async function answer(choice: number) {
    if (!quiz || busy || verdict || !date || kept !== undefined) return
    setBusy(true)
    try {
      const v = await judgeDailyQuiz({ data: { date, choice } })
      if (!v) { setFailed(true); return }
      const next = recordAnswer(state, date, choice, v.correct)
      save(next); setState(next); setVerdict(v)
      earnQuizStamps(quizStats(next, date))
      if (quizStats(next, date).streak === 3) offerJoin('streak')
      const h = startGamePlay({ gameId: 'quiz', mode: 'quiz' })
      h.finish({ outcome: v.correct ? 'win' : 'loss', score: v.correct ? 1 : 0 })
      track('quiz_answer', { correct: v.correct })
    } catch { setFailed(true) } finally { setBusy(false) }
  }

  if (failed) return <p className="bd-text" role="status">آزمونک امروز الان باز نشد؛ کمی بعد دوباره سر بزن.</p>
  if (!quiz || !date) return <p className="bd-text" aria-busy="true">آزمونک امروز را می‌آوریم…</p>
  const picked = state.days[date]?.choice
  const stats = quizStats(state, date)
  return (
    <div className={`rt-quiz${verdict ? (verdict.correct ? ' is-right' : ' is-wrong') : ''}`} data-testid="daily-quiz">
      <Emblem />
      <p className="qz-when">{quiz.onThisDay ? 'در چنین روزی' : 'از پرونده‌های سایت'}</p>
      <p className="rt-quiz-q">{quiz.page && <span className="bd-event-page">{quiz.page}: </span>}{quiz.prompt}</p>
      <h2 className="qz-ask">این رویداد در چه سالی بود؟</h2>
      <div className="rt-quiz-options" role="group" aria-label="سال‌ها">
        {quiz.options.map((y, i) => {
          const look = verdict ? (y === verdict.year ? 'right' : y === picked ? 'wrong' : 'idle') : 'idle'
          return (
            <button key={y} type="button" className="rt-quiz-opt" data-state={look} disabled={busy || !!verdict || picked !== undefined} style={{ ['--i' as string]: i }} onClick={() => void answer(y)}>
              {look === 'right' && <CheckIcon size={18} />}{look === 'wrong' && <CrossIcon size={18} />}{yearText(y)}
            </button>
          )
        })}
      </div>
      {!verdict && <p className="qz-hint">یک بار می‌توانی پاسخ بدهی. سال‌ها از کهن به نو چیده شده‌اند.</p>}
      {verdict && (
        <div className="rt-quiz-verdict" role="status">
          <p className="rt-quiz-result">{verdict.correct ? 'درست گفتی! ✓' : `نه؛ سالش ${yearText(verdict.year)} بود.`}</p>
          <p className="bd-text">{verdict.when}: <a href={verdict.href}>{verdict.page}</a></p>
          <Cites list={verdict.sources} />
          <div className="qz-record">
            <ol className="qz-week" aria-label="هفت روز گذشته">
              {quizWeek(state, date).map((d) => <li key={d.date} className={`is-${d.mark}${d.today ? ' is-today' : ''}`}><span className="qz-lamp" role="img" aria-label={d.mark === 'won' ? 'درست' : d.mark === 'lost' ? 'نادرست' : 'بازی نشده'} /></li>)}
            </ol>
            <p className="rt-quiz-streak">پیاپی: <b data-testid="quiz-streak">{fa(stats.streak)}</b> روز · بهترین: {fa(stats.best)} · درست: {fa(stats.won)} از {fa(stats.played)}</p>
          </div>
          <a className="qz-read" href={verdict.href} onClick={() => track('daily_click', { feature: 'quiz', to: verdict.href })}>ماجرایش را بخوان: {verdict.page}</a>
          <ShareLinks what="quiz" path="/quiz" title="آزمونک روز تاریخ ایران"
            text={`آزمونک امروز تاریخ ایران: ${verdict.correct ? '✓' : '✗'}${stats.streak > 1 ? ` · ${fa(stats.streak)} روز پیاپی` : ''}. تو هم بیا!`} />
          <p className="qz-next">پرسش بعدی تا <Countdown /> دیگر</p>
          <p className="rt-note" data-testid="quiz-keep">{signedIn ? 'پیاپی ماندنت در حسابت نگه داشته می‌شود و روی دستگاه‌های دیگرت هم می‌آید.' : 'فردا یک پرسش تازه؛ پیاپی ماندنت فقط روی همین دستگاه نگه داشته می‌شود.'}</p>
        </div>
      )}
    </div>
  )
}

/** A small shamsa above the question: decoration only. */
function Emblem() {
  const pts = (n: number, outer: number, inner: number) => Array.from({ length: n * 2 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / n, r = i % 2 ? inner : outer
    return `${(32 + r * Math.cos(a)).toFixed(1)},${(32 + r * Math.sin(a)).toFixed(1)}`
  }).join(' ')
  return (
    <svg className="qz-emblem" viewBox="0 0 64 64" aria-hidden="true">
      <polygon points={pts(12, 30, 25)} />
      <circle cx="32" cy="32" r="19" />
      <path d="M32 19v13l8 6" />
    </svg>
  )
}
