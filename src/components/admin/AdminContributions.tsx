/* «پیشنهادهای اصلاح»: what readers proposed, and the admin's decision on each (accept or reject, with a note the reader gets by mail). */
import { useCallback, useEffect, useState } from 'react'
import { KINDS, type Kind } from '../../lib/contributions/rules'
import { adminContributions, decideContribution } from '../../server/contributionsApi'
import type { AdminContributionWire } from '../../server/contributions/service'
import { fa } from '../../lib/format'
import { mutate } from '../comments/call'
import { contributionError, STATUS_NAMES } from '../contributions/errors'
import '../contributions/contributions.css'

type Filter = 'pending' | 'accepted' | 'rejected' | 'all'
const FILTERS: { id: Filter; label: string }[] = [
  { id: 'pending', label: 'در انتظار' }, { id: 'accepted', label: 'پذیرفته‌شده' }, { id: 'rejected', label: 'ردشده' }, { id: 'all', label: 'همه' },
]
const faDate = (ts: number) => new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Berlin' }).format(ts)

export function AdminContributions() {
  const [filter, setFilter] = useState<Filter>('pending')
  const [items, setItems] = useState<AdminContributionWire[] | null>(null)
  const [pending, setPending] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async (f: Filter) => {
    const r = await adminContributions({ data: f === 'all' ? {} : { status: f } }).catch(() => null)
    if (r && r.ok) { setItems(r.contributions); setPending(r.pending); setError(null) } else setError(contributionError(r ? r.error : 'network'))
  }, [])
  useEffect(() => { void load(filter) }, [filter, load])

  if (error && !items) return <p role="alert">{error}</p>
  return (
    <section className="ct-admin" data-testid="admin-contributions">
      <h1 className="ct-h2">پیشنهادهای اصلاح</h1>
      <p className="ct-lead">{fa(pending)} پیشنهاد در انتظار. پذیرفتن فقط تصمیم را ثبت می‌کند و به نویسنده نامه می‌رود (اگر ایمیل تنظیم باشد)؛ خودِ متن را باید خودت در کد اصلاح کنی.</p>
      <div className="ct-admin-filter" role="group" aria-label="صافی">
        {FILTERS.map((f) => <button key={f.id} type="button" className="ct-btn" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>{f.label}</button>)}
      </div>
      {error ? <p className="ct-error" role="alert">{error}</p> : null}
      {!items ? <p>در حال بارگیری…</p> : items.length === 0 ? <p>پیشنهادی نیست.</p> : (
        <ul className="ct-list">
          {items.map((c) => <Row key={c.id} c={c} onDecided={() => load(filter)} />)}
        </ul>
      )}
    </section>
  )
}

function Row({ c, onDecided }: { c: AdminContributionWire; onDecided: () => Promise<void> }) {
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  async function decide(decision: 'accepted' | 'rejected') {
    setBusy(true); setError(null)
    const r = await mutate(decideContribution, { id: c.id, decision, note })
    setBusy(false)
    if (!r.ok) { setError(contributionError(r.error)); return }
    await onDecided()
  }
  return (
    <li className="ct-item" data-status={c.status} data-testid="admin-contribution">
      <div className="ct-item-head">
        <span>{c.author} · {KINDS[c.kind as Kind] ?? c.kind} · <a href={c.page}>{c.page}</a></span>
        <span><span className="ct-status" data-status={c.status}>{STATUS_NAMES[c.status]}</span> · {faDate(c.createdAt)}</span>
      </div>
      {c.quote ? <blockquote className="ct-quote">{c.quote}</blockquote> : null}
      <p className="ct-body">{c.proposal}</p>
      {c.source ? <p className="ct-note">منبع: {c.source}</p> : null}
      {c.status === 'pending' ? (
        <div className="ct-field">
          <label htmlFor={`ct-note-${c.id}`}>یادداشت برای نویسنده (اختیاری)</label>
          <textarea id={`ct-note-${c.id}`} className="ct-text" style={{ minBlockSize: '3rem' }} value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} />
          <div className="ct-actions">
            <button type="button" className="ct-btn is-primary" disabled={busy} onClick={() => decide('accepted')}>بپذیر</button>
            <button type="button" className="ct-btn" disabled={busy} onClick={() => decide('rejected')}>رد کن</button>
            {error ? <p className="ct-error" role="alert">{error}</p> : null}
          </div>
        </div>
      ) : c.adminNote ? <p className="ct-note">یادداشت: {c.adminNote}</p> : null}
    </li>
  )
}
