/* «آزمونک روز»: one question a day about a sourced event. Pick a year; the answer and its source come back from the
 * server only after the pick. The streak lives on the reader's device (localStorage), never on the server. */
import { useEffect, useState } from 'react'
import { isoDate } from '../../lib/daily/calendar'
import { fa } from '../../lib/format'
import { EMPTY_QUIZ, QUIZ_STORE_KEY, parseQuizState, quizStats, recordAnswer, type DailyQuiz as Quiz, type QuizState, type QuizVerdict } from '../../lib/retention/quiz'
import { track } from '../../lib/engagement'
import { getDailyQuiz, judgeDailyQuiz } from '../../server/retentionApi'
import { useTehranDay } from '../daily/useTehranDay'
import { Cites } from './Cites'
import { ShareLinks } from './ShareLinks'
import { earnQuizStamps } from '../passport/earn'

const yearText = (y: number) => (y < 0 ? `${fa(-y)} پ.م` : `${fa(y)} م`)

function load(): QuizState {
  try { return parseQuizState(localStorage.getItem(QUIZ_STORE_KEY)) } catch { return EMPTY_QUIZ }
}
function save(s: QuizState) {
  try { localStorage.setItem(QUIZ_STORE_KEY, JSON.stringify(s)) } catch { /* private mode: the streak just is not kept */ }
}

export function DailyQuiz() {
  const tehran = useTehranDay()
  const date = tehran ? isoDate(tehran.today) : null
  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [failed, setFailed] = useState(false)
  const [state, setState] = useState<QuizState>(EMPTY_QUIZ)
  const [verdict, setVerdict] = useState<QuizVerdict | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!date) return
    let live = true
    const s = load()
    setState(s); setVerdict(null); setFailed(false)
    getDailyQuiz({ data: { date } }).then(async (q) => {
      if (!live) return
      if (!q) { setFailed(true); return }
      setQuiz(q)
      const done = s.days[date]
      if (done) { const v = await judgeDailyQuiz({ data: { date, choice: done.choice } }); if (live) setVerdict(v) }
    }).catch(() => { if (live) setFailed(true) })
    return () => { live = false }
  }, [date])

  async function answer(choice: number) {
    if (!quiz || busy || verdict || !date) return
    setBusy(true)
    try {
      const v = await judgeDailyQuiz({ data: { date, choice } })
      if (!v) { setFailed(true); return }
      const next = recordAnswer(state, date, choice, v.correct)
      save(next); setState(next); setVerdict(v)
      earnQuizStamps(quizStats(next, date))
      track('quiz_answer', { correct: v.correct })
    } catch { setFailed(true) } finally { setBusy(false) }
  }

  if (failed) return <p className="bd-text" role="status">آزمونک امروز الان باز نشد؛ کمی بعد دوباره سر بزن.</p>
  if (!quiz || !date) return <p className="bd-text" aria-busy="true">آزمونک امروز را می‌آوریم…</p>
  const picked = state.days[date]?.choice
  const stats = quizStats(state, date)
  return (
    <div className="rt-quiz" data-testid="daily-quiz">
      <p className="bd-kicker">{quiz.onThisDay ? 'در چنین روزی' : 'از پرونده‌های سایت'}</p>
      <h2 className="bd-h3">این رویداد در چه سالی بود؟</h2>
      <p className="rt-quiz-q">{quiz.page && <span className="bd-event-page">{quiz.page}: </span>}{quiz.prompt}</p>
      <div className="rt-quiz-options" role="group" aria-label="سال‌ها">
        {quiz.options.map((y) => {
          const look = verdict ? (y === verdict.year ? 'right' : y === picked ? 'wrong' : 'idle') : 'idle'
          return <button key={y} type="button" className="rt-quiz-opt" data-state={look} disabled={busy || !!verdict} onClick={() => void answer(y)}>{yearText(y)}</button>
        })}
      </div>
      {verdict && (
        <div className="rt-quiz-verdict" role="status">
          <p className="rt-quiz-result">{verdict.correct ? 'درست گفتی! ✓' : `نه؛ سالش ${yearText(verdict.year)} بود.`}</p>
          <p className="bd-text">{verdict.when}: <a href={verdict.href}>{verdict.page}</a></p>
          <Cites list={verdict.sources} />
          <p className="rt-quiz-streak">پیاپی: <b data-testid="quiz-streak">{fa(stats.streak)}</b> روز · بهترین: {fa(stats.best)} · درست: {fa(stats.won)} از {fa(stats.played)}</p>
          <ShareLinks what="quiz" path="/quiz" title="آزمونک روز تاریخ ایران"
            text={`آزمونک امروز تاریخ ایران: ${verdict.correct ? '✓' : '✗'}${stats.streak > 1 ? ` · ${fa(stats.streak)} روز پیاپی` : ''}. تو هم بیا!`} />
          <p className="rt-note">فردا یک پرسش تازه؛ پیاپی ماندنت فقط روی همین دستگاه نگه داشته می‌شود.</p>
        </div>
      )}
    </div>
  )
}
