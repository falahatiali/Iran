import { Link } from '@tanstack/react-router'
import { EMPTY_STATE, MAX_GUESSES, puzzleNumber, stats, type ChistanState } from '../../lib/chistan/game'
import { isoDate, type YMD } from '../../lib/daily/calendar'
import { fa } from '../../lib/format'
import { track } from '../../lib/engagement'
import { useProgress } from '../../lib/progress/useProgress'

/** The daily game's door on the homepage: today's number, and the reader's own result and streak once played. */
export function GameTeaser({ today, to = '/chistan' }: { today: YMD; to?: '/chistan' | '/tg/chistan' }) {
  const [state] = useProgress<ChistanState>('chistan', EMPTY_STATE)
  const date = isoDate(today)
  const r = state?.days[date]
  const st = state ? stats(state, date) : null
  const status = r?.done ? (r.won ? `امروز را با ${fa(r.guesses.length)} حدس بردید` : 'چیستان امروز را باختید؛ فردا دوباره') : r ? `${fa(MAX_GUESSES - r.guesses.length)} حدس باقی مانده` : '«من کیستم؟» شش شمع، شش سرنخ مستند'
  return (
    <Link to={to} className="daily-game" onClick={() => track('daily_click', { feature: 'game', to })}>
      <span className="daily-game-icon" aria-hidden="true">؟</span>
      <span className="daily-game-body">
        <span className="daily-kicker">بازی روزانه · شمارهٔ {fa(puzzleNumber(date))}</span>
        <span className="daily-game-title">چیستان تاریخ</span>
        <span className="daily-game-status">{status}</span>
      </span>
      {st && st.streak > 0 && <span className="daily-game-streak"><b>{fa(st.streak)}</b> روز پیاپی</span>}
      <span className="daily-game-cta">{r?.done ? 'دیدن نتیجه' : 'بازی کن'} ←</span>
    </Link>
  )
}
