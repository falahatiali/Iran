/* The panel's team in memory: the same contract as the SQLite adapter, including its refusals for the super admin. */
import { cleanPermissions } from '../../../../lib/staff'
import { SuperAdminProtected, type AuditEntry, type StaffRepository, type StaffRow, type TableWeight } from '../staffTypes'
import type { User } from '../types'

const ORDER: Record<string, number> = { super_admin: 0, admin: 1, moderator: 2, editor: 3, user: 4 }
const tehranDay = (ms: number) => new Date(ms + 12_600_000).toISOString().slice(0, 10)

export function memoryStaff(users: Map<number, User>, tables: () => TableWeight[]) {
  const rows = new Map<number, StaffRow>()
  const log: AuditEntry[] = []
  let seq = 0
  const copy = (r: StaffRow): StaffRow => ({ ...r, permissions: [...r.permissions] })
  const superRow = () => [...rows.values()].find((r) => r.role === 'super_admin') ?? null

  const repo: StaffRepository = {
    async get(id) { const r = rows.get(id); return r ? copy(r) : null },
    async getMany(ids) { return new Map(ids.flatMap((id) => { const r = rows.get(id); return r ? [[id, copy(r)] as [number, StaffRow]] : [] })) },
    async list() {
      return [...rows.values()].sort((a, b) => ORDER[a.role] - ORDER[b.role] || a.grantedAt - b.grantedAt || a.userId - b.userId).map(copy)
    },
    async superAdmin() { const r = superRow(); return r ? copy(r) : null },
    async put(row) {
      if (row.role === 'super_admin' || rows.get(row.userId)?.role === 'super_admin') throw new SuperAdminProtected()
      const had = rows.get(row.userId)
      rows.set(row.userId, { ...row, permissions: cleanPermissions(row.permissions), grantedAt: had?.grantedAt ?? row.grantedAt })
    },
    async remove(id) {
      if (rows.get(id)?.role === 'super_admin') throw new SuperAdminProtected()
      return rows.delete(id)
    },
    async crown(id, at) {
      const cur = superRow()
      if (cur?.userId === id) return
      rows.delete(id)
      if (cur) { rows.delete(cur.userId); rows.set(id, { ...cur, userId: id, updatedAt: at }) }
      else rows.set(id, { userId: id, role: 'super_admin', permissions: [], grantedBy: null, grantedAt: at, updatedAt: at })
    },
    async audit(e) { log.push({ ...e, id: ++seq }) },
    async auditLog(q) {
      return log.filter((e) => (q.targetId == null || e.targetId === q.targetId) && (q.before == null || e.id < q.before))
        .sort((a, b) => b.id - a.id).slice(0, q.limit).map((e) => ({ ...e }))
    },
    async signupsByDay(since) {
      const m = new Map<string, { signups: number; verified: number }>()
      for (const u of users.values()) {
        if (u.createdAt < since) continue
        const d = tehranDay(u.createdAt)
        const e = m.get(d) ?? { signups: 0, verified: 0 }
        e.signups++
        if (u.emailVerifiedAt != null) e.verified++
        m.set(d, e)
      }
      return [...m].sort(([a], [b]) => (a < b ? -1 : 1)).map(([day, e]) => ({ day, ...e }))
    },
    async tableWeights() {
      return [...tables(), { name: 'admin_roles', rows: rows.size, bytes: null }, { name: 'admin_audit', rows: log.length, bytes: null }]
        .sort((a, b) => b.rows - a.rows || a.name.localeCompare(b.name))
    },
  }
  /** a deleted reader takes a panel role with them, as ON DELETE CASCADE does; the super admin's row stays */
  const dropUser = (id: number) => {
    if (rows.get(id)?.role === 'super_admin') throw new SuperAdminProtected()
    rows.delete(id)
    for (const e of log) { if (e.actorId === id) e.actorId = null; if (e.targetId === id) e.targetId = null }
  }
  return { repo, dropUser }
}
