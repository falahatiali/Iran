/* The end of a round of ten: the score, the record, what was missed, the nearest goal of «ایرانِ من», and one large
 * button that keeps the reader playing. Leaving is never the loudest thing here. */
import { Link } from '@tanstack/react-router'
import { fa } from '../../../lib/format'
import { squares } from '../../../lib/mapgame/practice'

export interface EndRow { key: string; name: string; right: boolean; province?: string; city?: string }
export interface Versus { me: number; them: number; verdict: 'won' | 'lost' | 'tie'; mine: readonly boolean[]; theirs: readonly boolean[] }

const VERDICT = { won: 'این بار تو بردی!', lost: 'این بار دوستت برد. یک دور دیگر؟', tie: 'مساوی شدید!' } as const

function PlaceLink({ row }: { row: EndRow }) {
  if (row.city) return <Link to="/city/$slug" params={{ slug: row.city }}>{row.name}</Link>
  if (row.province) return <Link to="/province/$slug" params={{ slug: row.province }}>{row.name}</Link>
  return <>{row.name}</>
}

export function RoundEnd({ title, rows, score, practice, record, goal, note, versus, shared, onMakeup, onAgain, onShare, onInvite }: {
  title: string
  rows: readonly EndRow[]
  score: number
  /** why this round does not count for the public table, when it does not */
  practice?: string
  record?: { best: number; fresh: boolean }
  goal?: string
  note?: string
  versus?: Versus
  /** which share button was just used */
  shared?: 'result' | 'invite'
  onMakeup?: () => void
  onAgain: () => void
  onShare?: () => void
  onInvite?: () => void
}) {
  const missed = rows.filter((r) => !r.right)
  const pages = rows.filter((r) => r.city || r.province)
  return (
    <div className="pl-result mg-end" role="status" data-testid="mg-round-end">
      <h2>{title}</h2>
      <p><b>{fa(score)} از {fa(rows.length)}.</b> {practice && <span>{practice}</span>}</p>
      <p className="mg-squares" aria-hidden="true">{squares(rows.map((r) => r.right))}</p>
      {record && <p data-testid="mg-record">{record.fresh ? 'رکورد تازه! ' : ''}رکورد تو در این حالت: {fa(record.best)}</p>}
      {note && <p>{note}</p>}
      {versus && (
        <p className="mg-versus" data-testid="mg-versus">
          تو {fa(versus.me)}، دوستت {fa(versus.them)}. {VERDICT[versus.verdict]}
          <span aria-hidden="true">دوستت: {squares(versus.theirs)}</span>
        </p>
      )}
      {goal && <p className="mg-goal" data-testid="mg-goal">{goal}</p>}
      {missed.length > 0 && (
        <>
          <h3>جاهایی که بار اول پیدا نشد</h3>
          <ul className="mg-missed">{missed.map((r) => <li key={r.key}>{r.name}</li>)}</ul>
        </>
      )}
      {onMakeup && missed.length > 0
        ? <button type="button" className="mg-again" onClick={onMakeup}>اشتباه‌هایم را جبران کنم</button>
        : <button type="button" className="mg-again" onClick={onAgain}>دوباره</button>}
      <div className="mg-share">
        {onMakeup && missed.length > 0 && <button type="button" className="pl-btn" onClick={onAgain}>دور تازه</button>}
        {onShare && <button type="button" className="pl-btn" onClick={onShare}>{shared === 'result' ? 'رونوشت شد ✓' : 'فرستادن نتیجه'}</button>}
        {onInvite && <button type="button" className="pl-btn" onClick={onInvite}>{shared === 'invite' ? 'پیوند رونوشت شد ✓' : 'دوستت را به همین ده پرسش دعوت کن'}</button>}
      </div>
      {pages.length > 0 && <p className="mg-pages">صفحه‌های این دور: {pages.map((r, i) => <span key={r.key}>{i > 0 && '، '}<PlaceLink row={r} /></span>)}</p>}
    </div>
  )
}
