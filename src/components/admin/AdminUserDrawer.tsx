/* One reader's file in a side drawer: who they are, what they did, their sessions and the panel's changes to them,
 * the edit form and the role and rights. The form shows only what the viewer may change; the server checks again. */
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import type { AdminUserDetail } from '../../lib/adminTypes'
import { PERMISSION_LABEL, ROLE_DEFAULTS, ROLE_HINT, ROLE_LABEL, type AssignableRole, type Permission } from '../../lib/staff'
import { adminSetRole, adminUpdateUser, adminUserDetail } from '../../server/adminApi'
import { read } from '../agora/api'
import { mutate } from '../comments/call'
import { refreshSession } from '../comments/session'
import { errorText, strings } from '../comments/strings'
import { AuditList, RoleBadge, faDate, faDay } from './adminUi'
import { n } from './charts'

const t = strings('fa')
const METHOD: Record<string, string> = { code: 'کد ایمیل', password: 'رمز عبور', link: 'پیوند تأیید', google: 'گوگل', telegram: 'تلگرام', github: 'گیت‌هاب' }

export function UserDrawer({ id, onClose, onChanged }: { id: number; onClose: () => void; onChanged?: () => void }) {
  const [d, setD] = useState<AdminUserDetail | null | undefined>(undefined)
  const box = useRef<HTMLDivElement>(null)
  const load = useCallback(async () => {
    const r = await read(adminUserDetail, { id })
    setD(r.ok ? r : null)
  }, [id])
  useEffect(() => { setD(undefined); void load() }, [load])
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', esc)
    const prev = document.activeElement as HTMLElement | null
    box.current?.focus()
    return () => { window.removeEventListener('keydown', esc); prev?.focus?.() }
  }, [onClose])
  const changed = () => { void load(); onChanged?.() }
  const name = d ? d.user.displayName || d.user.username || d.user.email || 'بدون نام' : ''
  return (
    <div className="adm-drawer-wrap">
      <button type="button" className="adm-drawer-scrim" aria-label="بستن پرونده" onClick={onClose} tabIndex={-1} />
      <div className="adm-drawer" role="dialog" aria-modal="true" aria-labelledby="adm-drawer-title" ref={box} tabIndex={-1}>
        <header className="adm-drawer-head">
          <h2 id="adm-drawer-title">{d ? name : 'پروندهٔ کاربر'}</h2>
          <button type="button" className="adm-icon-btn" onClick={onClose} aria-label="بستن"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg></button>
        </header>
        {d === undefined ? <div className="ih-p-skeleton adm-drawer-wait" aria-busy="true" /> : d === null ? <p className="ih-c-error" role="alert">پرونده نیامد.</p> : (
          <div className="adm-drawer-body">
            <div className="adm-person">
              <span className="adm-person-mark" aria-hidden="true">{name.trim().charAt(0) || '؟'}</span>
              <div>
                <p className="adm-person-name">{name} {d.user.username && <a className="adm-handle" dir="ltr" href={`/u/${d.user.username}`}>@{d.user.username}</a>}</p>
                <p className="adm-muted" dir="ltr"><bdi>{d.user.email ?? 'بدون ایمیل'}</bdi></p>
                <p className="adm-person-flags">
                  <RoleBadge role={d.staff?.role ?? null} />
                  {d.user.emailVerifiedAt ? <span className="adm-flag" data-ok="">ایمیل تأییدشده</span> : <span className="adm-flag" data-warn="">ایمیل تأییدنشده</span>}
                  {d.user.blocked && <span className="adm-flag" data-bad="">مسدود</span>}
                  {!d.user.profilePublic && <span className="adm-flag">نمایهٔ خصوصی</span>}
                </p>
              </div>
            </div>
            <ul className="adm-mini-stats" aria-label="کارنامهٔ کاربر">
              <li><b>{n(d.counts.comments)}</b><span>نظر</span><small>{n(d.counts.pending)} در انتظار</small></li>
              <li><b>{n(d.counts.started)}</b><span>صفحهٔ خوانده</span><small>{n(d.counts.completed)} تا پایان</small></li>
              <li><b>{n(d.counts.followers)}</b><span>دنبال‌کننده</span><small>{n(d.counts.following)} دنبال‌شده</small></li>
              <li><b>{n(d.counts.sessions)}</b><span>نشست باز</span><small>{d.user.hasPassword ? 'رمز دارد' : 'بی‌رمز'}</small></li>
            </ul>
            <dl className="adm-facts">
              <div><dt>ثبت‌نام</dt><dd>{faDate(d.user.createdAt)}</dd></div>
              <div><dt>آخرین ورود</dt><dd>{faDate(d.user.lastLoginAt)}</dd></div>
              <div><dt>تأیید ایمیل</dt><dd>{faDay(d.user.emailVerifiedAt)}</dd></div>
            </dl>
            <p><a className="adm-link" href={`/admin/reader?id=${d.user.id}`}>پروندهٔ مسیر این خواننده ←</a></p>

            {d.staff?.role === 'super_admin' && (
              <p className="adm-shield" role="note"><b>مدیر ارشد محافظت‌شده است.</b> همیشه فقط یک مدیر ارشد هست؛ کسی نمی‌تواند نقش، دسترسی یا حسابش را بگیرد، مسدودش کند یا مدیر ارشد دومی بسازد.</p>
            )}
            {d.may.edit ? <EditForm d={d} onDone={changed} /> : d.staff?.role !== 'super_admin' && <p className="adm-muted adm-note">برای ویرایش این حساب دسترسی ندارید.</p>}
            {d.may.roles.length > 0 && <RoleForm d={d} onDone={changed} />}

            <section className="adm-drawer-sec" aria-label="نشست‌های باز">
              <h3>نشست‌های باز</h3>
              {d.sessions.length ? (
                <ul className="adm-sessions">
                  {d.sessions.map((s, i) => <li key={i}><b>{METHOD[s.method] ?? s.method}</b><span className="adm-muted">از {faDay(s.createdAt)} · آخرین بار {faDate(s.lastSeenAt)}</span>{s.device && <small dir="ltr">{s.device.slice(0, 90)}</small>}</li>)}
                </ul>
              ) : <p className="adm-muted">نشست بازی نیست.</p>}
            </section>
            <section className="adm-drawer-sec" aria-label="تغییرها در پنل">
              <h3>تغییرها در پنل</h3>
              <AuditList rows={d.audit} empty="در پنل تغییری روی این حساب داده نشده است." />
            </section>
          </div>
        )}
      </div>
    </div>
  )
}

function EditForm({ d, onDone }: { d: AdminUserDetail; onDone: () => void }) {
  const [f, setF] = useState({ displayName: d.user.displayName ?? '', username: d.user.username ?? '', bio: d.user.bio ?? '', email: d.user.email ?? '', profilePublic: d.user.profilePublic, blocked: d.user.blocked })
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [busy, setBusy] = useState(false)
  async function save(e: FormEvent) {
    e.preventDefault()
    if (f.blocked && !d.user.blocked && !window.confirm('این حساب مسدود شود؟ از همه‌جا خارج می‌شود و نظر تازه‌اش پذیرفته نمی‌شود.')) return
    setBusy(true)
    const patch: Record<string, string | boolean> = {}
    if (f.displayName !== (d.user.displayName ?? '')) patch.displayName = f.displayName
    if (f.username !== (d.user.username ?? '')) patch.username = f.username
    if (f.bio !== (d.user.bio ?? '')) patch.bio = f.bio
    if (f.profilePublic !== d.user.profilePublic) patch.profilePublic = f.profilePublic
    if (d.may.email && f.email && f.email !== (d.user.email ?? '')) patch.email = f.email
    if (d.may.block && f.blocked !== d.user.blocked) patch.blocked = f.blocked
    const r = await mutate(adminUpdateUser, { id: d.user.id, ...patch })
    setBusy(false)
    if (!r.ok) { setMsg({ ok: false, text: errorText(t, 'fa', r) }); return }
    setMsg({ ok: true, text: r.changed.length ? 'ذخیره شد.' : 'چیزی تغییر نکرده بود.' })
    void refreshSession()
    onDone()
  }
  return (
    <form className="adm-drawer-sec adm-form" onSubmit={save} aria-label="ویرایش حساب">
      <h3>ویرایش حساب</h3>
      <label><span>نام نمایشی</span><input className="ih-c-input" value={f.displayName} maxLength={40} onChange={(e) => setF({ ...f, displayName: e.target.value })} required /></label>
      <label><span>نام کاربری</span><input className="ih-c-input" dir="ltr" value={f.username} maxLength={30} onChange={(e) => setF({ ...f, username: e.target.value })} pattern="[A-Za-z0-9_.]+" title="حروف لاتین، رقم، زیرخط و نقطه" /></label>
      {d.may.email && <label><span>ایمیل <small>(حساب از همه‌جا خارج می‌شود)</small></span><input className="ih-c-input" dir="ltr" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>}
      <label><span>دربارهٔ من</span><textarea className="ih-c-input" rows={3} maxLength={280} value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} /></label>
      <label className="adm-check"><input type="checkbox" checked={f.profilePublic} onChange={(e) => setF({ ...f, profilePublic: e.target.checked })} /><span>نمایهٔ عمومی</span></label>
      {d.may.block && <label className="adm-check adm-check-danger"><input type="checkbox" checked={f.blocked} onChange={(e) => setF({ ...f, blocked: e.target.checked })} /><span>مسدود کردن حساب</span></label>}
      <div className="adm-form-foot">
        <button type="submit" className="ih-c-btn ih-c-btn-primary" disabled={busy}>ذخیرهٔ تغییرها</button>
        {msg && <span role={msg.ok ? 'status' : 'alert'} className={msg.ok ? 'adm-ok' : 'ih-c-error'}>{msg.text}</span>}
      </div>
    </form>
  )
}

function RoleForm({ d, onDone }: { d: AdminUserDetail; onDone: () => void }) {
  const current: AssignableRole | 'user' = d.staff && d.staff.role !== 'super_admin' ? d.staff.role : 'user'
  const [role, setRole] = useState<AssignableRole | 'user'>(current)
  const [perms, setPerms] = useState<Permission[]>(d.staff?.permissions ?? [])
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const pick = (r: AssignableRole | 'user') => { setRole(r); setPerms(r === 'user' ? [] : ROLE_DEFAULTS[r].filter((p) => d.may.permissions.includes(p))) }
  const toggle = (p: Permission) => setPerms((x) => (x.includes(p) ? x.filter((y) => y !== p) : [...x, p]))
  async function save(e: FormEvent) {
    e.preventDefault()
    if (role === 'admin' && current !== 'admin' && !window.confirm('این کاربر مدیر شود؟ مدیر به همهٔ بخش‌هایی که تیک خورده دسترسی پیدا می‌کند.')) return
    setBusy(true)
    const r = await mutate(adminSetRole, { id: d.user.id, role, permissions: role === 'user' ? [] : perms })
    setBusy(false)
    if (!r.ok) { setMsg({ ok: false, text: errorText(t, 'fa', r) }); return }
    setMsg({ ok: true, text: role === 'user' ? 'نقش پس گرفته شد.' : `نقش «${ROLE_LABEL[role]}» ذخیره شد.` })
    onDone()
  }
  return (
    <form className="adm-drawer-sec adm-form" onSubmit={save} aria-label="نقش و دسترسی">
      <h3>نقش و دسترسی</h3>
      <fieldset className="adm-roles-pick">
        <legend className="sr-only">نقش</legend>
        {d.may.roles.map((r) => (
          <label key={r} data-on={role === r ? '' : undefined}>
            <input type="radio" name="role" value={r} checked={role === r} onChange={() => pick(r)} />
            <span><b>{r === 'user' ? 'خواننده (بی‌نقش)' : ROLE_LABEL[r]}</b><small>{r === 'user' ? 'نقش در پنل پس گرفته می‌شود.' : ROLE_HINT[r]}</small></span>
          </label>
        ))}
      </fieldset>
      {role !== 'user' && (
        <fieldset className="adm-perms">
          <legend>دسترسی‌ها</legend>
          {d.may.permissions.map((p) => (
            <label key={p} className="adm-switch">
              <input type="checkbox" role="switch" checked={perms.includes(p)} onChange={() => toggle(p)} />
              <span aria-hidden="true" className="adm-switch-ui" />
              <span>{PERMISSION_LABEL[p]}<small dir="ltr">{p}</small></span>
            </label>
          ))}
        </fieldset>
      )}
      <div className="adm-form-foot">
        <button type="submit" className="ih-c-btn ih-c-btn-primary" disabled={busy}>ذخیرهٔ نقش</button>
        {msg && <span role={msg.ok ? 'status' : 'alert'} className={msg.ok ? 'adm-ok' : 'ih-c-error'}>{msg.text}</span>}
      </div>
    </form>
  )
}
