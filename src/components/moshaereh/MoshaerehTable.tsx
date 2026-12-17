/* /games/moshaereh/$code: live online Moshaereh table on the arena engine. */
import { useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import type { MoshaerehState } from '../../lib/moshaereh/rules'
import { createArenaTable } from '../../server/arenaApi'
import { AuthForm } from '../comments/AuthForm'
import { mutate } from '../comments/call'
import { useSession } from '../comments/session'
import '../comments/comments.css'
import { arenaErrorFa, useArenaTable } from '../arena/useArenaTable'
import { MoshaerehStage } from './MoshaerehStage'
import './moshaereh.css'

export function MoshaerehTable({ code }: { code: string }) {
  const { me, loaded } = useSession()
  const go = useNavigate()
  const { view, error, offline, busy, skew, send, refreshNow } = useArenaTable<MoshaerehState, never>(code, Boolean(loaded && me))
  const [copied, setCopied] = useState(false)
  const [rematchErr, setRematchErr] = useState<string | null>(null)

  const url = typeof location === 'undefined' ? '' : `${location.origin}/games/moshaereh/${code}`

  if (!loaded) return <div className="ms ms-stage" dir="rtl"><p className="ms-fine">در حال بارگذاری میز…</p></div>
  if (!me) {
    return (
      <div className="ms ms-stage" dir="rtl">
        <div className="ms-card">
          <h1>مشاعرهٔ زنده · میز بازی</h1>
          <p>برای پیوستن به این مشاعره وارد حسابت شو.</p>
          <AuthForm locale="fa" />
        </div>
      </div>
    )
  }
  if (error && !view) {
    return (
      <div className="ms ms-stage" dir="rtl">
        <div className="ms-banner is-warn">{error}</div>
        <p><Link to="/games/moshaereh" className="ms-btn is-quiet">بازگشت به مشاعرهٔ زنده</Link></p>
      </div>
    )
  }
  if (!view) return <div className="ms ms-stage" dir="rtl"><p className="ms-fine">در حال اتصال به میز…</p></div>

  const st = view.state
  const p0 = view.players[0]?.name ?? 'بازیکن یک'
  const p1 = view.players[1]?.name ?? 'منتظر حریف…'

  const copyLink = async () => {
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch { /* ignore */ }
  }

  const rematch = async () => {
    setRematchErr(null)
    const r = await mutate(createArenaTable, { game: 'moshaereh', mode: view.mode === 'bot' ? 'bot' : 'friend', level: view.mode === 'bot' ? (view.level || 2) : undefined })
    if (r.ok) void go({ to: '/games/moshaereh/$code', params: { code: r.view.code } })
    else setRematchErr(arenaErrorFa(r.error))
  }

  return (
    <div className="ms ms-stage" dir="rtl">
      <div className="ms-topbar">
        <div>
          <p className="ms-kicker">مشاعرهٔ زنده · میز {code}</p>
          <h1>{view.status === 'waiting' ? 'در انتظار پیوستن دوست' : view.status === 'over' ? 'پایان مشاعره' : 'مشاعره در جریان است'}</h1>
        </div>
        <div className="ms-actions">
          <Link to="/games/moshaereh" className="ms-btn is-ghost">صفحهٔ مشاعره</Link>
          {view.status === 'playing' && view.seat !== -1 && (
            <button type="button" className="ms-btn is-danger" disabled={busy} onClick={() => { void send({ type: 'resign' }) }}>واگذاری</button>
          )}
        </div>
      </div>

      {offline && <div className="ms-banner is-warn">اتصال قطع شد؛ در حال تلاش دوباره…</div>}
      {rematchErr && <div className="ms-banner is-warn">{rematchErr}</div>}

      {view.status === 'waiting' && (
        <div className="ms-invite">
          <h3>لینک دعوت برای دوستت</h3>
          <p className="ms-fine">این لینک را بفرست؛ به محض اینکه بازش کند، تایمر ۳۰ ثانیه‌ای مشاعره شروع می‌شود.</p>
          <div className="ms-invite-url">{url}</div>
          <button type="button" className="ms-btn" onClick={() => { void copyLink() }}>{copied ? 'کپی شد ✓' : 'کپی لینک دعوت'}</button>
        </div>
      )}

      <MoshaerehStage
        state={st}
        mySeat={view.seat}
        players={[p0, p1]}
        playing={view.status === 'playing'}
        busy={busy}
        skew={skew}
        error={error}
        tableCode={code}
        onPlayVerse={(payload) => send({ type: 'play', ...payload })}
        onPass={() => send({ type: 'pass' })}
        onTimeout={() => { void refreshNow() }}
        onRematch={() => { void rematch() }}
      />
    </div>
  )
}
