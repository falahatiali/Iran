import { candlesLeft, MAX_GUESSES, rankOf, scoreOf, squareOf, type DayResult, type Reveal } from '../../lib/chistan/game'
import { fa } from '../../lib/format'
import { track } from '../../lib/engagement'
import { Countdown } from './Countdown'
import { CountUp } from './CountUp'

const mult = (m: number) => `×${fa(m.toFixed(1).replace('.', '٫'))}`

/** The curtain: verdict, title, points (rolling up), the answer, the emoji grid and the share button. */
export function EndCard({ result, answer, streak, isToday, copied, onShare }: { result: DayResult; answer: Reveal | null; streak: number; isToday: boolean; copied: boolean; onShare: () => void }) {
  const score = scoreOf(result, streak)
  const rank = rankOf(result)
  return (
    <section className={`ch-end ${result.won ? 'is-won' : 'is-lost'}`} aria-live="polite">
      <p className="ch-end-kicker">{result.won ? `آفرین! با ${fa(result.guesses.length)} حدس` : 'این بار نشد'}</p>
      <p className="ch-end-line">{result.won ? 'مرا از پشت پرده بیرون کشیدید.' : 'شمع‌ها همه خاموش شد و رازم این بار پنهان ماند.'}</p>
      {rank && <p className="ch-rank"><span>لقب امروز شما</span><b>{rank}</b></p>}
      {result.won && (
        <p className="ch-score" aria-label={`امتیاز ${fa(score.total)}`}>
          <span className="ch-score-calc">{fa(score.base)} {streak > 1 && <em>{mult(score.multiplier)} برای {fa(streak)} روز پیاپی</em>}</span>
          <span className="ch-score-total">⭐ <CountUp to={score.total} /></span>
        </p>
      )}
      {answer && (
        <p className="ch-answer">
          پاسخ: <a href={answer.href} onClick={() => track('daily_click', { feature: 'game', to: answer.href })}>{answer.name}</a>
          <span>{answer.dynasty} · {answer.reign}</span>
        </p>
      )}
      <pre className="ch-grid" aria-label="نتیجه">{result.guesses.map(squareOf).join('\n')}</pre>
      <p className="ch-candles-left" aria-hidden="true">{'🕯️'.repeat(candlesLeft(result))}{'💨'.repeat(MAX_GUESSES - candlesLeft(result))}</p>
      <div className="ch-end-acts">
        <button type="button" className="ch-btn is-primary" onClick={onShare}>{copied ? 'رونوشت شد' : 'هم‌رسانی نتیجه'}</button>
        {answer && <a className="ch-btn" href={answer.href}>خواندن پرونده</a>}
      </div>
      {isToday && <p className="ch-next">چیستان بعدی تا <Countdown /> دیگر</p>}
    </section>
  )
}
