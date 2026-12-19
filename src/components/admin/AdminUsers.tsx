/* Registered readers: counts, the sign-up trend, search and status filters, and each reader's file in a drawer where
 * the viewer edits what they may. Visible only inside the admin layout after a server-side gate. */
import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { adminInsights, adminListUsers } from '../../server/adminApi'
import type { AdminUserList, AdminRegisteredUser, AdminUserStatus, AdminInsights } from '../../lib/adminTypes'
import { read } from '../agora/api'
import { errorText, strings } from '../comments/strings'
import { Card, RoleBadge, faDate, useStaff } from './adminUi'
import { PALETTE, Stat, TrendChart, n } from './charts'
import { UserDrawer } from './AdminUserDrawer'
import { useReport } from './AdminJourney'
import './adminPanel.css'

const t = strings('fa')
const METHOD: Record<string, string> = { code: 'کد ایمیل', password: 'رمز عبور', link: 'پیوند تأیید', google: 'گوگل', telegram: 'تلگرام', github: 'گیت‌هاب' }
const STATUS: [AdminUserStatus | '', string][] = [['', 'همه'], ['verified', 'تأییدشده'], ['unverified', 'تأییدنشده'], ['blocked', 'مسدود']]

function useWideTable() {
  const [wide, setWide] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 72rem)')
    const on = () => setWide(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return wide
}

export function AdminUsers({ open }: { open?: number }) {
  const go = useNavigate()
  const { can } = useStaff()
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<AdminUserStatus | ''>('')
  const [data, setData] = useState<AdminUserList | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const trend = useReport<AdminInsights>(async () => {
    if (!can('analytics.view')) return null
    const r = await read(adminInsights, { days: 30 })
    return r.ok ? r : null
  }, 'users-trend')

  const load = useCallback(async (off = 0) => {
    setBusy(true)
    try {
      const r = await adminListUsers({ data: { search: search || undefined, status: status || undefined, offset: off } })
      if (!r.ok) { setError(errorText(t, 'fa', r)); return }
      setError('')
      setData(r)
    } catch { setError(t.errors.network) } finally { setBusy(false) }
  }, [search, status])

  useEffect(() => { void load(0) }, [load])

  const openUser = (id: number | undefined) => void go({ to: '/admin/users', search: id ? { id } : {}, replace: !id })
  const from = data && data.total ? data.offset + 1 : 0
  const to = data ? Math.min(data.offset + data.items.length, data.total) : 0
  const hasPrev = !!data && data.offset > 0
  const hasNext = !!data && data.offset + data.items.length < data.total
  const wide = useWideTable()

  return (
    <div className="ih-admin-users adm-page">
      <div className="adm-section-head">
        <div>
          <h1 className="ih-admin-title">کاربران ثبت‌نام‌شده</h1>
          <p className="adm-muted">روی هر نام بزنید تا پرونده، ویرایش و نقشش باز شود.</p>
        </div>
      </div>
      {data && (
        <ul className="adm-stats" aria-label="شمار کاربران">
          <Stat label="همه" value={data.stats.total} tone={0} />
          <Stat label="امروز" value={data.stats.today} tone={1} />
          <Stat label="۷ روز" value={data.stats.last7d} tone={2} />
          <Stat label="۳۰ روز" value={data.stats.last30d} tone={3} spark={trend ? trend.signups.map((d) => d.signups) : undefined} />
        </ul>
      )}
      {trend && (
        <Card title="عضویت در ۳۰ روز اخیر">
          <TrendChart label="عضو تازه در هر روز" height={150} days={trend.signups.map((d) => d.day)} series={[{ label: 'عضو تازه', values: trend.signups.map((d) => d.signups), color: PALETTE[0] }]} empty="در این ۳۰ روز کسی عضو نشده است." />
        </Card>
      )}
      <div className="adm-toolbar">
        <form className="ih-admin-search" onSubmit={(e) => { e.preventDefault(); setSearch(searchInput.trim()) }} role="search">
          <label className="ih-admin-search-field">
            <span className="ih-c-small ih-c-muted">جستجو</span>
            <input className="ih-c-input" type="search" name="q" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="نام، نام کاربری یا ایمیل" autoComplete="off" />
          </label>
          <button type="submit" className="ih-c-btn ih-c-btn-primary" disabled={busy}>جستجو</button>
          {search !== '' && <button type="button" className="ih-c-btn" onClick={() => { setSearchInput(''); setSearch('') }}>پاک کردن</button>}
        </form>
        <div className="ih-p-seg" role="group" aria-label="وضعیت حساب">
          {STATUS.map(([k, l]) => <button key={k} type="button" aria-pressed={status === k} onClick={() => setStatus(k)}>{l}</button>)}
        </div>
      </div>
      {error && <p className="ih-c-error" role="alert">{error}</p>}
      {data && data.items.length === 0 && (
        <div className="adm-chart-empty">{search || status ? 'کسی با این جستجو پیدا نشد.' : 'هنوز کسی ثبت‌نام نکرده است.'}</div>
      )}
      {data && data.items.length > 0 && (
        <>
          {wide ? (
            <div className="ih-admin-table-wrap">
              <table className="ih-admin-table adm-table">
                <caption className="sr-only">فهرست کاربران ثبت‌نام‌شده</caption>
                <thead>
                  <tr>
                    <th scope="col">نام</th><th scope="col">ایمیل</th><th scope="col">ثبت‌نام</th><th scope="col">آخرین بازدید</th>
                    <th scope="col">شیوهٔ ورود</th><th scope="col">نقش</th><th scope="col">وضعیت</th><th scope="col"><span className="sr-only">کار</span></th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((u) => (
                    <tr key={u.id}>
                      <th scope="row"><NameCell u={u} onOpen={() => openUser(u.id)} /></th>
                      <td><bdi dir="ltr">{u.email}</bdi></td>
                      <td><time dateTime={new Date(u.createdAt).toISOString()}>{faDate(u.createdAt)}</time></td>
                      <td>{faDate(u.lastSeenAt)}</td>
                      <td>{u.lastAuthMethod ? METHOD[u.lastAuthMethod] ?? u.lastAuthMethod : '—'}</td>
                      <td><RoleBadge role={u.role} /></td>
                      <td><Status u={u} /></td>
                      <td><button type="button" className="adm-row-btn" onClick={() => openUser(u.id)} aria-label={`پروندهٔ ${u.displayName || u.email || u.username || u.id}`}>پرونده</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <ol className="ih-admin-user-cards">
              {data.items.map((u) => (
                <li key={u.id} className="ih-admin-user-card">
                  <div className="ih-admin-user-card-head"><NameCell u={u} onOpen={() => openUser(u.id)} /><RoleBadge role={u.role} /></div>
                  <p className="ih-admin-user-email" dir="ltr"><bdi>{u.email}</bdi></p>
                  <dl className="ih-admin-dl">
                    <div><dt>ثبت‌نام</dt><dd>{faDate(u.createdAt)}</dd></div>
                    <div><dt>آخرین بازدید</dt><dd>{faDate(u.lastSeenAt)}</dd></div>
                    <div><dt>شیوهٔ ورود</dt><dd>{u.lastAuthMethod ? METHOD[u.lastAuthMethod] ?? u.lastAuthMethod : '—'}</dd></div>
                    <div><dt>وضعیت</dt><dd><Status u={u} /></dd></div>
                  </dl>
                </li>
              ))}
            </ol>
          )}
          <div className="ih-admin-pager">
            <p className="ih-c-small ih-c-muted">نمایش {n(from)} تا {n(to)} از {n(data.total)}</p>
            <div className="ih-admin-pager-btns">
              <button type="button" className="ih-c-btn" disabled={!hasPrev || busy} onClick={() => void load(Math.max(0, data.offset - data.limit))}>قبلی</button>
              <button type="button" className="ih-c-btn" disabled={!hasNext || busy} onClick={() => void load(data.offset + data.limit)}>بعدی</button>
            </div>
          </div>
        </>
      )}
      {open != null && <UserDrawer id={open} onClose={() => openUser(undefined)} onChanged={() => void load(data?.offset ?? 0)} />}
    </div>
  )
}

function NameCell({ u, onOpen }: { u: AdminRegisteredUser; onOpen: () => void }) {
  const name = u.displayName?.trim() || 'بدون نام'
  return (
    <span className="ih-admin-name">
      <button type="button" className="adm-name-btn" onClick={onOpen} title="پرونده، ویرایش و نقش">{name}</button>
      {u.username && <a href={`/u/${u.username}`} className="ih-c-link ih-admin-handle" dir="ltr">@{u.username}</a>}
    </span>
  )
}

function Status({ u }: { u: AdminRegisteredUser }) {
  return (
    <span className="ih-admin-flags">
      {u.emailVerifiedAt ? <span className="adm-flag" data-ok="">ایمیل تأییدشده</span> : <span className="adm-flag" data-warn="">ایمیل تأییدنشده</span>}
      {u.blocked && <span className="adm-flag" data-bad="">مسدود</span>}
    </span>
  )
}
