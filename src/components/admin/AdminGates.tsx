/* «ویژهٔ اعضا» in the panel: every members-only door (lib/gates.ts) with its switch. On: a guest sees the wall there.
 * Off: the part is open to everyone. The change is live for new page loads within a few seconds. */
import { useEffect, useState } from 'react'
import { adminGates, adminNarrator, adminSetGate } from '../../server/membershipApi'
import type { NarratorAsk } from '../../server/comments/storage/types'
import type { AdminGate } from '../../server/membership/service'
import { mutate } from '../comments/call'
import { refreshSession } from '../comments/session'
import { Card, faDate } from './adminUi'
import './adminGates.css'

export function AdminGates() {
  const [gates, setGates] = useState<AdminGate[] | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState<string | null>(null)
  const [asks, setAsks] = useState<NarratorAsk[] | null>(null)
  useEffect(() => { void adminNarrator().then((r) => { if (r.ok) setAsks(r.asks) }).catch(() => {}) }, [])
  const load = () => adminGates().then((r) => { if (r.ok) setGates(r.gates); else setError('این فهرست باز نشد.') }).catch(() => setError('این فهرست باز نشد.'))
  useEffect(() => { void load() }, [])
  async function flip(g: AdminGate) {
    setBusy(g.id); setError('')
    const r = await mutate(adminSetGate, { id: g.id, enabled: !g.enabled })
    if (!r.ok) setError('ذخیره نشد. دوباره تلاش کن.')
    await load()
    void refreshSession()
    setBusy(null)
  }
  const on = gates?.filter((g) => g.enabled).length ?? 0
  return (
    <div className="adm-page" dir="rtl">
      <header>
        <h1 className="ih-admin-title">ویژهٔ اعضا</h1>
        <p className="adm-gates-lede">هر بخشی که روشن باشد، مهمان به‌جایش دیوار «ویژهٔ اعضا» را می‌بیند و باید وارد شود. متن شاهان، دودمان‌ها، رویدادها و شهرها هرگز پشت دیوار نمی‌روند.</p>
      </header>
      {error && <p className="adm-gates-error" role="alert">{error}</p>}
      <Card title={gates ? `${new Intl.NumberFormat('fa-IR').format(on)} بخش از ${new Intl.NumberFormat('fa-IR').format(gates.length)} بخش بسته است` : 'بخش‌ها'} wide action={<a className="adm-link" href="/admin/features?f=join">قیف عضویت ←</a>}>
        {!gates ? <p aria-busy="true">…</p> : (
          <ul className="adm-gates">
            {gates.map((g) => (
              <li key={g.id} data-on={g.enabled ? '' : undefined} data-testid={`gate-${g.id}`}>
                <div className="adm-gate-text">
                  <b>{g.label}</b>
                  <span>{g.pitch}</span>
                  <small>جا: <span dir="auto">{g.where}</span> · {g.updatedAt ? `آخرین تغییر ${faDate(g.updatedAt)}` : `پیش‌فرض: ${g.defaultOn ? 'بسته' : 'باز'}`}</small>
                </div>
                <button type="button" role="switch" aria-checked={g.enabled} aria-label={`ویژهٔ اعضا بودن ${g.label}`} className="adm-switch" disabled={busy === g.id} onClick={() => flip(g)}>
                  <i aria-hidden="true" /><span>{g.enabled ? 'فقط اعضا' : 'باز برای همه'}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <Card title="آخرین پرسش‌ها از راوی" wide>
        {!asks ? <p aria-busy="true">…</p> : asks.length === 0 ? <p>هنوز کسی از راوی نپرسیده است.</p> : (
          <ul className="adm-asks" data-testid="narrator-asks">
            {asks.map((a, i) => (
              <li key={`${a.at}-${i}`} data-empty={a.hits === 0 ? '' : undefined}>
                <b>{a.question}</b>
                <small>{faDate(a.at)} · {a.hits === 0 ? 'پاسخی نیافت' : <>پاسخ از <a className="adm-link" href={a.top ?? '#'} dir="ltr">{a.top}</a></>}</small>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
