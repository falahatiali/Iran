/* Registered readers, visible only inside the admin layout after a server-side gate. */
import { useCallback, useEffect, useState } from 'react'
import { adminListUsers } from '../../server/adminApi'
import type { AdminUserList, AdminRegisteredUser } from '../../lib/adminTypes'
import { errorText, num, strings } from '../comments/strings'

const t = strings('fa')
const METHOD: Record<string, string> = { code: 'کد ایمیل', password: 'رمز عبور', link: 'پیوند تأیید' }


const faDate = (ts: number | null) => {
  if (ts == null) return '—'
  return new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium', timeStyle: 'short' }).format(ts)
}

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

export function AdminUsers() {
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [data, setData] = useState<AdminUserList | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(async (off = 0, q = search) => {
    setBusy(true)
    try {
      const r = await adminListUsers({ data: { search: q || undefined, offset: off } })
      if (!r.ok) { setError(errorText(t, 'fa', r)); return }
      setError('')
      setData(r)
    } catch { setError(t.errors.network) } finally { setBusy(false) }
  }, [search])

  useEffect(() => { void load(0, search) }, [load, search])

  function submit(e: React.FormEvent) {
    e.preventDefault()
    setSearch(searchInput.trim())
  }

  const from = data && data.total ? data.offset + 1 : 0
  const to = data ? Math.min(data.offset + data.items.length, data.total) : 0
  const hasPrev = !!data && data.offset > 0
  const hasNext = !!data && data.offset + data.items.length < data.total
  const wide = useWideTable()

  return (
    <div className="ih-admin-users">
      <h1 className="ih-admin-title">کاربران ثبت‌نام‌شده</h1>
      {data && (
        <ul className="ih-admin-stats" aria-label="شمار کاربران">
          <Stat label="همه" value={data.stats.total} />
          <Stat label="امروز" value={data.stats.today} />
          <Stat label="۷ روز" value={data.stats.last7d} />
          <Stat label="۳۰ روز" value={data.stats.last30d} />
        </ul>
      )}
      <form className="ih-admin-search" onSubmit={submit} role="search">
        <label className="ih-admin-search-field">
          <span className="ih-c-small ih-c-muted">جستجو</span>
          <input
            className="ih-c-input"
            type="search"
            name="q"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="نام، نام کاربری یا ایمیل"
            autoComplete="off"
          />
        </label>
        <button type="submit" className="ih-c-btn ih-c-btn-primary" disabled={busy}>جستجو</button>
        {search !== '' && (
          <button type="button" className="ih-c-btn" onClick={() => { setSearchInput(''); setSearch('') }}>پاک کردن</button>
        )}
      </form>
      {error && <p className="ih-c-error" role="alert">{error}</p>}
      {data && data.items.length === 0 && (
        <p className="ih-c-muted ih-admin-empty">{search ? 'کسی با این جستجو پیدا نشد.' : 'هنوز کسی ثبت‌نام نکرده است.'}</p>
      )}
      {data && data.items.length > 0 && (
        <>
          {wide ? (
            <div className="ih-admin-table-wrap">
              <table className="ih-admin-table">
                <caption className="sr-only">فهرست کاربران ثبت‌نام‌شده</caption>
                <thead>
                  <tr>
                    <th scope="col">نام</th>
                    <th scope="col">ایمیل</th>
                    <th scope="col">ثبت‌نام</th>
                    <th scope="col">آخرین ورود</th>
                    <th scope="col">آخرین بازدید</th>
                    <th scope="col">شیوهٔ ورود</th>
                    <th scope="col">نقش</th>
                    <th scope="col">وضعیت</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((u) => <UserRow key={u.id} u={u} />)}
                </tbody>
              </table>
            </div>
          ) : (
            <ol className="ih-admin-user-cards">
              {data.items.map((u) => <UserCard key={u.id} u={u} />)}
            </ol>
          )}
          <div className="ih-admin-pager">
            <p className="ih-c-small ih-c-muted">نمایش {num(from, 'fa')} تا {num(to, 'fa')} از {num(data.total, 'fa')}</p>
            <div className="ih-admin-pager-btns">
              <button type="button" className="ih-c-btn" disabled={!hasPrev || busy} onClick={() => void load(Math.max(0, data.offset - data.limit))}>قبلی</button>
              <button type="button" className="ih-c-btn" disabled={!hasNext || busy} onClick={() => void load(data.offset + data.limit)}>بعدی</button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <li className="ih-admin-stat">
      <span className="ih-admin-stat-value">{num(value, 'fa')}</span>
      <span className="ih-admin-stat-label">{label}</span>
    </li>
  )
}

function NameCell({ u }: { u: AdminRegisteredUser }) {
  const name = u.displayName?.trim() || 'بدون نام'
  return (
    <span className="ih-admin-name">
      <a href={`/admin/reader?id=${u.id}`} className="ih-c-link" title="پرونده و مسیر این خواننده">{name}</a>
      {u.username && <a href={`/u/${u.username}`} className="ih-c-link ih-admin-handle" dir="ltr">@{u.username}</a>}
    </span>
  )
}

function Status({ u }: { u: AdminRegisteredUser }) {
  return (
    <span className="ih-admin-flags">
      {u.emailVerifiedAt ? <span className="ih-c-badge ih-c-badge-admin">ایمیل تأییدشده</span> : <span className="ih-c-badge ih-c-badge-pending">ایمیل تأییدنشده</span>}
      {u.blocked && <span className="ih-c-badge ih-admin-badge-rej">مسدود</span>}
    </span>
  )
}

function Role({ u }: { u: AdminRegisteredUser }) {
  return u.isAdmin ? <span className="ih-c-badge ih-c-badge-admin">مدیر</span> : <span>خواننده</span>
}

function Method({ u }: { u: AdminRegisteredUser }) {
  if (!u.lastAuthMethod) return <span>—</span>
  return <span>{METHOD[u.lastAuthMethod] ?? u.lastAuthMethod}</span>
}

function UserRow({ u }: { u: AdminRegisteredUser }) {
  return (
    <tr>
      <th scope="row"><NameCell u={u} /></th>
      <td><bdi dir="ltr">{u.email}</bdi></td>
      <td><time dateTime={new Date(u.createdAt).toISOString()}>{faDate(u.createdAt)}</time></td>
      <td><time dateTime={u.lastLoginAt ? new Date(u.lastLoginAt).toISOString() : undefined}>{faDate(u.lastLoginAt)}</time></td>
      <td><time dateTime={u.lastSeenAt ? new Date(u.lastSeenAt).toISOString() : undefined}>{faDate(u.lastSeenAt)}</time></td>
      <td><Method u={u} /></td>
      <td><Role u={u} /></td>
      <td><Status u={u} /></td>
    </tr>
  )
}

function UserCard({ u }: { u: AdminRegisteredUser }) {
  return (
    <li className="ih-admin-user-card">
      <div className="ih-admin-user-card-head">
        <NameCell u={u} />
        <Role u={u} />
      </div>
      <p className="ih-admin-user-email" dir="ltr"><bdi>{u.email}</bdi></p>
      <dl className="ih-admin-dl">
        <div><dt>ثبت‌نام</dt><dd><time dateTime={new Date(u.createdAt).toISOString()}>{faDate(u.createdAt)}</time></dd></div>
        <div><dt>آخرین ورود</dt><dd>{faDate(u.lastLoginAt)}</dd></div>
        <div><dt>آخرین بازدید</dt><dd>{faDate(u.lastSeenAt)}</dd></div>
        <div><dt>شیوهٔ ورود</dt><dd><Method u={u} /></dd></div>
        <div><dt>وضعیت</dt><dd><Status u={u} /></dd></div>
      </dl>
    </li>
  )
}
