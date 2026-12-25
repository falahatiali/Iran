/* The panel's team, its audit log and the dashboard's counts in SQLite (admin_roles, admin_audit). */
import { cleanPermissions } from '../../../../lib/staff'
import { SuperAdminProtected, type AuditEntry, type StaffRepository, type StaffRow, type StoredRole } from '../staffTypes'
import type { Store } from './client'
import { dayOf } from '../../../db/store'

type Row = Record<string, unknown>
const TEHRAN_MS = 12_600_000
const ROLE_ORDER = "CASE role WHEN 'super_admin' THEN 0 WHEN 'admin' THEN 1 WHEN 'moderator' THEN 2 WHEN 'editor' THEN 3 ELSE 4 END"

function parsePermissions(v: unknown) {
  try { const x: unknown = JSON.parse(String(v ?? '[]')); return Array.isArray(x) ? cleanPermissions(x) : [] } catch { return [] }
}
const toRow = (r: Row): StaffRow => ({
  userId: Number(r.user_id), role: String(r.role) as StoredRole, permissions: parsePermissions(r.permissions),
  grantedBy: r.granted_by == null ? null : Number(r.granted_by), grantedAt: Number(r.granted_at), updatedAt: Number(r.updated_at),
})
const toAudit = (r: Row): AuditEntry => ({
  id: Number(r.id), actorId: r.actor_id == null ? null : Number(r.actor_id), targetId: r.target_id == null ? null : Number(r.target_id),
  action: String(r.action), detail: r.detail == null ? null : String(r.detail), at: Number(r.at),
})
/** the database's own refusal (trigger or the one-super index) becomes the adapters' shared error */
async function guarded<T>(work: () => Promise<T>): Promise<T> {
  try { return await work() } catch (e) {
    const text = String((e as Error)?.message ?? e)
    if (/super_admin_protected|admin_roles_one_super|UNIQUE constraint failed: admin_roles\.role/.test(text)) throw new SuperAdminProtected()
    throw e
  }
}

export function staffRepo(db: Store): StaffRepository {
  return {
    async get(userId) { const r = await db.get<Row>('SELECT * FROM admin_roles WHERE user_id = ?', [userId]); return r && toRow(r) },
    async getMany(ids) {
      if (!ids.length) return new Map()
      const rows = await db.all<Row>(`SELECT * FROM admin_roles WHERE user_id IN (${ids.map(() => '?').join(',')})`, ids)
      return new Map(rows.map((r) => [Number(r.user_id), toRow(r)]))
    },
    async list() { return (await db.all<Row>(`SELECT * FROM admin_roles ORDER BY ${ROLE_ORDER}, granted_at, user_id`)).map(toRow) },
    async superAdmin() { const r = await db.get<Row>("SELECT * FROM admin_roles WHERE role = 'super_admin'"); return r && toRow(r) },
    async put(row) {
      if (row.role === 'super_admin') throw new SuperAdminProtected()
      await guarded(() => db.run(
        `INSERT INTO admin_roles (user_id, role, permissions, granted_by, granted_at, updated_at) VALUES (?,?,?,?,?,?)
         ON CONFLICT (user_id) DO UPDATE SET role = excluded.role, permissions = excluded.permissions, granted_by = excluded.granted_by, updated_at = excluded.updated_at`,
        [row.userId, row.role, JSON.stringify(cleanPermissions(row.permissions)), row.grantedBy, row.grantedAt, row.updatedAt]))
    },
    async remove(userId) { return (await guarded(() => db.run('DELETE FROM admin_roles WHERE user_id = ?', [userId]))) > 0 },
    async crown(userId, at) {
      await guarded(() => db.tx([
        { sql: "DELETE FROM admin_roles WHERE user_id = ? AND role <> 'super_admin'", args: [userId] },
        { sql: "UPDATE admin_roles SET user_id = ?, updated_at = ? WHERE role = 'super_admin' AND user_id <> ?", args: [userId, at, userId] },
        { sql: "INSERT INTO admin_roles (user_id, role, permissions, granted_by, granted_at, updated_at) SELECT ?, 'super_admin', '[]', NULL, ?, ? WHERE NOT EXISTS (SELECT 1 FROM admin_roles WHERE role = 'super_admin') ON CONFLICT DO NOTHING", args: [userId, at, at] },
      ]))
    },

    async audit(e) {
      await db.run('INSERT INTO admin_audit (actor_id, target_id, action, detail, at) VALUES (?,?,?,?,?)', [e.actorId, e.targetId, e.action, e.detail, e.at])
    },
    async auditLog(q) {
      const where: string[] = []
      const args: unknown[] = []
      if (q.targetId != null) { where.push('target_id = ?'); args.push(q.targetId) }
      if (q.before != null) { where.push('id < ?'); args.push(q.before) }
      const sql = `SELECT * FROM admin_audit${where.length ? ` WHERE ${where.join(' AND ')}` : ''} ORDER BY id DESC LIMIT ?`
      return (await db.all<Row>(sql, [...args, q.limit])).map(toAudit)
    },

    async signupsByDay(since) {
      const rows = await db.all<Row>(
        `SELECT ${dayOf(db.dialect, 'created_at', TEHRAN_MS)} AS day, COUNT(*) AS c, SUM(CASE WHEN email_verified_at IS NOT NULL THEN 1 ELSE 0 END) AS v
         FROM users WHERE created_at >= ? GROUP BY day ORDER BY day`, [since])
      return rows.map((r) => ({ day: String(r.day), signups: Number(r.c), verified: Number(r.v ?? 0) }))
    },
    async tableWeights() {
      const bytes = new Map<string, number>()
      let names: string[]
      if (db.dialect === 'pgsql') {
        const rows = await db.all<Row>("SELECT c.relname AS name, pg_total_relation_size(c.oid) AS b FROM pg_class c JOIN pg_namespace s ON s.oid = c.relnamespace WHERE c.relkind = 'r' AND s.nspname = current_schema() ORDER BY c.relname")
        names = rows.map((r) => String(r.name))
        for (const r of rows) bytes.set(String(r.name), Number(r.b))
      } else {
        names = (await db.all<Row>("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name")).map((r) => String(r.name))
        // dbstat is compiled into most builds; without it the weight is the row count alone
        try {
          for (const r of await db.all<Row>('SELECT name, SUM(pgsize) AS b FROM dbstat GROUP BY name')) bytes.set(String(r.name), Number(r.b))
        } catch { /* no dbstat */ }
      }
      const out = []
      for (const name of names) {
        // names come from sqlite_master, never from a request
        const rows = Number((await db.get<Row>(`SELECT COUNT(*) AS c FROM "${name.replace(/"/g, '""')}"`))?.c ?? 0)
        out.push({ name, rows, bytes: bytes.get(name) ?? null })
      }
      return out.sort((a, b) => (b.bytes ?? 0) - (a.bytes ?? 0) || b.rows - a.rows || a.name.localeCompare(b.name))
    },
  }
}
