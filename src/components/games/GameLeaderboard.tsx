/* The table of a game: this week and all time, first names only, the reader's own row marked. One component for every
 * game; the numbers come from getGameBoard (src/server/leaderboard). */
import { useEffect, useState } from 'react'
import { fa } from '../../lib/format'
import type { BoardGame, BoardRow } from '../../lib/leaderboard/rules'
import { BOARD_COUNT_LABEL, BOARD_RULE, BOARD_TITLE } from '../../lib/leaderboard/text'
import { getGameBoard, getOverallBoard } from '../../server/leaderboardApi'
import { useSession } from '../comments/session'
import type { GameBoard } from '../../server/leaderboard/service'
import './leaderboard.css'

const MEDAL = ['🥇', '🥈', '🥉']
const signed = (n: number) => (n > 0 ? `+${fa(n)}` : n < 0 ? `−${fa(-n)}` : fa(0))

function Row({ r, label }: { r: BoardRow; label: [string, string] }) {
  return (
    <li className={`lb-row${r.me ? ' is-me' : ''}${r.rank <= 3 ? ` is-top is-top-${r.rank}` : ''}`} aria-label={`رتبهٔ ${fa(r.rank)}`}>
      <span className="lb-rank">{r.rank <= 3 ? MEDAL[r.rank - 1] : fa(r.rank)}</span>
      <span className="lb-who">
        <b>{r.name}</b>{r.tag && <i className="lb-tag">{fa(r.tag)}</i>}{r.me && <em> (تو)</em>}
        <small>{r.title ? `${r.title} · ` : ''}{fa(r.wins)} {label[0]} از {fa(r.games)} {label[1]}</small>
      </span>
      <span className={`lb-pts${r.points < 0 ? ' is-neg' : ''}`}>{signed(r.points)}</span>
    </li>
  )
}

export function GameLeaderboard({ game, className }: { game: BoardGame; className?: string }) {
  const { me, loaded } = useSession()
  const [board, setBoard] = useState<GameBoard | null>(null)
  const [failed, setFailed] = useState(false)
  const [tab, setTab] = useState<'week' | 'all'>('week')
  useEffect(() => {
    if (!loaded) return
    let off = false
    void getGameBoard({ data: { game } }).then((r) => { if (off) return; if (r.ok) setBoard(r.board); else setFailed(true) }).catch(() => { if (!off) setFailed(true) })
    return () => { off = true }
  }, [game, loaded, me])
  const label = BOARD_COUNT_LABEL[game]
  const rows = board ? (tab === 'week' ? board.week : board.all) : []
  const mine = board ? board.me[tab] : null
  return (
    <section className={`lb ${className ?? ''}`} dir="rtl" aria-label={BOARD_TITLE[game]}>
      <header className="lb-head">
        <span className="lb-orn" aria-hidden="true">❖</span>
        <h2>{BOARD_TITLE[game]}</h2>
        <p>هر برد امتیاز می‌دهد و هر باخت کمی برمی‌دارد. بالاتر برو.</p>
        <div className="lb-tabs" role="tablist">
          <button role="tab" aria-selected={tab === 'week'} className={tab === 'week' ? 'is-on' : ''} onClick={() => setTab('week')}>این هفته</button>
          <button role="tab" aria-selected={tab === 'all'} className={tab === 'all' ? 'is-on' : ''} onClick={() => setTab('all')}>همیشه</button>
        </div>
      </header>
      {failed ? <p className="lb-note">جدول الان باز نشد. کمی بعد دوباره بیا.</p>
        : !board ? <p className="lb-note">…</p>
        : rows.length === 0 ? <p className="lb-note">{tab === 'week' ? 'این هفته هنوز کسی بازی نکرده. نخستین باش.' : 'هنوز کسی بازی نکرده. نخستین باش.'}</p>
        : (
          <ol className="lb-list">
            {rows.map((r) => <Row key={r.rank} r={r} label={label} />)}
            {mine && (<><li className="lb-gap" aria-hidden="true">⋯</li><Row r={mine} label={label} /></>)}
          </ol>
        )}
      {loaded && !me && <p className="lb-note lb-join"><a href="/account/login">وارد شو</a> یا <a href="/account/register">ثبت‌نام کن</a> تا نامت در جدول بیاید.</p>}
      <footer className="lb-foot">
        <p>{BOARD_RULE[game]}</p>
        <p>فقط نام کوچک نشان داده می‌شود. اگر دو نفر هم‌نام باشند، یک شمارهٔ سه‌رقمی جدایشان می‌کند. هفته از شنبه تا جمعه است، به وقت تهران.</p>
      </footer>
    </section>
  )
}

/** the hall of every game together, for /games */
export function OverallLeaderboard() {
  const { me, loaded } = useSession()
  const [tab, setTab] = useState<'week' | 'all'>('week')
  const [data, setData] = useState<{ rows: BoardRow[]; mine: BoardRow | null } | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (!loaded) return
    let off = false
    setData(null)
    void getOverallBoard({ data: { week: tab === 'week' } }).then((r) => { if (off) return; if (r.ok) setData({ rows: r.rows, mine: r.mine }); else setFailed(true) }).catch(() => { if (!off) setFailed(true) })
    return () => { off = true }
  }, [tab, loaded, me])
  return (
    <section className="lb" dir="rtl" aria-label="تالار بزرگ بازی‌ها">
      <header className="lb-head">
        <span className="lb-orn" aria-hidden="true">❖</span>
        <h2>تالار بزرگ</h2>
        <p>امتیاز همهٔ بازی‌ها با هم. هر بازی تالار خودش را هم دارد.</p>
        <div className="lb-tabs" role="tablist">
          <button role="tab" aria-selected={tab === 'week'} className={tab === 'week' ? 'is-on' : ''} onClick={() => setTab('week')}>این هفته</button>
          <button role="tab" aria-selected={tab === 'all'} className={tab === 'all' ? 'is-on' : ''} onClick={() => setTab('all')}>همیشه</button>
        </div>
      </header>
      {failed ? <p className="lb-note">جدول الان باز نشد.</p> : !data ? <p className="lb-note">…</p>
        : data.rows.length === 0 ? <p className="lb-note">هنوز کسی بازی نکرده. نخستین باش.</p>
        : (
          <ol className="lb-list">
            {data.rows.map((r) => <Row key={r.rank} r={r} label={['برد', 'بازی']} />)}
            {data.mine && (<><li className="lb-gap" aria-hidden="true">⋯</li><Row r={data.mine} label={['برد', 'بازی']} /></>)}
          </ol>
        )}
      <footer className="lb-foot"><p>فقط نام کوچک نشان داده می‌شود. هفته از شنبه تا جمعه است، به وقت تهران.</p></footer>
    </section>
  )
}
