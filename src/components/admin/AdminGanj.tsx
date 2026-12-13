/* «گنج‌نامه» in the admin panel: the numbers of the road, every stage with its funnel, level and switch (and a sample
 * copy with its answer), the travellers and what can be done for each, and the latest answers. */
import { useCallback, useEffect, useState } from 'react'
import type { AdminGanjAttempt, AdminGanjOverview, AdminGanjPlayer, PuzzleView } from '../../lib/ganj/types'
import { KHANS, MODES, STAGE_COUNT, STOPS, khanOf } from '../../lib/ganj/types'
import { fa } from '../../lib/format'
import { adminGanjAttempts, adminGanjOverview, adminGanjPlayer, adminGanjPlayers, adminGanjPreview, adminGanjStage } from '../../server/ganjApi'
import { mutate } from '../comments/call'
import { Board } from '../ganj/Puzzles'
import '../ganj/ganj.css'
import './adminGanj.css'

const when = (ts: number) => new Intl.DateTimeFormat('fa-IR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Europe/Berlin' }).format(ts)
const span = (ms: number | null) => (ms == null ? '—' : ms < 90_000 ? `${fa(Math.round(ms / 1000))} ثانیه` : ms < 5_400_000 ? `${fa(Math.round(ms / 60_000))} دقیقه` : `${fa(Math.round(ms / 3_600_000))} ساعت`)
const pct = (a: number, b: number) => (b ? `${fa(Math.round((a / b) * 100))}٪` : '—')
type Preview = { stage: number; view: PuzzleView; solution: string; hints: string[] }
/** «خان ۳، منزل ۵» for a stop counted over the whole road */
const stop = (stage: number) => (stage > STAGE_COUNT ? 'گنج' : `خان ${fa(khanOf(stage))}، منزل ${fa(((stage - 1) % STOPS) + 1)}`)
type Action = 'unlock' | 'reset' | 'exclude' | 'include' | 'unflag' | 'forgive'

export function AdminGanj() {
  const [o, setO] = useState<AdminGanjOverview | null>(null)
  const [players, setPlayers] = useState<AdminGanjPlayer[]>([])
  const [total, setTotal] = useState(0)
  const [log, setLog] = useState<AdminGanjAttempt[]>([])
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [preview, setPreview] = useState<Preview | null>(null)
  const [khan, setKhan] = useState(1)
  const [error, setError] = useState<string | null>(null)
  const SIZE = 25

  const load = useCallback(async (q: string, p: number) => {
    const [a, b, c] = await Promise.all([adminGanjOverview(), adminGanjPlayers({ data: { search: q, offset: p * SIZE, limit: SIZE } }), adminGanjAttempts()]).catch(() => [null, null, null] as const)
    if (a?.ok && b?.ok && c?.ok) { setO(a.overview); setPlayers(b.players); setTotal(b.total); setLog(c.attempts); setError(null) } else setError('داده‌ها نرسید. دوباره بزن.')
  }, [])
  useEffect(() => { void load(search, page) }, [load, search, page])

  async function setStage(stage: number, level: number, closed: boolean) {
    const r = await mutate(adminGanjStage, { stage, level, closed })
    if (!r.ok) setError('ذخیره نشد.')
    await load(search, page)
  }
  async function act(userId: number, action: Action) {
    if (action === 'reset' && !window.confirm('راهِ رفتهٔ این مسافر پاک شود و از درِ خانه آغاز کند؟')) return
    const r = await mutate(adminGanjPlayer, { userId, action })
    if (!r.ok) setError('انجام نشد.')
    await load(search, page)
  }
  async function show(stage: number, level: number) {
    const r = await adminGanjPreview({ data: { stage, level } }).catch(() => null)
    if (r?.ok) setPreview({ stage, ...r.preview }); else setError('نمونه ساخته نشد.')
  }

  if (!o) return <p role={error ? 'alert' : undefined}>{error ?? 'در حال بارگیری…'}</p>
  const tiles: [string, number][] = [['مسافر', o.players], ['فعال در ۲۴ ساعت', o.active24h], ['به گنج رسیده‌اند', o.finished], ['پاسخ درستِ ۲۴ ساعت', o.okToday], ['پاسخ غلطِ ۲۴ ساعت', o.wrongToday], ['حساب نشان‌خورده', o.flagged]]
  return (
    <section className="ag" data-testid="admin-ganj">
      <h1 className="ag-h1">گنج‌نامه</h1>
      {error && <p className="ag-error" role="alert">{error}</p>}
      <ul className="ih-admin-stats ag-tiles">
        {tiles.map(([label, n]) => <li key={label} className="ih-admin-stat"><span className="ih-admin-stat-value">{fa(n)}</span><span className="ih-admin-stat-label">{label}</span></li>)}
      </ul>

      <h2 className="ih-admin-h2">منزل‌ها و معماها</h2>
      <p className="ag-note">«رسیده» یعنی مسافرانی که به این منزل پا گذاشته‌اند. سختی از ۱ تا ۵ است و برای مسافرانی که در همان منزل‌اند معمای تازه می‌سازد. منزلِ بسته برای همه «به‌زودی» نشان داده می‌شود.</p>
      <div className="ag-khans" role="group" aria-label="خان">
        {KHANS.map((k) => <button key={k.id} type="button" className="ih-c-btn" aria-pressed={khan === k.id} onClick={() => setKhan(k.id)}>{fa(k.id)}. {k.name} <small>({fa(o.stages.find((s) => s.id === (k.id - 1) * STOPS + 1)?.opened ?? 0)})</small></button>)}
      </div>
      <div className="ih-admin-table-wrap">
        <table className="ih-admin-table">
          <thead><tr><th>منزل</th><th>رسیده</th><th>حل کرده</th><th>درصد حل</th><th>قیف</th><th>خطا</th><th>چراغ</th><th>میانهٔ زمان</th><th>سختی</th><th>وضع</th><th>نمونه</th></tr></thead>
          <tbody>
            {o.stages.filter((s) => s.khan === khan).map((s) => (
              <tr key={s.id}>
                <th scope="row">{fa(((s.id - 1) % STOPS) + 1)}. {s.title}<br /><small>{s.place}</small></th>
                <td>{fa(s.opened)}</td><td>{fa(s.solved)}</td><td>{pct(s.solved, s.opened)}</td>
                <td><span className="ag-bar" style={{ '--w': `${o.players ? (s.solved / o.players) * 100 : 0}%` } as React.CSSProperties} title="سهم همهٔ مسافران که این منزل را حل کرده‌اند" /></td>
                <td>{fa(s.wrong)}</td><td>{fa(s.hints)}</td><td>{span(s.medianMs)}</td>
                <td>
                  <select className="ih-c-input ag-select" value={s.level} aria-label={`سختی ${stop(s.id)}`} onChange={(e) => setStage(s.id, Number(e.target.value), s.closed)}>
                    {[1, 2, 3, 4, 5].map((l) => <option key={l} value={l}>{fa(l)}</option>)}
                  </select>
                </td>
                <td><button type="button" className="ih-c-btn" aria-pressed={s.closed} onClick={() => setStage(s.id, s.level, !s.closed)}>{s.closed ? 'بسته است؛ باز کن' : 'باز است؛ ببند'}</button></td>
                <td><button type="button" className="ih-c-btn" onClick={() => show(s.id, s.level)}>ببین</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {preview && (
        <div className="ag-preview gj" data-testid="ganj-preview">
          <div className="ag-preview-head">
            <h2 className="ih-admin-h2">نمونه: {stop(preview.stage)}، {o.stages[preview.stage - 1].title}</h2>
            <div><button type="button" className="ih-c-btn" onClick={() => show(preview.stage, o.stages[preview.stage - 1].level)}>نمونهٔ دیگر</button> <button type="button" className="ih-c-btn" onClick={() => setPreview(null)}>ببند</button></div>
          </div>
          <div className="gj-card"><fieldset className="gj-board" disabled><Board view={preview.view} send={() => {}} busy={false} gear={[]} /></fieldset></div>
          <p className="ag-answer"><b>جواب:</b> {preview.solution}</p>
          <ul className="ag-hints">{preview.hints.map((h) => <li key={h}>{h}</li>)}</ul>
        </div>
      )}

      <h2 className="ih-admin-h2">مسافران ({fa(total)})</h2>
      <form className="ih-admin-search" onSubmit={(e) => { e.preventDefault(); setPage(0); setSearch(String(new FormData(e.currentTarget).get('q') ?? '')) }}>
        <label className="ih-admin-search-field"><span>جست‌وجو در نام و ایمیل</span><input name="q" className="ih-c-input" defaultValue={search} /></label>
        <button type="submit" className="ih-c-btn">بگرد</button>
      </form>
      <div className="ih-admin-table-wrap">
        <table className="ih-admin-table">
          <thead><tr><th>مسافر</th><th>منزل</th><th>راه</th><th>امتیاز</th><th>شک</th><th>خطا</th><th>چراغ</th><th>آغاز</th><th>آخرین بازی</th><th>وضع</th><th>کارها</th></tr></thead>
          <tbody>
            {players.length === 0 && <tr><td colSpan={11}>هنوز کسی کوله برنداشته است.</td></tr>}
            {players.map((p) => (
              <tr key={p.userId}>
                <th scope="row">{p.name || '—'}<br /><small dir="ltr">{p.email}</small></th>
                <td>{stop(p.stage)}</td><td>{MODES[p.mode]?.name}</td><td>{fa(p.score)}{p.penalty > 0 && <small> (−{fa(p.penalty)})</small>}</td><td>{fa(p.suspicion)}</td><td>{fa(p.wrong)}</td><td>{fa(p.hints)}</td>
                <td>{when(p.startedAt)}</td><td>{when(p.lastAt)}</td>
                <td className="ag-flags">
                  {p.lockedUntil && <span className="ag-chip">قفل تا {when(p.lockedUntil)}</span>}
                  {p.flagged && <span className="ag-chip is-warn">حلِ بسیار تند</span>}
                  {p.penalty > 0 ? <span className="ag-chip is-off">امتیاز کم شده</span> : p.warned && <span className="ag-chip is-warn">هشدار گرفته</span>}
                  {p.excluded && <span className="ag-chip is-off">بیرون از تالار</span>}
                </td>
                <td className="ag-acts">
                  {p.lockedUntil && <button type="button" className="ih-c-btn" onClick={() => act(p.userId, 'unlock')}>قفل را بردار</button>}
                  {p.flagged && <button type="button" className="ih-c-btn" onClick={() => act(p.userId, 'unflag')}>نشان را بردار</button>}
                  {(p.warned || p.penalty > 0 || p.suspicion > 0) && <button type="button" className="ih-c-btn" onClick={() => act(p.userId, 'forgive')}>ببخش (شک و جریمه صفر)</button>}
                  <button type="button" className="ih-c-btn" onClick={() => act(p.userId, p.excluded ? 'include' : 'exclude')}>{p.excluded ? 'به تالار برگردان' : 'از تالار کنار بگذار'}</button>
                  <button type="button" className="ih-c-btn" onClick={() => act(p.userId, 'reset')}>از نو</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {total > SIZE && (
        <div className="ih-admin-pager"><span>{fa(page * SIZE + 1)} تا {fa(Math.min(total, (page + 1) * SIZE))} از {fa(total)}</span>
          <span className="ih-admin-pager-btns"><button type="button" className="ih-c-btn" disabled={page === 0} onClick={() => setPage(page - 1)}>پیشین</button><button type="button" className="ih-c-btn" disabled={(page + 1) * SIZE >= total} onClick={() => setPage(page + 1)}>پسین</button></span></div>
      )}

      <h2 className="ih-admin-h2">آخرین پاسخ‌ها</h2>
      <div className="ih-admin-table-wrap">
        <table className="ih-admin-table">
          <thead><tr><th>زمان</th><th>مسافر</th><th>منزل</th><th>نتیجه</th><th>پس از</th></tr></thead>
          <tbody>
            {log.length === 0 && <tr><td colSpan={5}>هنوز پاسخی نیامده است.</td></tr>}
            {log.map((a, i) => (
              <tr key={i}><td>{when(a.at)}</td><td>{a.name || fa(a.userId)}</td><td>{stop(a.stage)}</td>
                <td>{a.ok ? <span className="ag-chip is-ok">درست</span> : <span className="ag-chip is-off">غلط</span>} {a.fast && <span className="ag-chip is-warn">بسیار تند</span>} {(a.sig & 8) > 0 && <span className="ag-chip is-off">پاسخِ متن کپی‌شده</span>} {(a.sig & 1) > 0 && <span className="ag-chip is-warn">کپی معما</span>} {(a.sig & 2) > 0 && <span className="ag-chip">ترک صفحه</span>} {(a.sig & 4) > 0 && <span className="ag-chip">چسباندن پاسخ</span>}</td><td>{span(a.ms)}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
