import { Link } from '@tanstack/react-router'
import { candlesLeft, MAX_GUESSES, puzzleNumber, rankOf, scoreOf, type DayResult, type Reveal } from '../../lib/chistan/game'
import { fa } from '../../lib/format'
import { track } from '../../lib/engagement'
import { Countdown } from './Countdown'
import { CountUp } from './CountUp'
import { BookIcon, ImageIcon, ShareIcon, StarIcon } from './icons'
import { Tile, tileWords } from './Tile'
import type { ChistanHost } from './host'

const mult = (m: number) => `×${fa(m.toFixed(1).replace('.', '٫'))}`

/** The curtain. First the verdict: the day's title, the points rolling up, one tile per guess and the two ways to
 * share. Then the figure itself: who it was, the site's own line about them, and the doors onward (the dossier, the
 * dynasty, an older riddle still unsolved, the day's quiz). */
export function EndCard({ result, answer, streak, isToday, copied, onShare, onCard, route, older }: {
  result: DayResult; answer: Reveal | null; streak: number; isToday: boolean; copied: boolean; onShare: () => void
  /** makes the picture card (absent where the host shares in its own way) */
  onCard?: () => void
  route: ChistanHost['route']
  /** an earlier puzzle the reader has not finished */
  older: string | null
}) {
  const score = scoreOf(result, streak)
  const rank = rankOf(result)
  const left = candlesLeft(result)
  const go = (to: string) => () => track('daily_click', { feature: 'game', to })
  return (
    <section className={`ch-end ${result.won ? 'is-won' : 'is-lost'}`} aria-live="polite">
      <div className="ch-verdict">
        <span className="ch-stamp" aria-hidden="true"><span>{result.won ? 'گشوده شد' : 'در پرده ماند'}</span></span>
        <p className="ch-end-kicker">{result.won ? `آفرین! با ${fa(result.guesses.length)} حدس` : 'این بار نشد'}</p>
        <p className="ch-end-line">{result.won ? 'مرا از پشت پرده بیرون کشیدید.' : 'شمع‌ها همه خاموش شد و رازم این بار پنهان ماند.'}</p>
        {rank && <p className="ch-rank"><span>لقب امروز شما</span><b>{rank}</b></p>}
        {result.won && (
          <p className="ch-score" aria-label={`امتیاز ${fa(score.total)}`}>
            {streak > 1 && <span className="ch-score-calc">{fa(score.base)} <em>{mult(score.multiplier)} برای {fa(streak)} روز پیاپی</em></span>}
            <span className="ch-score-total"><StarIcon size={26} /> <CountUp to={score.total} /></span>
          </p>
        )}
        <ol className="ch-grid" aria-label="نتیجه، حدس به حدس">
          {result.guesses.map((f, i) => <li key={f.id} style={{ ['--i' as string]: i }}><Tile f={f} size={18} /><span className="sr-only">{tileWords(f)}</span></li>)}
        </ol>
        <p className="ch-candles-left">{fa(left)} شمع از {fa(MAX_GUESSES)} روشن ماند</p>
        <div className="ch-end-acts">
          <button type="button" className="ch-btn is-primary" onClick={onShare}><ShareIcon />{copied ? 'رونوشت شد' : 'هم‌رسانی نتیجه'}</button>
          {onCard && <button type="button" className="ch-btn" onClick={onCard}><ImageIcon />کارت تصویری</button>}
        </div>
        {isToday && <p className="ch-next">چیستان بعدی تا <Countdown /> دیگر</p>}
      </div>

      {answer && (
        <div className="ch-dossier">
          <p className="ch-dossier-kicker">اکنون او را بشناسید</p>
          <p className="ch-answer">
            پاسخ: <a href={answer.href} onClick={go(answer.href)}>{answer.name}</a>
            <span>{answer.dynasty} · {answer.reign}</span>
          </p>
          {answer.about && <p className="ch-about">{answer.about}</p>}
          <div className="ch-end-acts">
            <a className="ch-btn is-primary" href={answer.href} onClick={go(answer.href)}><BookIcon />خواندن پرونده</a>
            {answer.dynastyHref && <a className="ch-btn" href={answer.dynastyHref} onClick={go(answer.dynastyHref)}>{answer.dynasty}</a>}
          </div>
          <ul className="ch-onward">
            {older && <li><Link to={route} search={{ d: older }} onClick={go('archive')}>چیستان شمارهٔ {fa(puzzleNumber(older))} هنوز ناگشوده است</Link></li>}
            {route === '/chistan' && <li><a href="/quiz" onClick={go('/quiz')}>آزمونک روز: این رویداد در چه سالی بود؟</a></li>}
          </ul>
        </div>
      )}
    </section>
  )
}
