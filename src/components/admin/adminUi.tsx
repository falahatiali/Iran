/* Small pieces every admin page shares: the viewer's role, role badges, dates, sizes and the audit log's wording. */
import type { ReactNode } from 'react'
import type { AdminAuditRow } from '../../lib/adminTypes'
import { PERMISSION_LABEL, ROLE_LABEL, can, isPermission, type Permission, type StaffRole } from '../../lib/staff'
import { useSession } from '../comments/session'
import { n } from './charts'

/** the signed-in member's rights, as the session says (the server checks again on every call) */
export function useStaff() {
  const { me } = useSession()
  const staff = me?.staff ?? null
  return { staff, can: (p: Permission) => can(staff, p), isSuper: staff?.role === 'super_admin' }
}

export const faDate = (ts: number | null) => (ts == null ? '—' : new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Tehran' }).format(ts))
export const faDay = (ts: number | null) => (ts == null ? '—' : new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium', timeZone: 'Asia/Tehran' }).format(ts))

export function bytes(b: number | null): string {
  if (b == null) return '—'
  if (b < 1024) return `${n(b)} بایت`
  if (b < 1024 ** 2) return `${n(Math.round(b / 1024))} کیلوبایت`
  return `${n(Math.round((b / 1024 ** 2) * 10) / 10)} مگابایت`
}

export function RoleBadge({ role }: { role: StaffRole | null }) {
  if (!role) return <span className="adm-role" data-role="user">خواننده</span>
  return (
    <span className="adm-role" data-role={role} title={role === 'super_admin' ? 'محافظت‌شده: نقش و دسترسی‌اش را کسی نمی‌تواند تغییر دهد' : undefined}>
      {role === 'super_admin' && <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18h18l-1.5-10-5 4L12 5l-2.5 7-5-4z" fill="currentColor" /></svg>}
      {ROLE_LABEL[role]}
    </span>
  )
}

export function Card({ title, action, children, wide, id, className }: { title: string; action?: ReactNode; children: ReactNode; wide?: boolean; id?: string; className?: string }) {
  return (
    <section className={`adm-card${className ? ` ${className}` : ''}`} data-wide={wide ? '' : undefined} id={id} aria-label={title}>
      <header className="adm-card-head"><h2>{title}</h2>{action}</header>
      <div className="adm-card-body">{children}</div>
    </section>
  )
}

const ACTION: Record<string, string> = { 'user.update': 'ویرایش کاربر', 'role.set': 'تغییر نقش', 'role.crown': 'مدیر ارشد شناخته شد' }
const FIELD: Record<string, string> = { displayName: 'نام', username: 'نام کاربری', bio: 'دربارهٔ من', profilePublic: 'نمایهٔ عمومی', email: 'ایمیل', blocked: 'مسدود' }

/** one line of the audit log in plain Persian */
export function auditText(e: AdminAuditRow): string {
  const d = e.detail ?? {}
  if (e.action === 'role.set') {
    const name = (r: unknown) => (typeof r === 'string' && r in ROLE_LABEL ? ROLE_LABEL[r as StaffRole] : 'خواننده')
    const perms = Array.isArray(d.permissions) ? d.permissions.filter(isPermission).map((p) => PERMISSION_LABEL[p]) : []
    return `از «${name(d.from)}» به «${name(d.to)}»${perms.length && d.to ? ` با ${n(perms.length)} دسترسی` : ''}`
  }
  if (e.action === 'user.update') {
    const parts = Object.keys(d).map((k) => (k === 'blocked' ? (d.blocked ? 'مسدود شد' : 'از مسدودی درآمد') : FIELD[k] ?? k))
    return parts.join('، ')
  }
  return ''
}
export const auditAction = (a: string) => ACTION[a] ?? a

export function AuditList({ rows, empty = 'هنوز تغییری ثبت نشده است.' }: { rows: AdminAuditRow[]; empty?: string }) {
  if (!rows.length) return <p className="adm-muted">{empty}</p>
  return (
    <ol className="adm-audit">
      {rows.map((e) => (
        <li key={e.id}>
          <span className="adm-audit-dot" data-action={e.action} aria-hidden="true" />
          <div>
            <p><b>{auditAction(e.action)}</b>{e.target && <> · <a href={`/admin/users?id=${e.target.id}`}>{e.target.name}</a></>}</p>
            <p className="adm-muted">{auditText(e)}</p>
            <p className="adm-audit-meta"><time dateTime={new Date(e.at).toISOString()}>{faDate(e.at)}</time>{e.actor ? <> · به دست {e.actor.name}</> : <> · خودکار</>}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}
