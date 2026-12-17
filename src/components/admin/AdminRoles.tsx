/* «نقش‌ها و دسترسی‌ها»: the four roles and what each opens, the team with a rights matrix, adding a reader to the
 * team, and the audit log of every change made in the panel. The one super admin is always first and protected. */
import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import type { AdminAuditRow, AdminRegisteredUser, AdminTeam } from '../../lib/adminTypes'
import { PERMISSIONS, PERMISSION_LABEL, ROLE_DEFAULTS, ROLE_HINT, STAFF_ROLES, type StaffSource } from '../../lib/staff'
import { adminAudit, adminListUsers, adminTeam } from '../../server/adminApi'
import { read } from '../agora/api'
import { AuditList, Card, RoleBadge, faDate, useStaff } from './adminUi'
import { n } from './charts'
import { UserDrawer } from './AdminUserDrawer'
import { Failed, useReport, Waiting } from './AdminJourney'
import './adminPanel.css'

const SOURCE: Record<StaffSource, string> = { bootstrap: 'نشانی راه‌اندازی', env: 'فهرست مدیران سرور', panel: 'از پنل' }

export function AdminRoles({ open }: { open?: number }) {
  const go = useNavigate()
  const { can, isSuper } = useStaff()
  const [rev, setRev] = useState(0)
  const team = useReport<AdminTeam>(async () => { const r = await read(adminTeam, undefined); return r.ok ? r : null }, String(rev))
  const openUser = (id: number | undefined) => void go({ to: '/admin/roles', search: id ? { id } : {}, replace: !id })
  const count = (role: string) => team?.members.filter((m) => m.role === role).length ?? 0
  return (
    <div className="adm-page" data-testid="admin-roles">
      <div className="adm-section-head">
        <div>
          <h1 className="ih-admin-title">نقش‌ها و دسترسی‌ها</h1>
          <p className="adm-muted">چه کسی در پنل چه کاری می‌تواند بکند.</p>
        </div>
      </div>
      <p className="adm-shield" role="note">
        <b>همیشه فقط یک مدیر ارشد هست.</b> مدیر ارشد نشانی راه‌اندازی سایت است؛ هیچ‌کس، حتی خودش، نمی‌تواند نقش یا دسترسی‌اش را بگیرد، مسدودش کند یا مدیر ارشد دومی بسازد. فقط مدیر ارشد کسی را مدیر می‌کند یا مدیری را برمی‌دارد.
      </p>
      <ul className="adm-role-cards" aria-label="نقش‌ها">
        {STAFF_ROLES.map((r) => (
          <li key={r} data-role={r}>
            <div className="adm-role-card-head"><RoleBadge role={r} /><b>{n(count(r))}</b></div>
            <p>{ROLE_HINT[r]}</p>
            <ul className="adm-chips">{ROLE_DEFAULTS[r].map((p) => <li key={p}>{PERMISSION_LABEL[p]}</li>)}</ul>
          </li>
        ))}
      </ul>
      {team === undefined ? <Waiting /> : team === null ? <Failed /> : (
        <>
          <Card title="اعضای تیم" wide action={<span className="adm-muted adm-small">{n(team.members.length)} نفر</span>}>
            {team.superPending && <p className="adm-note">مدیر ارشد هنوز با نشانی راه‌اندازی وارد نشده است؛ با نخستین ورودش خودکار اینجا می‌آید.</p>}
            <div className="ih-admin-table-wrap">
              <table className="adm-table adm-matrix">
                <caption className="sr-only">اعضای تیم و دسترسی هر یک</caption>
                <thead>
                  <tr>
                    <th scope="col">عضو</th><th scope="col">نقش</th>
                    {PERMISSIONS.map((p) => <th key={p} scope="col" className="adm-matrix-p" title={p}><span>{PERMISSION_LABEL[p]}</span></th>)}
                    <th scope="col">از کجا</th><th scope="col">آخرین بازدید</th><th scope="col"><span className="sr-only">کار</span></th>
                  </tr>
                </thead>
                <tbody>
                  {team.members.map((m) => (
                    <tr key={m.id} data-role={m.role}>
                      <th scope="row"><span className="adm-member"><b>{m.displayName || m.username || 'بدون نام'}</b><small dir="ltr">{m.email}</small></span></th>
                      <td><RoleBadge role={m.role} /></td>
                      {PERMISSIONS.map((p) => {
                        const on = m.role === 'super_admin' || m.permissions.includes(p)
                        return <td key={p} className="adm-matrix-cell" data-on={on ? '' : undefined}><span aria-label={on ? 'دارد' : 'ندارد'}>{on ? '✓' : '—'}</span></td>
                      })}
                      <td className="adm-small">{SOURCE[m.source]}{m.grantedBy && <><br /><span className="adm-muted">به دست {m.grantedBy}</span></>}</td>
                      <td className="adm-small">{faDate(m.lastSeenAt)}</td>
                      <td>
                        {m.role === 'super_admin'
                          ? <span className="adm-lock" title="محافظت‌شده">محافظت‌شده</span>
                          : <button type="button" className="adm-row-btn" onClick={() => openUser(m.id)}>{m.may.roles.length ? 'مدیریت' : 'پرونده'}</button>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
          {can('users.manage') && <AddMember onPick={(id) => openUser(id)} isSuper={isSuper} />}
          {can('system.view') && <AuditCard key={rev} />}
        </>
      )}
      {open != null && <UserDrawer id={open} onClose={() => openUser(undefined)} onChanged={() => setRev((x) => x + 1)} />}
    </div>
  )
}

function AddMember({ onPick, isSuper }: { onPick: (id: number) => void; isSuper: boolean }) {
  const [q, setQ] = useState('')
  const [found, setFound] = useState<AdminRegisteredUser[] | null>(null)
  async function find(e: React.FormEvent) {
    e.preventDefault()
    if (!q.trim()) return
    const r = await read(adminListUsers, { search: q.trim(), limit: 8 })
    setFound(r.ok ? r.items : [])
  }
  return (
    <Card title="افزودن به تیم">
      <p className="adm-muted adm-small">{isSuper ? 'خواننده‌ای را پیدا کنید و نقش مدیر، ناظر یا ویراستار بدهید.' : 'خواننده‌ای را پیدا کنید و نقش ناظر یا ویراستار بدهید. مدیر شدن فقط با مدیر ارشد است.'}</p>
      <form className="ih-admin-search" role="search" onSubmit={find}>
        <label className="ih-admin-search-field"><span className="ih-c-small ih-c-muted">نام یا ایمیل</span><input className="ih-c-input" type="search" value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" /></label>
        <button type="submit" className="ih-c-btn ih-c-btn-primary">پیدا کن</button>
      </form>
      {found && (found.length === 0 ? <p className="adm-muted">کسی پیدا نشد.</p> : (
        <ul className="adm-found">
          {found.map((u) => (
            <li key={u.id}>
              <span className="adm-member"><b>{u.displayName || u.username || 'بدون نام'}</b><small dir="ltr">{u.email}</small></span>
              <RoleBadge role={u.role} />
              <button type="button" className="adm-row-btn" onClick={() => onPick(u.id)} disabled={u.role === 'super_admin'}>انتخاب</button>
            </li>
          ))}
        </ul>
      ))}
    </Card>
  )
}

function AuditCard() {
  const [rows, setRows] = useState<AdminAuditRow[] | null>(null)
  const [more, setMore] = useState(true)
  const first = useReport<AdminAuditRow[]>(async () => { const r = await read(adminAudit, {}); return r.ok ? r.items : null }, 'audit')
  const list = rows ?? first ?? []
  async function next() {
    const last = list.at(-1)
    if (!last) return
    const r = await read(adminAudit, { before: last.id })
    if (!r.ok) return
    setRows([...list, ...r.items])
    if (r.items.length < 50) setMore(false)
  }
  return (
    <Card title="دفتر رویدادهای پنل" id="audit">
      {first === undefined ? <Waiting /> : <AuditList rows={list} />}
      {list.length >= 50 && more && <button type="button" className="ih-c-btn" onClick={() => void next()}>رویدادهای قدیمی‌تر</button>}
    </Card>
  )
}
